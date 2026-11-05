<script lang="ts" module>
	import type { HTMLAttributes } from "svelte/elements";
	import { cn, type WithElementRef } from "#lib/utils.js";

	export type LcdDisplayStatusProps = WithElementRef<
		Omit<HTMLAttributes<HTMLSpanElement>, "children">,
		HTMLSpanElement
	> & {
		/** `idle` blinks slowly, `busy` quickly, `off` shows nothing lit. Default `idle`. */
		state?: "idle" | "busy" | "off";
	};
</script>

<script lang="ts">
	let {
		ref = $bindable(null),
		state = "idle",
		class: className,
		...restProps
	}: LcdDisplayStatusProps = $props();
</script>

<!-- The blinking pixel in the bottom-right corner of the screen. -->
<span
	bind:this={ref}
	aria-hidden="true"
	data-slot="lcd-display-status"
	data-state={state}
	class={cn(
		"absolute right-2 bottom-2 size-1.5 animate-pulse bg-(--lcd-display-lit) data-[state=busy]:[animation-duration:0.6s] data-[state=off]:animate-none data-[state=off]:bg-(--lcd-display-ink-unlit) motion-reduce:animate-none",
		className
	)}
	{...restProps}
></span>
