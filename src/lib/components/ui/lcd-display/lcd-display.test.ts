import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { flushSync } from "svelte";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { LcdDisplay, LcdDisplayStatus } from "./index.js";
import LcdDisplayParts from "./lcd-display-parts.test.svelte";
import LcdDisplaySelectHarness from "./lcd-display-select.test.svelte";
import LcdDisplayValueHarness from "./lcd-display-value.test.svelte";
import LcdDisplayWithProbes from "./lcd-display-with-probes.test.svelte";

// jsdom has no pointer capture, scrolling or layout boxes; bits-ui hides a popup whose trigger has no box.
beforeAll(() => {
	Element.prototype.hasPointerCapture ??= () => false;
	Element.prototype.releasePointerCapture ??= () => undefined;
	Element.prototype.scrollIntoView ??= () => undefined;
	vi.spyOn(Element.prototype, "getClientRects").mockImplementation(
		() => [new DOMRect()] as unknown as DOMRectList
	);
});

// bits-ui gives the body its pointer events back 24 ms after a popup closes, after the next test starts.
const setupUser = () => userEvent.setup({ pointerEventsCheck: 0 });

// A failed test mustn't leave its fake animation frames to the next one.
afterEach(() => {
	vi.useRealTimers();
});

describe("LcdDisplay", () => {
	it("marks every part with a slot and merges className last", () => {
		const { container } = render(LcdDisplayParts);
		for (const slot of [
			"lcd-display",
			"lcd-display-screen",
			"lcd-display-content",
			"lcd-display-row",
			"lcd-display-label",
			"lcd-display-value",
			"lcd-display-separator",
			"lcd-display-status",
		]) {
			expect(container.querySelector(`[data-slot="${slot}"]`)).not.toBeNull();
		}
		const root = container.querySelector("[data-slot='lcd-display']");
		expect(root).toHaveClass("text-2xl");
		expect(root).not.toHaveClass("text-lg");
		expect(screen.getByText("128")).toHaveClass("text-white");
		expect(screen.getByRole("group")).toBe(root);
		expect(screen.getByRole("separator")).toBeInTheDocument();
	});

	it("sets the ink from variant and the text from size", () => {
		const { container } = render(LcdDisplay, { size: "lg", variant: "green" });
		const root = container.querySelector("[data-slot='lcd-display']");
		expect(root).toHaveAttribute("data-variant", "green");
		expect(root).toHaveAttribute("data-size", "lg");
		expect(root).toHaveClass("text-2xl");
		expect(root?.className).toContain("--lcd-display-ink:oklch(0.85_0.19_142)");
	});

	it("follows the theme unless an appearance is pinned", async () => {
		const { container, rerender } = render(LcdDisplay);
		const root = () => container.querySelector("[data-slot='lcd-display']");
		// Backlit with dark pixels by default, and the glowing set under `.dark`.
		expect(root()).toHaveAttribute("data-appearance", "auto");
		expect(root()?.className).toContain(
			"[--lcd-display-lit:color-mix(in_oklab,var(--lcd-display-ink),black_62%)]"
		);
		expect(root()?.className).toContain("dark:[--lcd-display-lit:var(--lcd-display-ink)]");
		await rerender({ appearance: "dark" });
		expect(root()).toHaveAttribute("data-appearance", "dark");
		expect(root()?.className).toContain("[--lcd-display-lit:var(--lcd-display-ink)]");
		expect(root()?.className).not.toContain("dark:");
		expect(root()?.className).not.toContain("black_62%");
		await rerender({ appearance: "light" });
		expect(root()?.className).toContain("black_62%");
		expect(root()?.className).not.toContain("dark:");
	});

	it("takes the ink from the theme's primary colour by default", () => {
		const { container } = render(LcdDisplay);
		const root = container.querySelector("[data-slot='lcd-display']");
		expect(root).toHaveAttribute("data-variant", "primary");
		expect(root?.className).toContain("[--lcd-display-ink:var(--primary)]");
	});

	it("drops the dot mask and scanlines when asked", () => {
		const { container } = render(LcdDisplay, { matrix: false, scanlines: false });
		const root = container.querySelector("[data-slot='lcd-display']");
		expect(root).not.toHaveAttribute("data-matrix");
		const content = container.querySelector("[data-slot='lcd-display-content']");
		expect(content?.className).not.toContain("mask-");
		const glass = container.querySelector("[data-slot='lcd-display-screen']");
		expect(glass?.className).not.toContain("repeating-linear-gradient");
	});

	it("announces a value only when live", () => {
		render(LcdDisplayValueHarness, { text: "Quiet" });
		render(LcdDisplayValueHarness, { live: true, text: "Loud" });
		expect(screen.getByText("Quiet")).not.toHaveAttribute("aria-live");
		expect(screen.getByText("Loud")).toHaveAttribute("aria-live", "polite");
	});

	it("flickers a value when its text changes", async () => {
		vi.useFakeTimers({ toFake: ["requestAnimationFrame"] });
		const { rerender } = render(LcdDisplayValueHarness, { text: "Low" });
		const value = screen.getByText("Low");
		expect(value).not.toHaveAttribute("data-changed");
		// The flicker watches the DOM, and mutation records arrive as a microtask.
		await rerender({ text: "High" });
		await Promise.resolve();
		expect(value).toHaveAttribute("data-changed");
		vi.advanceTimersByTime(100);
		flushSync();
		expect(value).not.toHaveAttribute("data-changed");
	});

	it("keeps a caller's ref beside its own", async () => {
		vi.useFakeTimers({ toFake: ["requestAnimationFrame"] });
		const { component, rerender } = render(LcdDisplayValueHarness, { text: "Low" });
		expect(component.getRef()).toBe(screen.getByText("Low"));
		await rerender({ text: "High" });
		await Promise.resolve();
		expect(component.getRef()).toHaveAttribute("data-changed");
	});

	it("blinks the status pixel by state", () => {
		const { container } = render(LcdDisplayStatus, { state: "busy" });
		const status = container.querySelector("[data-slot='lcd-display-status']");
		expect(status).toHaveAttribute("data-state", "busy");
		expect(status).toHaveAttribute("aria-hidden");
	});
});

describe("LcdDisplaySelect", () => {
	it("names the trigger by its row's label and shows the item label", () => {
		render(LcdDisplaySelectHarness);
		const trigger = screen.getByRole("combobox");
		expect(trigger).toHaveAccessibleName("Effort");
		expect(trigger).toHaveTextContent("High");
	});

	it("keeps the default cursor on the trigger, like every button in the kit", () => {
		render(LcdDisplaySelectHarness);
		expect(screen.getByRole("combobox").className).not.toMatch(/\bcursor-/u);
	});

	it("picks a choice from the popup", async () => {
		const user = setupUser();
		const onValueChange = vi.fn();
		render(LcdDisplaySelectHarness, { onValueChange });
		await user.click(screen.getByRole("combobox"));
		const option = await screen.findByRole("option", { name: "Low" });
		const popup = option.closest("[data-slot='lcd-display-select-content']");
		expect(popup).toHaveAttribute("data-variant", "primary");
		// The popup is portalled, so it carries the display's look itself.
		expect(popup).toHaveAttribute("data-appearance", "auto");
		await user.click(option);
		expect(onValueChange).toHaveBeenLastCalledWith("low");
		expect(screen.getByRole("combobox")).toHaveTextContent("Low");
	});

	it("flickers the trigger when the choice changes", async () => {
		const user = setupUser();
		render(LcdDisplaySelectHarness);
		const trigger = screen.getByRole("combobox");
		await user.click(trigger);
		await user.click(await screen.findByRole("option", { name: "Low" }));
		// bits-ui redraws the value on its own, outside the trigger's markup.
		expect(trigger).toHaveAttribute("data-changed");
	});

	it("names the trigger by a label with its own id", () => {
		render(LcdDisplaySelectHarness, { content: false, labelId: "effort-label" });
		const trigger = screen.getByRole("combobox");
		expect(trigger).toHaveAttribute("aria-labelledby", "effort-label");
		expect(trigger).toHaveAccessibleName("Effort");
	});

	it("tells parts on its screen its settings, and nothing outside one", () => {
		render(LcdDisplayWithProbes);
		expect(screen.getAllByTestId("probe").map((probe) => probe.textContent)).toEqual([
			"null",
			"lg false",
		]);
	});

	it("keeps a select's popup on the defaults outside a display", async () => {
		const user = setupUser();
		render(LcdDisplaySelectHarness, { display: false });
		await user.click(screen.getByRole("combobox"));
		const option = await screen.findByRole("option", { name: "Low" });
		const popup = option.closest("[data-slot='lcd-display-select-content']");
		expect(popup).toHaveAttribute("data-appearance", "auto");
		expect(popup).toHaveAttribute("data-variant", "primary");
	});

	it("carries a custom ink into the portalled popup", async () => {
		const user = setupUser();
		render(LcdDisplaySelectHarness, { style: "--lcd-display-ink: var(--chart-1)" });
		await user.click(screen.getByRole("combobox"));
		const option = await screen.findByRole("option", { name: "Low" });
		const popup = option.closest<HTMLElement>("[data-slot='lcd-display-select-content']");
		await vi.waitFor(() => {
			expect(popup?.style.getPropertyValue("--lcd-display-ink")).toBe("var(--chart-1)");
		});
	});
});
