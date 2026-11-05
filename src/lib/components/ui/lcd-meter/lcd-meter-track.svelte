<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { useLcdDisplay } from "#lib/components/ui/lcd-display/index.js";
	import { cn, type WithElementRef } from "#lib/utils.js";
	import { DOT_MASK, ON_GRID, PERIOD, SEGMENT_MASK } from "./lcd-meter-utils.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>, HTMLDivElement> = $props();

	const display = useLcdDisplay();
	const matrix = $derived(display?.matrix ?? true);
</script>

<!-- The unlit segments, which the bar and the held peak light. -->
<div
	bind:this={ref}
	data-slot="lcd-meter-track"
	class={cn(
		"relative col-start-2 h-(--lcd-meter-thickness)",
		PERIOD,
		ON_GRID,
		!matrix && DOT_MASK,
		className
	)}
	{...restProps}
>
	<div
		class={cn("absolute inset-0 bg-(--lcd-meter-unlit)", SEGMENT_MASK)}
		data-slot="lcd-meter-segments"
	>
		{@render children?.()}
	</div>
</div>
