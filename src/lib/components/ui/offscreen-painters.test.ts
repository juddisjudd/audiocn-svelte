import { render } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createFrameEmitter } from "#lib/audio/frame-source.js";
import type { VisualFrame } from "#lib/audio/types.js";
import { ElectricBarVisualizer } from "#lib/components/ui/electric-bar-visualizer/index.js";
import { ElectricWaveform } from "#lib/components/ui/electric-waveform/index.js";
import { SmoothWaveform } from "#lib/components/ui/smooth-waveform/index.js";
import { Spectrum } from "#lib/components/ui/spectrum/index.js";
import { Waveform } from "#lib/components/ui/waveform/index.js";
import { advance, useFakeFrames } from "#test/fake-frames.js";
import { stubVisibility } from "#test/fake-visibility.js";

const stubCanvas = () => {
	const context = new Proxy({} as Record<string, unknown>, {
		get: (target, key: string) => (target[key] ??= vi.fn(() => ({ addColorStop: vi.fn() }))),
	});
	vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
		context as unknown as CanvasRenderingContext2D
	);
	vi.spyOn(HTMLCanvasElement.prototype, "getBoundingClientRect").mockReturnValue(
		DOMRect.fromRect({ height: 40, width: 200 })
	);
};

const source = () => createFrameEmitter<VisualFrame>();

describe("offscreen painters request no frames", () => {
	beforeEach(() => {
		useFakeFrames();
		stubCanvas();
	});

	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	it.each([
		["Spectrum", () => render(Spectrum, { source: source() })],
		["SmoothWaveform", () => render(SmoothWaveform, { source: source() })],
		["ElectricWaveform", () => render(ElectricWaveform, { source: source() })],
		["ElectricBarVisualizer", () => render(ElectricBarVisualizer, { source: source() })],
		["Waveform", () => render(Waveform, { duration: 10, peaks: Float32Array.of(0.2, 0.8) })],
	])("%s sleeps offscreen and wakes on return", (_name, mount) => {
		const setVisible = stubVisibility();
		mount();
		advance(100);
		expect(vi.getTimerCount()).toBeGreaterThan(0);

		setVisible(false);
		advance(100);
		expect(vi.getTimerCount()).toBe(0);

		setVisible(true);
		expect(vi.getTimerCount()).toBeGreaterThan(0);
	});
});
