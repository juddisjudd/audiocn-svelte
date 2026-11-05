<script lang="ts" module>
	import type { HTMLAttributes } from "svelte/elements";
	import { cn, type WithElementRef } from "#lib/utils.js";

	export type LcdMeterBarProps = WithElementRef<HTMLAttributes<HTMLDivElement>, HTMLDivElement> & {
		/** Which measurement this bar shows. Layer a `rms` and a `peak` bar for a dual meter. Default `peak`. */
		measure?: "peak" | "rms";
	};
</script>

<script lang="ts">
	let {
		ref = $bindable(null),
		measure = "peak",
		class: className,
		...restProps
	}: LcdMeterBarProps = $props();
</script>

<!-- The lit segments. A segment lights whole or not at all. -->
<div
	bind:this={ref}
	aria-hidden="true"
	data-measure={measure}
	data-slot="lcd-meter-bar"
	class={cn(
		"absolute inset-0 bg-(--lcd-display-lit) [clip-path:inset(0_calc(100%_-_round(up,_var(--lcd-meter-bar-level)_*_100%,_var(--lcd-meter-period)))_0_0)]",
		measure === "rms"
			? "[--lcd-meter-bar-level:var(--meter-rms)]"
			: "[--lcd-meter-bar-level:var(--meter-level)]",
		className
	)}
	{...restProps}
></div>
