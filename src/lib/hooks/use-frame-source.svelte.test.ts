import { render } from "@testing-library/svelte";
import { flushSync } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ClipIndicator } from "#lib/components/ui/clip-indicator/index.js";
import { LevelMeter } from "#lib/components/ui/level-meter/index.js";
import { createFrameEmitter } from "#lib/audio/frame-source.js";
import type { FrameSource, MeterFrame } from "#lib/audio/types.js";
import { useFrameSource, type UseFrameSourceOptions } from "#lib/hooks/use-frame-source.svelte.js";
import { advance, useFakeFrames } from "#test/fake-frames.js";
import { stubVisibility } from "#test/fake-visibility.js";

import ClipIndicatorChild from "./clip-indicator-child.test.svelte";
import HookHarness from "./hook-harness.test.svelte";

const countingSource = <T>() => {
	const emitter = createFrameEmitter<T>();
	let live = 0;
	const source: FrameSource<T> = {
		subscribe: (listener) => {
			live += 1;
			const unsubscribe = emitter.subscribe(listener);
			return () => {
				live -= 1;
				unsubscribe();
			};
		},
	};
	return { emitter, live: () => live, source };
};

const subscribe = (source: FrameSource<number>, options: UseFrameSourceOptions = {}) => {
	const seen: number[] = [];
	const target = document.createElement("div");
	const view = render(HookHarness, {
		props: {
			setup: () => {
				useFrameSource(source, (frame) => seen.push(frame), { target, ...options });
			},
		},
	});
	flushSync();
	return { seen, unmount: view.unmount };
};

const CLIP: MeterFrame = { channels: [{ peakDb: 0, rmsDb: -6 }] };
const QUIET: MeterFrame = { channels: [{ peakDb: -20, rmsDb: -26 }] };

const clipCount = () => document.querySelector("[data-slot='clip-indicator-count']")?.textContent;

afterEach(() => {
	vi.unstubAllGlobals();
});

describe("useFrameSource with a target", () => {
	it("subscribes while the target is on screen, from mount", () => {
		const setVisible = stubVisibility();
		const { emitter, live, source } = countingSource<number>();
		const { seen } = subscribe(source);
		expect(live()).toBe(1);
		emitter.emit(1);
		setVisible(true);
		expect(live()).toBe(1);

		setVisible(false);
		expect(live()).toBe(0);
		emitter.emit(2);

		setVisible(true);
		emitter.emit(3);
		expect(seen).toEqual([1, 3]);
	});

	it("an element that starts offscreen detaches on the first report", () => {
		const setVisible = stubVisibility();
		const { live, source } = countingSource<number>();
		subscribe(source);
		setVisible(false);
		expect(live()).toBe(0);
	});

	it("hands over a remembered frame missed while hidden", () => {
		const setVisible = stubVisibility();
		const emitter = createFrameEmitter<number>();
		const { seen } = subscribe(emitter);
		setVisible(false);
		emitter.emit(7);
		expect(seen).toEqual([]);
		setVisible(true);
		expect(seen).toEqual([7]);
	});

	it("keeps the subscription offscreen with pauseWhenHidden false", () => {
		const setVisible = stubVisibility();
		const { live, source } = countingSource<number>();
		subscribe(source, { pauseWhenHidden: false });
		setVisible(false);
		expect(live()).toBe(1);
	});

	it("reports when the subscription starts, pauses and ends", () => {
		const setVisible = stubVisibility();
		const onActiveChange = vi.fn();
		const { unmount } = subscribe(createFrameEmitter<number>(), { onActiveChange });
		setVisible(false);
		setVisible(true);
		unmount();
		expect(onActiveChange.mock.calls).toEqual([[true], [false], [true], [false]]);
	});

	it("unsubscribes on unmount", () => {
		const setVisible = stubVisibility();
		const { live, source } = countingSource<number>();
		const { unmount } = subscribe(source);
		setVisible(true);
		unmount();
		expect(live()).toBe(0);
	});

	it("subscribes straight away without IntersectionObserver", () => {
		vi.stubGlobal("IntersectionObserver", undefined);
		const { live, source } = countingSource<number>();
		subscribe(source);
		expect(live()).toBe(1);
	});
});

describe("meters follow their visibility", () => {
	beforeEach(() => {
		useFakeFrames();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("a level meter stops reading its source offscreen", () => {
		const setVisible = stubVisibility();
		const { live, source } = countingSource<MeterFrame>();
		render(LevelMeter, { "aria-label": "Mic", source });
		setVisible(true);
		expect(live()).toBe(1);
		setVisible(false);
		expect(live()).toBe(0);
	});

	it("pauseWhenHidden={false} keeps a level meter reading offscreen", () => {
		const setVisible = stubVisibility();
		const { live, source } = countingSource<MeterFrame>();
		render(LevelMeter, { "aria-label": "Mic", pauseWhenHidden: false, source });
		setVisible(false);
		expect(live()).toBe(1);
	});

	it("a clip indicator drawn by a child snippet stops reading offscreen", () => {
		const setVisible = stubVisibility();
		const { live, source } = countingSource<MeterFrame>();
		render(ClipIndicatorChild, { source });
		setVisible(false);
		expect(live()).toBe(0);
	});

	it("a clip indicator counts the next clip after pausing mid-clip", () => {
		const setVisible = stubVisibility();
		const { emitter, source } = countingSource<MeterFrame>();
		render(ClipIndicator, { holdMs: 500, showCount: true, source });
		setVisible(true);
		emitter.emit(CLIP);
		flushSync();
		expect(clipCount()).toBe("1");

		setVisible(false);
		advance(1000);
		setVisible(true);
		emitter.emit(CLIP);
		flushSync();
		expect(clipCount()).toBe("2");
	});

	it("a clip indicator counts no phantom clip when it scrolls back", () => {
		const setVisible = stubVisibility();
		const emitter = createFrameEmitter<MeterFrame>();
		render(ClipIndicator, { holdMs: 500, showCount: true, source: emitter });
		setVisible(true);
		emitter.emit(CLIP);
		flushSync();
		for (let cycle = 0; cycle < 2; cycle += 1) {
			setVisible(false);
			advance(1000);
			setVisible(true);
		}
		expect(clipCount()).toBe("1");
	});

	it("a clip sent before the indicator mounted never counts", () => {
		const setVisible = stubVisibility();
		const emitter = createFrameEmitter<MeterFrame>();
		emitter.emit(CLIP);
		render(ClipIndicator, { holdMs: 500, showCount: true, source: emitter });
		setVisible(true);
		setVisible(false);
		advance(1000);
		setVisible(true);
		expect(clipCount()).toBe("0");

		emitter.emit(QUIET);
		emitter.emit({ ...CLIP });
		flushSync();
		expect(clipCount()).toBe("1");
		setVisible(false);
		advance(1000);
		emitter.emit({ ...CLIP });
		setVisible(true);
		expect(clipCount()).toBe("2");
	});
});
