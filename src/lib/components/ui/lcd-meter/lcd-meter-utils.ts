import { getContext, setContext } from "svelte";

import { formatDb } from "#lib/audio/decibels.js";

/** The marks a recorder screen prints, kept to the meter's range. */
export const DEFAULT_TICKS = [6, 3, 0, -3, -6, -12, -24, -48];
/** Off the dot grid by less than this, in pixels, counts as on it. */
const GRID_EPSILON = 0.01;

/** A segment and the gap after it. */
export const PERIOD = "[--lcd-meter-period:calc(var(--lcd-meter-segment)_+_var(--lcd-meter-gap))]";

/** Starts on the dot grid, and cuts the column down to whole segments so the last one is never cut. */
export const ON_GRID =
	"ml-(--lcd-meter-nudge-x) w-[calc(round(down,_100%_-_var(--lcd-meter-nudge-x)_+_var(--lcd-meter-gap),_var(--lcd-meter-period))_-_var(--lcd-meter-gap))]";

export const SEGMENT_MASK =
	"mask-[repeating-linear-gradient(to_right,#000_0_var(--lcd-meter-segment),transparent_var(--lcd-meter-segment)_var(--lcd-meter-period))]";

/** The display's dot grid, for a track on a screen whose own mask is off. */
export const DOT_MASK =
	"mask-[radial-gradient(circle,#000_58%,transparent_64%)] mask-size-[var(--lcd-display-pitch)_var(--lcd-display-pitch)]";

interface LcdMeterChannelContextValue {
	readonly index: number;
}

const LCD_METER_CHANNEL_KEY = Symbol("audiocn.lcd-meter-channel");

export const setLcdMeterChannelContext = (
	value: LcdMeterChannelContextValue
): LcdMeterChannelContextValue => setContext(LCD_METER_CHANNEL_KEY, value);

/** The channel a readout inside a row shows, or null outside a row. */
export const getLcdMeterChannelContext = (): LcdMeterChannelContextValue | null =>
	getContext<LcdMeterChannelContextValue | undefined>(LCD_METER_CHANNEL_KEY) ?? null;

/** L and R for a pair, numbers for more, nothing for one. */
export const channelLabel = (index: number, count: number) => {
	if (count === 2) {
		return index === 0 ? "L" : "R";
	}
	return count > 2 ? String(index + 1) : null;
};

/** How far short of the next dot a distance ends, or 0 on a dot. */
export const toNextDot = (distance: number, pitch: number) => {
	const past = ((distance % pitch) + pitch) % pitch;
	return past < GRID_EPSILON || pitch - past < GRID_EPSILON ? 0 : pitch - past;
};

/** The screen's dot pitch in pixels, read from its dot mask; 0 with the mask off, when there is no grid to meet. */
export const pitchOf = (content: HTMLElement) => {
	const [width = ""] = (getComputedStyle(content).maskSize || "").split(" ");
	return width.endsWith("px") ? Number(width.slice(0, -"px".length)) : 0;
};

/** Magnitudes, as recorder screens print them; above 0 keeps its plus. */
export const printMagnitude = (db: number) =>
	formatDb(db, { decimals: 0, sign: db > 0 ? "auto" : "never", unit: false });
