<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn, type WithElementRef } from "#lib/utils.js";
	import { getLcdDisplayRowContext } from "./lcd-display-utils.js";

	let {
		ref = $bindable(null),
		id,
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLSpanElement>, HTMLSpanElement> = $props();

	const row = getLcdDisplayRowContext();

	// A caller's id replaces the generated one, so the row's select points at it.
	$effect.pre(() => {
		if (!row || id === undefined || id === null) {
			return;
		}
		row.setCustomLabelId(id);
		return () => row.setCustomLabelId(undefined);
	});
</script>

<span
	bind:this={ref}
	id={id ?? row?.labelId}
	data-slot="lcd-display-label"
	class={cn("text-(--lcd-display-ink-dim)", className)}
	{...restProps}
>
	{@render children?.()}
</span>
