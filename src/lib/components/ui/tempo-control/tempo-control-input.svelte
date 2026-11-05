<script lang="ts" module>
	import type { HTMLInputAttributes } from "svelte/elements";
	import { cn, type WithElementRef } from "#lib/utils.js";

	export type TempoControlInputProps = WithElementRef<
		Omit<HTMLInputAttributes, "value">,
		HTMLInputElement
	>;
</script>

<script lang="ts">
	import {
		formatTempo,
		isExtraDecimal,
		isTempoChar,
		parseTempo,
		useTempoControl,
	} from "./tempo-control-utils.js";

	let {
		ref = $bindable(null),
		class: className,
		oninput,
		onblur,
		onkeydown,
		...restProps
	}: TempoControlInputProps = $props();

	const tempo = useTempoControl("TempoControlInput");

	/** Text being typed; null shows the formatted value. */
	let draft = $state<string | null>(null);
	const text = $derived(draft ?? formatTempo(tempo.value));

	const commitDraft = (event: Event) => {
		if (draft === null) {
			return;
		}
		const parsed = parseTempo(draft);
		draft = null;
		if (parsed === null) {
			return;
		}
		const next = tempo.normalize(parsed);
		tempo.setValue(next, { event, reason: "input" });
		tempo.commit(next);
	};

	const handleInput: TempoControlInputProps["oninput"] = (event) => {
		oninput?.(event);
		if (event.defaultPrevented || tempo.disabled || tempo.readOnly) {
			return;
		}
		tempo.resetTaps();
		const next = event.currentTarget.value;
		if (![...next].every(isTempoChar)) {
			event.currentTarget.value = text;
			return;
		}
		draft = next;
		const parsed = parseTempo(next);
		if (parsed !== null) {
			tempo.setValue(parsed, { event, reason: "input" });
		}
	};

	const handleBlur: TempoControlInputProps["onblur"] = (event) => {
		onblur?.(event);
		if (event.defaultPrevented || tempo.disabled || tempo.readOnly) {
			return;
		}
		commitDraft(event);
	};

	const handleKeyDown: TempoControlInputProps["onkeydown"] = (event) => {
		onkeydown?.(event);
		if (event.defaultPrevented || tempo.disabled || tempo.readOnly) {
			return;
		}
		const stepKey = event.key === "ArrowUp" || event.key === "ArrowDown";
		if (event.isComposing || (event.altKey && !stepKey) || event.ctrlKey || event.metaKey) {
			return;
		}
		const input = event.currentTarget;
		if (event.key.length === 1) {
			const start = input.selectionStart ?? 0;
			const end = input.selectionEnd ?? 0;
			if (!isTempoChar(event.key) || isExtraDecimal(event.key, input.value, start, end)) {
				event.preventDefault();
			}
			return;
		}
		const bounds: Record<string, number> = { End: tempo.max, Home: tempo.min };
		const bound = bounds[event.key];
		if (!stepKey && bound === undefined) {
			return;
		}
		event.preventDefault();
		event.stopPropagation();
		// Step from unsaved typing; an emptied field starts from 0, clamped to the range.
		const empty = draft !== null && draft.trim() === "";
		const typed = draft === null ? null : parseTempo(draft);
		draft = null;
		let next = bound ?? 0;
		if (bound === undefined && !empty) {
			const amount = event.altKey ? 1 : event.shiftKey ? tempo.largeStep : 1;
			next = (typed ?? tempo.value) + (event.key === "ArrowUp" ? amount : -amount);
		}
		next = tempo.normalize(next);
		if (next === tempo.value && !empty) {
			return;
		}
		tempo.setValue(next, { event, reason: "keyboard" });
		tempo.commit(next);
	};
</script>

<div
	role="group"
	data-slot="tempo-control-input-group"
	data-disabled={tempo.disabled ? "" : undefined}
	data-readonly={tempo.readOnly ? "" : undefined}
	class="flex h-(--tempo-height) items-center rounded-lg bg-input/50 focus-within:ring-3 focus-within:ring-ring/30"
>
	<input
		bind:this={ref}
		type="text"
		inputmode="numeric"
		autocomplete="off"
		autocorrect="off"
		spellcheck="false"
		aria-roledescription="Number field"
		aria-label="Tempo in beats per minute"
		data-slot="tempo-control-input"
		data-disabled={tempo.disabled ? "" : undefined}
		data-readonly={tempo.readOnly ? "" : undefined}
		class={cn(
			"h-full w-11 bg-transparent px-2 text-end font-mono text-sm tabular-nums outline-hidden",
			className
		)}
		disabled={tempo.disabled}
		readonly={tempo.readOnly}
		value={text}
		oninput={handleInput}
		onblur={handleBlur}
		onkeydown={handleKeyDown}
		{...restProps}
	/>
	<span
		aria-hidden="true"
		class="pr-2 text-xs text-muted-foreground"
		data-slot="tempo-control-unit"
	>
		BPM
	</span>
</div>
