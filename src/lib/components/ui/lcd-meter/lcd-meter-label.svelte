<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn, type WithElementRef } from "#lib/utils.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLSpanElement>, HTMLSpanElement> = $props();
</script>

<!-- Dim text naming a channel, in a column a whole number of dots wide. -->
<span
	bind:this={ref}
	data-slot="lcd-meter-label"
	class={cn(
		"col-start-1 min-w-[round(up,_1.5em,_var(--lcd-display-pitch))] text-(--lcd-display-ink-dim)",
		className
	)}
	{...restProps}
>
	{@render children?.()}
</span>
