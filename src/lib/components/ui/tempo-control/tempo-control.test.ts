import { fireEvent, render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import TempoControlPadDemo from "#lib/docs/examples/tempo-control-pad.svelte";
import Harness from "./tempo-control.test.svelte";

const input = () => screen.getByRole("textbox", { name: "Tempo in beats per minute" });
const tapAt = async (time: number) => {
	vi.spyOn(performance, "now").mockReturnValue(time);
	await fireEvent.click(screen.getByRole("button", { name: "Tap tempo" }));
};

afterEach(() => vi.restoreAllMocks());

describe("TempoControl", () => {
	it("rounds fractional defaults, typed values and commits to whole BPM", async () => {
		const onValueChange = vi.fn();
		const onValueCommit = vi.fn();
		render(Harness, { onValueChange, onValueCommit, value: 123.6 });
		expect(input()).toHaveValue("124");
		await fireEvent.input(input(), { target: { value: "96.4" } });
		await fireEvent.blur(input());
		expect(input()).toHaveValue("96");
		expect(onValueChange).toHaveBeenLastCalledWith(
			96,
			expect.objectContaining({ reason: "input" })
		);
		expect(onValueCommit).toHaveBeenLastCalledWith(96);
		await fireEvent.keyDown(input(), { altKey: true, key: "ArrowUp" });
		expect(input()).toHaveValue("97");
	});

	it("rounds controlled BPM and fractional large steps", async () => {
		const onValueChange = vi.fn();
		render(Harness, { largeStep: 2.5, onValueChange, parentValue: 90.6 });
		expect(input()).toHaveValue("91");
		await fireEvent.keyDown(input(), { key: "ArrowUp", shiftKey: true });
		expect(onValueChange).toHaveBeenLastCalledWith(
			94,
			expect.objectContaining({ reason: "keyboard" })
		);
		expect(input()).toHaveValue("91");
	});

	it("uses the visible label when the default aria-label is removed", () => {
		render(Harness, {
			inputProps: { "aria-label": undefined, id: "delay-tempo" },
			label: { for: "delay-tempo", text: "Delay tempo" },
			parts: true,
			withTap: false,
		});
		expect(screen.getByRole("textbox")).toHaveAccessibleName("Delay tempo");
	});

	it("labels its input and waits for two taps", async () => {
		const onValueChange = vi.fn();
		render(Harness, { onValueChange });
		expect(input()).toHaveValue("120");
		await tapAt(0);
		expect(onValueChange).not.toHaveBeenCalled();
		await tapAt(600);
		expect(input()).toHaveValue("100");
		expect(onValueChange).toHaveBeenLastCalledWith(100, expect.objectContaining({ reason: "tap" }));
	});

	it("averages intervals instead of averaging BPM estimates", async () => {
		render(Harness);
		await tapAt(0);
		await tapAt(400);
		await tapAt(1000);
		expect(input()).toHaveValue("120");
	});

	it("keeps only four recent intervals", async () => {
		render(Harness);
		await tapAt(0);
		await tapAt(1000);
		for (let index = 1; index <= 4; index += 1) {
			await tapAt(1000 + index * 500);
		}
		expect(input()).toHaveValue("120");
	});

	it("starts again after an idle pause without changing BPM on the first tap", async () => {
		render(Harness);
		await tapAt(0);
		await tapAt(600);
		await tapAt(4000);
		expect(input()).toHaveValue("100");
		await tapAt(4500);
		expect(input()).toHaveValue("120");
	});

	it("honours a custom timeout", async () => {
		render(Harness, { tapTimeout: 3000 });
		await tapAt(0);
		await tapAt(600);
		await tapAt(3700);
		expect(input()).toHaveValue("100");
		await tapAt(4200);
		expect(input()).toHaveValue("120");
	});

	it("accepts gaps up to two seconds and resets above two seconds", async () => {
		render(Harness, { min: 1 });
		await tapAt(0);
		await tapAt(1999);
		expect(input()).toHaveValue("30");
		await tapAt(4000);
		expect(input()).toHaveValue("30");
		await tapAt(4500);
		expect(input()).toHaveValue("120");
	});

	it("reacquires a slower tempo after a short pause", async () => {
		render(Harness);
		for (const time of [0, 250, 500, 750, 1000]) {
			await tapAt(time);
		}
		expect(input()).toHaveValue("240");
		await tapAt(3200);
		expect(input()).toHaveValue("240");
		for (const time of [4200, 5200]) {
			await tapAt(time);
		}
		expect(input()).toHaveValue("60");
	});

	it("supports tapping the default minimum without a timeout override", async () => {
		render(Harness);
		await tapAt(0);
		await tapAt(2000);
		expect(input()).toHaveValue("30");
	});

	it("keeps smoothing normal timing variation", async () => {
		render(Harness);
		for (const time of [0, 500, 1050, 1500, 2020]) {
			await tapAt(time);
		}
		expect(input()).toHaveValue("119");
	});

	it("does not treat a single missed beat as a new tempo", async () => {
		render(Harness);
		for (const time of [0, 500, 1000, 2000, 2500]) {
			await tapAt(time);
		}
		expect(input()).toHaveValue("96");
	});

	it("ignores duplicate and accidental rapid taps without moving the last timestamp", async () => {
		const onValueCommit = vi.fn();
		render(Harness, { onValueCommit });
		await tapAt(0);
		await tapAt(0);
		await tapAt(40);
		expect(onValueCommit).not.toHaveBeenCalled();
		await tapAt(600);
		expect(onValueCommit).toHaveBeenLastCalledWith(100);
	});

	it("clamps tapped BPM to the configured bounds", async () => {
		render(Harness, { max: 180, min: 60, tapTimeout: 3000 });
		await tapAt(0);
		await tapAt(100);
		expect(input()).toHaveValue("180");
		await tapAt(4000);
		await tapAt(6000);
		expect(input()).toHaveValue("60");
	});

	it("rounds tapped BPM to the nearest integer", async () => {
		const onValueCommit = vi.fn();
		render(Harness, { onValueCommit });
		await tapAt(0);
		await tapAt(487);
		expect(onValueCommit).toHaveBeenLastCalledWith(123);
	});

	it("reports a tap without changing a parent-controlled value", async () => {
		const onValueChange = vi.fn();
		const { rerender } = render(Harness, { onValueChange, parentValue: 90 });
		await tapAt(0);
		await tapAt(500);
		expect(onValueChange).toHaveBeenLastCalledWith(120, expect.anything());
		expect(input()).toHaveValue("90");
		await rerender({ onValueChange, parentValue: 120 });
		expect(input()).toHaveValue("120");
	});

	it("commits a measured tempo even when its value is unchanged", async () => {
		const onValueChange = vi.fn();
		const onValueCommit = vi.fn();
		render(Harness, { onValueChange, onValueCommit });
		await tapAt(0);
		await tapAt(500);
		expect(onValueChange).not.toHaveBeenCalled();
		expect(onValueCommit).toHaveBeenCalledWith(120);
	});

	it("steps, clamps and commits using Base UI keyboard controls", async () => {
		const onValueCommit = vi.fn();
		render(Harness, { onValueCommit });
		await fireEvent.keyDown(input(), { key: "ArrowUp" });
		expect(input()).toHaveValue("121");
		await fireEvent.keyDown(input(), { key: "ArrowDown", shiftKey: true });
		expect(input()).toHaveValue("111");
		await fireEvent.keyDown(input(), { key: "Home" });
		expect(input()).toHaveValue("30");
		await fireEvent.keyDown(input(), { key: "End" });
		expect(input()).toHaveValue("600");
		expect(onValueCommit).toHaveBeenLastCalledWith(600);
	});

	it("accepts typed BPM and resets tap history after an edit", async () => {
		const user = userEvent.setup();
		render(Harness);
		await tapAt(0);
		await user.clear(input());
		await user.type(input(), "95");
		await user.tab();
		expect(input()).toHaveValue("95");
		await tapAt(500);
		expect(input()).toHaveValue("95");
		await tapAt(1000);
		expect(input()).toHaveValue("120");
	});

	it("resets tap history on partial input while preserving consumer handlers", async () => {
		const onValueChange = vi.fn();
		const onValueCommit = vi.fn();
		const onInput = vi.fn();
		render(Harness, {
			inputProps: { oninput: onInput },
			onValueChange,
			onValueCommit,
			parts: true,
		});
		await tapAt(0);
		await fireEvent.input(input(), { target: { value: "." } });
		expect(input()).toHaveValue(".");
		expect(onInput).toHaveBeenCalledTimes(1);
		await fireEvent.blur(input());
		await tapAt(600);
		expect(onValueChange).not.toHaveBeenCalled();
		expect(onValueCommit).not.toHaveBeenCalled();
		await tapAt(1200);
		expect(input()).toHaveValue("100");
		expect(onValueChange).toHaveBeenLastCalledWith(100, expect.objectContaining({ reason: "tap" }));
		expect(onValueCommit).toHaveBeenCalledExactlyOnceWith(100);
	});

	it("restores the last numeric value when an empty edit is blurred", async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		render(Harness, { onValueChange, value: 96 });
		await user.clear(input());
		await user.tab();
		expect(input()).toHaveValue("96");
		expect(onValueChange).not.toHaveBeenCalled();
	});

	it("inherits disabled state and resets taps when re-enabled", async () => {
		const { rerender } = render(Harness, { config: { disabled: false } });
		const originalInput = input();
		await tapAt(0);
		await rerender({ config: { disabled: true } });
		expect(input()).toBeDisabled();
		expect(input()).toBe(originalInput);
		expect(screen.getByRole("button")).toBeDisabled();
		await rerender({ config: { disabled: false } });
		await tapAt(600);
		expect(input()).toBe(originalInput);
		expect(input()).toHaveValue("120");
		await tapAt(1200);
		expect(input()).toHaveValue("100");
	});

	it("keeps read-only input focusable and disables tap", async () => {
		render(Harness, { readOnly: true });
		expect(input()).toHaveAttribute("readonly");
		expect(input()).not.toBeDisabled();
		expect(screen.getByRole("button")).toBeDisabled();
		await fireEvent.keyDown(input(), { key: "ArrowUp" });
		expect(input()).toHaveValue("120");
	});

	it("allows a consumer to cancel a tap", async () => {
		const onValueCommit = vi.fn();
		render(Harness, {
			onValueCommit,
			parts: true,
			tapProps: { onclick: (event) => event.preventDefault() },
		});
		await tapAt(0);
		await tapAt(500);
		expect(onValueCommit).not.toHaveBeenCalled();
	});

	it("prevents held activation keys from generating repeated taps", async () => {
		render(Harness);
		expect(
			await fireEvent.keyDown(screen.getByRole("button"), {
				key: "Enter",
				repeat: true,
			})
		).toBe(false);
		expect(await fireEvent.keyDown(screen.getByRole("button"), { key: " ", repeat: true })).toBe(
			false
		);
	});

	it("supports a sound pad as the only tap trigger", async () => {
		render(TempoControlPadDemo);
		const pad = screen.getByRole("button", { name: "Tap tempo" });
		expect(screen.getAllByRole("button")).toHaveLength(1);
		expect(pad).toHaveAttribute("data-sound-pad");
		vi.spyOn(performance, "now").mockReturnValue(0);
		await fireEvent.pointerDown(pad, { button: 0 });
		await fireEvent.pointerUp(pad);
		await fireEvent.click(pad);
		vi.spyOn(performance, "now").mockReturnValue(600);
		await fireEvent.pointerDown(pad, { button: 0 });
		await fireEvent.pointerUp(pad);
		await fireEvent.click(pad);
		expect(screen.getByRole("status", { name: "Tempo" })).toHaveTextContent("100 BPM");
	});

	it("does not register page-wide tapping shortcuts", async () => {
		const onValueCommit = vi.fn();
		render(Harness, { onValueCommit });
		await fireEvent.keyDown(document.body, { key: " " });
		await fireEvent.keyDown(document.body, { key: " " });
		expect(onValueCommit).not.toHaveBeenCalled();
	});

	it("does not double count Space on the focused default trigger", async () => {
		const user = userEvent.setup();
		const onValueCommit = vi.fn();
		render(Harness, { onValueCommit });
		screen.getByRole("button").focus();
		vi.spyOn(performance, "now").mockReturnValue(0);
		await user.keyboard(" ");
		vi.spyOn(performance, "now").mockReturnValue(600);
		await user.keyboard(" ");
		expect(input()).toHaveValue("100");
		expect(onValueCommit).toHaveBeenCalledTimes(1);
	});

	it("forwards refs, labels, classes and form names", () => {
		const ref = vi.fn();
		const { container } = render(Harness, {
			class: "gap-4",
			inputProps: { "aria-label": "Delay BPM" },
			name: "tempo",
			onInputRef: ref,
			parts: true,
			tapText: "Measure",
		});
		expect(screen.getByRole("textbox", { name: "Delay BPM" })).toBeInTheDocument();
		expect(ref).toHaveBeenCalledWith(expect.any(HTMLInputElement));
		expect(container.querySelector('[data-slot="tempo-control"]')).toHaveClass("gap-4");
		expect(container.querySelector('input[name="tempo"]')).toHaveValue(120);
	});
});
