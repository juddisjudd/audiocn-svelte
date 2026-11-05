import { getContext, setContext } from "svelte";

import type { TempoChangeDetails } from "#lib/hooks/use-tap-tempo.svelte.js";

export interface TempoControlContext {
	readonly value: number;
	readonly min: number;
	readonly max: number;
	readonly largeStep: number;
	readonly disabled: boolean;
	readonly readOnly: boolean;
	/** Rounds to whole BPM and clamps to the range. */
	normalize: (value: number) => number;
	setValue: (value: number, details: TempoChangeDetails) => void;
	commit: (value: number) => void;
	resetTaps: () => void;
	tap: (event?: Event) => void;
}

const TEMPO_CONTROL_KEY = Symbol("audiocn.tempo-control");

export const setTempoControl = (context: TempoControlContext): TempoControlContext =>
	setContext(TEMPO_CONTROL_KEY, context);

export const useTempoControl = (part: string): TempoControlContext => {
	const context = getContext<TempoControlContext | undefined>(TEMPO_CONTROL_KEY);
	if (!context) {
		throw new Error(`${part} must be used inside TempoControl.`);
	}
	return context;
};

const tempoFormat = new Intl.NumberFormat(undefined, {
	maximumFractionDigits: 0,
	useGrouping: false,
});

export const formatTempo = (value: number) => tempoFormat.format(value);

// Arabic-Indic, Persian and fullwidth digits start at a multiple of 16, so `% 16` is the digit.
const LOCAL_DIGITS = /[٠-٩۰-۹０-９]/gu;
const DIGIT = /[0-9٠-٩۰-۹０-９]/u;
const SYMBOLS = new Set([".", ",", "．", "，", "٫", "٬", "+", "＋", "﹢"]);
const PLUS_SIGNS = /[+＋﹢]/gu;
const SPACE = /\p{Zs}/u;
const FORMAT_CONTROL = /\p{Cf}/u;

let localeSeparators: { decimal: string; group: string } | null = null;

const separators = () => {
	if (!localeSeparators) {
		const parts = new Intl.NumberFormat().formatToParts(11_111.1);
		localeSeparators = {
			decimal: parts.find((part) => part.type === "decimal")?.value ?? ".",
			group: parts.find((part) => part.type === "group")?.value ?? ",",
		};
	}
	return localeSeparators;
};

/** Whether a character can be typed into the tempo input. */
export const isTempoChar = (char: string) => {
	const { decimal, group } = separators();
	return (
		DIGIT.test(char) ||
		SYMBOLS.has(char) ||
		char === decimal ||
		char === group ||
		(SPACE.test(group) && SPACE.test(char)) ||
		FORMAT_CONTROL.test(char)
	);
};

/** Whether typing `char` would add a second decimal separator outside the selection. */
export const isExtraDecimal = (char: string, text: string, start: number, end: number) => {
	const { decimal } = separators();
	if (char !== decimal) {
		return false;
	}
	const index = text.indexOf(decimal);
	return index !== -1 && !(index >= start && index < end);
};

/** Reads a typed BPM in the user's locale, or null when it is not a number yet. */
export const parseTempo = (text: string): number | null => {
	const { decimal, group } = separators();
	let normalized = text
		.replace(/\p{Cf}/gu, "")
		.replace(PLUS_SIGNS, "")
		.replace(LOCAL_DIGITS, (char) => String(char.charCodeAt(0) % 16));
	normalized = SPACE.test(group)
		? normalized.replace(/\p{Zs}/gu, "")
		: normalized.replaceAll(group, "").trim();
	normalized = normalized.replaceAll(decimal, ".").replace(/[．٫]/gu, ".").replace(/[，٬]/gu, "");
	const lastDot = normalized.lastIndexOf(".");
	if (lastDot !== -1) {
		normalized = `${normalized.slice(0, lastDot).replaceAll(".", "")}.${normalized.slice(lastDot + 1)}`;
	}
	if (normalized === "" || normalized === ".") {
		return null;
	}
	const parsed = Number(normalized);
	return Number.isFinite(parsed) ? parsed : null;
};
