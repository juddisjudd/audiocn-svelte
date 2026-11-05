<script lang="ts" module>
	import { tv } from "tailwind-variants";
	import type { HTMLAttributes } from "svelte/elements";

	import type { AudioSize } from "#lib/hooks/use-audio-config.svelte.js";
	import type { TempoChangeDetails } from "#lib/hooks/use-tap-tempo.svelte.js";
	import { cn, type WithElementRef } from "#lib/utils.js";

	export const tempoControlVariants = tv({
		base: "group/tempo-control inline-flex items-center gap-2 data-disabled:opacity-50",
		variants: {
			size: {
				default: "[--tempo-height:--spacing(8)]",
				lg: "[--tempo-height:--spacing(9)]",
				sm: "[--tempo-height:--spacing(7)]",
			},
		},
		defaultVariants: { size: "default" },
	});

	export type TempoControlProps = WithElementRef<
		Omit<HTMLAttributes<HTMLDivElement>, "onchange">,
		HTMLDivElement
	> & {
		/** BPM. Default 120. */
		value?: number;
		onValueChange?: (value: number, details: TempoChangeDetails) => void;
		onValueCommit?: (value: number) => void;
		/** BPM bounds. Defaults 30 and 600. Both must be positive. */
		min?: number;
		max?: number;
		/** Shift+arrow increment. Default 10. Must be a positive integer. */
		largeStep?: number;
		/** Idle milliseconds before the next tap starts a new sequence. Default 2000. */
		tapTimeout?: number;
		size?: AudioSize;
		disabled?: boolean;
		readOnly?: boolean;
		/** Name of the numeric form field. */
		name?: string;
	};
</script>

<script lang="ts">
	import { clamp } from "#lib/audio/decibels.js";
	import { useAudioConfig } from "#lib/hooks/use-audio-config.svelte.js";
	import { useTapTempo } from "#lib/hooks/use-tap-tempo.svelte.js";
	import TempoControlInput from "./tempo-control-input.svelte";
	import TempoControlTap from "./tempo-control-tap.svelte";
	import { setTempoControl } from "./tempo-control-utils.js";

	let {
		ref = $bindable(null),
		value = $bindable(120),
		onValueChange,
		onValueCommit,
		min: minProp = 30,
		max: maxProp = 600,
		largeStep = 10,
		tapTimeout = 2000,
		size: sizeProp,
		disabled: disabledProp,
		readOnly = false,
		name,
		class: className,
		children,
		...restProps
	}: TempoControlProps = $props();

	const min = $derived(Math.ceil(minProp));
	const max = $derived(Math.floor(maxProp));
	const config = useAudioConfig();
	const disabled = $derived(disabledProp ?? config.disabled ?? false);
	const size = $derived(sizeProp ?? config.size ?? "default");

	const tempo = useTapTempo(() => ({
		disabled,
		max,
		min,
		onValueChange: (next, details) => {
			value = next;
			onValueChange?.(next, details);
		},
		onValueCommitted: (next) => onValueCommit?.(next),
		readOnly,
		tapTimeout,
		value,
	}));

	setTempoControl({
		get value() {
			return tempo.value;
		},
		get min() {
			return min;
		},
		get max() {
			return max;
		},
		get largeStep() {
			return Math.max(1, Math.round(largeStep));
		},
		get disabled() {
			return disabled;
		},
		get readOnly() {
			return readOnly;
		},
		normalize: (next) => clamp(Math.round(next), min, max),
		setValue: tempo.setValue,
		commit: (next) => onValueCommit?.(next),
		resetTaps: tempo.resetTaps,
		tap: tempo.tap,
	});
</script>

<div
	bind:this={ref}
	role="group"
	aria-label="Tempo"
	data-slot="tempo-control"
	data-size={size}
	data-disabled={disabled ? "" : undefined}
	data-readonly={readOnly ? "" : undefined}
	class={cn(tempoControlVariants({ size }), className)}
	{...restProps}
>
	{#if children}
		{@render children()}
	{:else}
		<TempoControlInput />
		<TempoControlTap />
	{/if}
</div>
{#if name}
	<input
		type="number"
		aria-hidden="true"
		tabindex={-1}
		class="sr-only"
		{name}
		value={tempo.value}
		{min}
		{max}
		step={1}
		{disabled}
		readonly={readOnly}
	/>
{/if}
