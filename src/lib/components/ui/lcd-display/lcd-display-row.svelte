<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn, type WithElementRef } from "#lib/utils.js";
	import { setLcdDisplayRowContext } from "./lcd-display-utils.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>, HTMLDivElement> = $props();

	const generatedId = $props.id();
	let customLabelId = $state<string>();

	setLcdDisplayRowContext({
		get labelId() {
			return customLabelId ?? generatedId;
		},
		setCustomLabelId: (id) => {
			customLabelId = id;
		},
	});
</script>

<!-- One line of the screen: a label on the left, a value on the right. -->
<div
	bind:this={ref}
	data-slot="lcd-display-row"
	class={cn("flex items-center justify-between gap-8 py-3", className)}
	{...restProps}
>
	{@render children?.()}
</div>
