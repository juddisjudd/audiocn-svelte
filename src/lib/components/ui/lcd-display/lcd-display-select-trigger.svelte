<script lang="ts" module>
	import { Select as SelectPrimitive } from "bits-ui";
	import { cn, type WithoutChild } from "#lib/utils.js";

	export type LcdDisplaySelectTriggerProps = WithoutChild<SelectPrimitive.TriggerProps> & {
		/** Shown while nothing is selected. */
		placeholder?: string;
	};
</script>

<script lang="ts">
	import { changeFlicker, FLICKER, getLcdDisplayRowContext } from "./lcd-display-utils.js";

	let {
		ref = $bindable(null),
		placeholder,
		class: className,
		children,
		...restProps
	}: LcdDisplaySelectTriggerProps = $props();

	const row = getLcdDisplayRowContext();
</script>

<!-- The selected value and a pixel chevron. Named by the row's label. -->
<SelectPrimitive.Trigger
	bind:ref
	{@attach changeFlicker}
	role="combobox"
	aria-labelledby={row?.labelId}
	data-slot="lcd-display-select-trigger"
	class={cn(
		"group/lcd-display-select-trigger -mx-1 inline-flex items-center gap-3 rounded-sm px-1 py-0.5 text-(--lcd-display-lit) uppercase tabular-nums outline-none focus-visible:ring-1 focus-visible:ring-(--lcd-display-lit) disabled:text-(--lcd-display-ink-dim) data-placeholder:text-(--lcd-display-ink-dim)",
		FLICKER,
		className
	)}
	{...restProps}
>
	{#if children}
		{@render children()}
	{:else}
		<SelectPrimitive.Value {placeholder} />
	{/if}
	<span
		aria-hidden="true"
		class="transition-transform duration-150 group-data-[state=open]/lcd-display-select-trigger:rotate-180 motion-reduce:transition-none"
	>
		<!-- A 5 × 3 pixel chevron. -->
		<svg
			aria-hidden="true"
			class="h-1.5 w-2.5 shrink-0"
			fill="currentColor"
			shape-rendering="crispEdges"
			viewBox="0 0 5 3"
		>
			<path d="M0 0h1v1H0zM4 0h1v1H4zM1 1h1v1H1zM3 1h1v1H3zM2 2h1v1H2z" />
		</svg>
	</span>
</SelectPrimitive.Trigger>
