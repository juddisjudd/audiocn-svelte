import { getContext, setContext } from "svelte";
import type { Attachment } from "svelte/attachments";

export type LcdDisplayVariant = "primary" | "amber" | "green" | "cyan" | "red";
export type LcdDisplaySize = "sm" | "default" | "lg";
export type LcdDisplayAppearance = "auto" | "light" | "dark";

export interface LcdDisplayContextValue {
	/** The display itself, whose variables the portalled popup copies. */
	readonly root: HTMLDivElement | null;
	readonly appearance: LcdDisplayAppearance;
	readonly variant: LcdDisplayVariant;
	readonly size: LcdDisplaySize;
	readonly matrix: boolean;
	readonly scanlines: boolean;
}

/** What a select outside a display falls back to. */
export const DEFAULT_CONTEXT: LcdDisplayContextValue = {
	appearance: "auto",
	matrix: true,
	root: null,
	scanlines: true,
	size: "default",
	variant: "primary",
};

const LCD_DISPLAY_KEY = Symbol("audiocn.lcd-display");

export const setLcdDisplayContext = (value: LcdDisplayContextValue): LcdDisplayContextValue =>
	setContext(LCD_DISPLAY_KEY, value);

/** The surrounding display's settings, or null outside one. For parts built to sit on its screen, like `LcdMeter`. */
export const useLcdDisplay = (): LcdDisplayContextValue | null =>
	getContext<LcdDisplayContextValue | undefined>(LCD_DISPLAY_KEY) ?? null;

export interface LcdDisplayRowContextValue {
	readonly labelId: string;
	setCustomLabelId: (id: string | undefined) => void;
}

const LCD_DISPLAY_ROW_KEY = Symbol("audiocn.lcd-display-row");

export const setLcdDisplayRowContext = (
	value: LcdDisplayRowContextValue
): LcdDisplayRowContextValue => setContext(LCD_DISPLAY_ROW_KEY, value);

export const getLcdDisplayRowContext = (): LcdDisplayRowContextValue | null =>
	getContext<LcdDisplayRowContextValue | undefined>(LCD_DISPLAY_ROW_KEY) ?? null;

/** The variables a caller may set on the display, which the portalled popup copies since it cannot inherit them. */
export const SHARED_VARIABLES = [
	"--lcd-display-bezel",
	"--lcd-display-bezel-edge",
	"--lcd-display-font",
	"--lcd-display-glass",
	"--lcd-display-glow",
	"--lcd-display-ink",
	"--lcd-display-ink-dim",
	"--lcd-display-ink-unlit",
	"--lcd-display-lit",
	"--lcd-display-pitch",
] as const;

export const FLICKER =
	"transition-opacity duration-150 data-changed:opacity-35 data-changed:duration-0 motion-reduce:transition-none motion-reduce:data-changed:opacity-100";

/** Dims a part for a moment when its text changes, watching the DOM so a select's own value redraw counts too. */
export const changeFlicker: Attachment<HTMLElement> = (element) => {
	let text = element.textContent;
	let frame = 0;
	const observer = new MutationObserver(() => {
		if (element.textContent === text) {
			return;
		}
		text = element.textContent;
		cancelAnimationFrame(frame);
		element.dataset.changed = "";
		// Two frames: one to paint dimmed, one to start the fade back.
		frame = requestAnimationFrame(() => {
			frame = requestAnimationFrame(() => {
				delete element.dataset.changed;
			});
		});
	});
	observer.observe(element, {
		characterData: true,
		childList: true,
		subtree: true,
	});
	return () => {
		observer.disconnect();
		cancelAnimationFrame(frame);
		delete element.dataset.changed;
	};
};
