import { render, screen } from "@testing-library/svelte";
import { flushSync } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createFrameEmitter } from "#lib/audio/frame-source.js";
import type { MeterFrame } from "#lib/audio/types.js";
import { advance, useFakeFrames } from "#test/fake-frames.js";
import { LcdMeter } from "./index.js";
import LcdMeterCustomRows from "./lcd-meter-custom-rows.test.svelte";
import LcdMeterOnDisplay from "./lcd-meter-on-display.test.svelte";

const MINUS = "−";

const slot = (name: string) => document.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`);

const textsOf = (name: string) => Array.from(slot(name), (element) => element.textContent);

describe("LcdMeter", () => {
	beforeEach(() => {
		useFakeFrames();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("must sit on an LcdDisplay", () => {
		const error = vi.spyOn(console, "error").mockImplementation(() => {
			// Svelte reports the thrown error; the assertion below is the test.
		});
		expect(() => render(LcdMeter, { "aria-label": "Mic level", peakDb: -12 })).toThrow(
			"LcdMeter must be used inside LcdDisplay."
		);
		error.mockRestore();
	});

	it("renders a named meter with every part and merges className last", () => {
		const { component } = render(LcdMeterOnDisplay, {
			"aria-label": "Mic level",
			class: "py-1",
			peakDb: -12,
		});
		const meter = screen.getByRole("meter", { name: "Mic level" });
		expect(meter).toHaveAttribute("data-slot", "lcd-meter");
		expect(meter).toHaveClass("py-1");
		expect(component.getRef()).toBe(meter);
		for (const name of [
			"lcd-meter-channel",
			"lcd-meter-track",
			"lcd-meter-segments",
			"lcd-meter-bar",
			"lcd-meter-hold",
			"lcd-meter-value",
			"lcd-meter-scale",
			"lcd-meter-bracket",
			"lcd-meter-clip",
		]) {
			expect(slot(name)).toHaveLength(1);
		}
	});

	it("labels a pair L and R, more channels by number, and one not at all", async () => {
		const { rerender } = render(LcdMeterOnDisplay, {
			"aria-label": "Program",
			channels: [{ peakDb: -12 }, { peakDb: -24 }],
		});
		expect(textsOf("lcd-meter-label")).toEqual(["L", "R"]);

		await rerender({ channels: [-6, -12, -18, -24].map((peakDb) => ({ peakDb })) });
		expect(textsOf("lcd-meter-label")).toEqual(["1", "2", "3", "4"]);

		await rerender({ channels: undefined, peakDb: -12 });
		expect(slot("lcd-meter-label")).toHaveLength(0);
		expect(slot("lcd-meter-track")).toHaveLength(1);
	});

	it("shows each channel's level in its own readout, without a unit", () => {
		render(LcdMeterOnDisplay, {
			"aria-label": "Program",
			channels: [{ peakDb: -12 }, { peakDb: -24 }],
		});
		expect(textsOf("lcd-meter-value")).toEqual([`${MINUS}12.0`, `${MINUS}24.0`]);
	});

	it("paints its channels from a source on the audio taper", () => {
		const emitter = createFrameEmitter<MeterFrame>();
		render(LcdMeterOnDisplay, { "aria-label": "Mic level", source: emitter });
		emitter.emit({ channels: [{ peakDb: -15 }] });
		flushSync();
		advance(400);
		const [channel] = slot("lcd-meter-channel");
		// 1 − √(15 / 60): a quarter of the range in dB is half the track.
		expect(Number(channel?.style.getPropertyValue("--meter-level"))).toBeCloseTo(0.5, 2);
	});

	it("prints magnitudes on the scale, with a plus above 0", async () => {
		const { rerender } = render(LcdMeterOnDisplay, { "aria-label": "Mic level", peakDb: -12 });
		expect(textsOf("db-scale-label")).toEqual(["0", "3", "6", "12", "24", "48"]);

		await rerender({ maxDb: 6 });
		expect(textsOf("db-scale-label").slice(0, 3)).toEqual(["+6", "+3", "0"]);
	});

	it("starts the bracket where the clip zone does", async () => {
		const { rerender } = render(LcdMeterOnDisplay, {
			"aria-label": "Mic level",
			peakDb: -12,
			taper: "linear",
		});
		// −9 dB on a linear −60..0 scale.
		expect(slot("lcd-meter-bracket")[0]?.style.getPropertyValue("--lcd-meter-bracket-start")).toBe(
			"0.8500"
		);

		await rerender({
			taper: undefined,
			zones: [{ fromDb: Number.NEGATIVE_INFINITY, zone: "ok" }],
		});
		expect(slot("lcd-meter-bracket")).toHaveLength(0);
	});

	it("inverts the CLIP flag while the signal clips", () => {
		render(LcdMeterOnDisplay, { "aria-label": "Mic level", peakDb: 0 });
		advance(100);
		expect(screen.getByRole("meter")).toHaveAttribute("data-clipping");
		const [flag] = slot("lcd-meter-clip");
		expect(flag).toHaveTextContent("Clip");
		expect(flag).toHaveAttribute("data-clipping");
	});

	it("masks its own dots when the screen's mask is off", async () => {
		const { rerender } = render(LcdMeterOnDisplay, { "aria-label": "Mic level", peakDb: -12 });
		expect(slot("lcd-meter-track")[0]?.className).not.toContain("mask-[radial-gradient");

		await rerender({ matrix: false });
		expect(slot("lcd-meter-track")[0]?.className).toContain("mask-[radial-gradient");
	});

	it("takes its size from the display", () => {
		render(LcdMeterOnDisplay, { "aria-label": "Mic level", peakDb: -12, size: "lg" });
		const meter = screen.getByRole("meter");
		expect(meter).toHaveAttribute("data-size", "lg");
		expect(meter.className).toContain("[--lcd-meter-thickness:calc(var(--lcd-display-pitch)*10)]");
	});

	it("composes custom rows, with the readout following its channel", () => {
		render(LcdMeterCustomRows);
		expect(textsOf("lcd-meter-label")).toEqual(["Out"]);
		expect(slot("lcd-meter-bar")[0]).toHaveAttribute("data-measure", "rms");
		expect(textsOf("lcd-meter-value")).toEqual([`${MINUS}24.0`]);
		expect(slot("lcd-meter-scale")).toHaveLength(0);
	});
});
