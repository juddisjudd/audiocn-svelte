<script lang="ts" module>
	import type { HTMLAttributes } from "svelte/elements";
	import { cn, type WithElementRef } from "#lib/utils.js";

	export type LcdDisplayValueProps = WithElementRef<
		HTMLAttributes<HTMLSpanElement>,
		HTMLSpanElement
	> & {
		/** Announce changes to screen readers (`aria-live="polite"`). Default false. */
		live?: boolean;
	};
</script>

<script lang="ts">
	import { changeFlicker, FLICKER } from "./lcd-display-utils.js";

	let {
		ref = $bindable(null),
		live = false,
		class: className,
		children,
		...restProps
	}: LcdDisplayValueProps = $props();
</script>

<!-- Bright, glowing text that flickers when it changes. -->
<span
	bind:this={ref}
	{@attach changeFlicker}
	aria-live={live ? "polite" : undefined}
	data-slot="lcd-display-value"
	class={cn("text-(--lcd-display-lit) tabular-nums", FLICKER, className)}
	{...restProps}
>
	{@render children?.()}
</span>
