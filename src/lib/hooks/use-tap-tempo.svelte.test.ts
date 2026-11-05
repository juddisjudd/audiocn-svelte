import { render } from "@testing-library/svelte";
import { flushSync } from "svelte";
import { afterEach, expect, it, vi } from "vitest";

import { useTapTempo } from "#lib/hooks/use-tap-tempo.svelte.js";

import HookHarness from "./hook-harness.test.svelte";

/** Runs `hook` during a component's setup and returns what it returned. */
const renderHook = <T>(hook: () => T) => {
	let result: T | undefined;
	render(HookHarness, {
		props: {
			setup: () => {
				result = hook();
			},
		},
	});
	return { result: result as T };
};

const tapAt = (tap: () => void, time: number) => {
	vi.spyOn(performance, "now").mockReturnValue(time);
	tap();
	flushSync();
};

afterEach(() => vi.restoreAllMocks());

it("normalizes default, controlled, edited and tapped values to whole BPM", () => {
	const onValueChange = vi.fn();
	let value = $state<number | undefined>();
	const { result } = renderHook(() =>
		useTapTempo(() => ({ defaultValue: 90.6, onValueChange, value }))
	);
	expect(result.value).toBe(91);
	result.setValue(123.4);
	flushSync();
	expect(result.value).toBe(123);
	expect(onValueChange).toHaveBeenLastCalledWith(123, { reason: "input" });
	tapAt(result.tap, 0);
	tapAt(result.tap, 487);
	expect(result.value).toBe(123);
	value = 96.7;
	flushSync();
	expect(result.value).toBe(97);
});

it("keeps normalized BPM inside fractional bounds", () => {
	const { result } = renderHook(() => useTapTempo({ max: 180.5, min: 60.5 }));
	result.setValue(30);
	flushSync();
	expect(result.value).toBe(61);
	result.setValue(200);
	flushSync();
	expect(result.value).toBe(180);
});

it("reports every distinct edit in a batch, including returning to the original value", () => {
	const onValueChange = vi.fn();
	const { result } = renderHook(() => useTapTempo({ onValueChange }));
	result.setValue(100);
	result.setValue(100);
	result.setValue(120);
	flushSync();
	expect(result.value).toBe(120);
	expect(onValueChange.mock.calls).toEqual([
		[100, { reason: "input" }],
		[120, { reason: "input" }],
	]);
});

it("reports repeated controlled edits without requiring the parent to rerender", () => {
	const onValueChange = vi.fn();
	const { result } = renderHook(() => useTapTempo({ onValueChange, value: 90 }));
	result.setValue(100);
	flushSync();
	expect(result.value).toBe(90);
	result.setValue(100);
	flushSync();
	expect(result.value).toBe(90);
	expect(onValueChange).toHaveBeenCalledTimes(2);
	expect(onValueChange).toHaveBeenLastCalledWith(100, { reason: "input" });
});

it("compares controlled edits against the authoritative value after a rejected edit", () => {
	const onValueChange = vi.fn();
	const { result } = renderHook(() => useTapTempo({ onValueChange, value: 90 }));
	result.setValue(100);
	flushSync();
	result.setValue(90);
	flushSync();
	expect(result.value).toBe(90);
	expect(onValueChange).toHaveBeenCalledExactlyOnceWith(100, {
		reason: "input",
	});
});

it("measures high tempos without a component or provider", () => {
	const { result } = renderHook(() => useTapTempo());
	tapAt(result.tap, 0);
	expect(result.value).toBe(120);
	tapAt(result.tap, 150);
	expect(result.value).toBe(400);
	expect(result.tapCount).toBe(2);
});

it("counts accepted taps for feedback even when BPM does not change", () => {
	const { result } = renderHook(() => useTapTempo());
	tapAt(result.tap, 0);
	tapAt(result.tap, 40);
	expect(result.tapCount).toBe(1);
	tapAt(result.tap, 500);
	expect(result.value).toBe(120);
	expect(result.tapCount).toBe(2);
	tapAt(result.tap, 1000);
	expect(result.value).toBe(120);
	expect(result.tapCount).toBe(3);
});

it("resets history on edits and clamps values to the default maximum", () => {
	const { result } = renderHook(() => useTapTempo());
	tapAt(result.tap, 0);
	result.setValue(750);
	flushSync();
	expect(result.value).toBe(600);
	tapAt(result.tap, 600);
	expect(result.value).toBe(600);
	tapAt(result.tap, 1200);
	expect(result.value).toBe(100);
	result.resetTaps();
	flushSync();
	tapAt(result.tap, 1700);
	expect(result.value).toBe(100);
});
