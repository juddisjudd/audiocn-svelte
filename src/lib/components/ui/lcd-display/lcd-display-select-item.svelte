<script lang="ts" module>
	import { Select as SelectPrimitive } from "bits-ui";
	import { cn, type WithoutChild } from "#lib/utils.js";

	export type LcdDisplaySelectItemProps = WithoutChild<SelectPrimitive.ItemProps>;
</script>

<script lang="ts">
	let {
		ref = $bindable(null),
		value,
		label,
		class: className,
		children: childrenProp,
		...restProps
	}: LcdDisplaySelectItemProps = $props();
</script>

<!-- One choice. Highlighted choices invert, like an LCD menu. -->
<SelectPrimitive.Item
	bind:ref
	{value}
	{label}
	data-slot="lcd-display-select-item"
	class={cn(
		"flex cursor-default items-center gap-2 rounded-sm px-2 py-2 text-(--lcd-display-ink-dim) outline-none select-none data-highlighted:bg-(--lcd-display-lit) data-highlighted:text-(--lcd-display-glass) data-selected:text-(--lcd-display-lit) data-selected:data-highlighted:text-(--lcd-display-glass) data-disabled:opacity-40",
		className
	)}
	{...restProps}
>
	{#snippet children({ selected, highlighted })}
		<!-- Keeps its width when hidden, so the choices stay aligned. -->
		<span class="size-1.5 shrink-0">
			{#if selected}
				<!-- A lit pixel instead of a check mark. -->
				<span aria-hidden="true" class="block size-full" data-slot="lcd-display-select-indicator">
					<span class="block size-full bg-current"></span>
				</span>
			{/if}
		</span>
		<span>
			{#if childrenProp}
				{@render childrenProp({ selected, highlighted })}
			{:else}
				{label ?? value}
			{/if}
		</span>
	{/snippet}
</SelectPrimitive.Item>
