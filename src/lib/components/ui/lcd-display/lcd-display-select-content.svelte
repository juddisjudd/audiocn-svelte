<script lang="ts" module>
	import { Select as SelectPrimitive } from "bits-ui";
	import { cn, type WithoutChild } from "#lib/utils.js";

	export type LcdDisplaySelectContentProps = WithoutChild<SelectPrimitive.ContentProps>;
</script>

<script lang="ts">
	import { mergeProps } from "bits-ui";
	import { lcdDisplayVariants } from "./lcd-display.svelte";
	import LcdDisplayScreen from "./lcd-display-screen.svelte";
	import { DEFAULT_CONTEXT, SHARED_VARIABLES, useLcdDisplay } from "./lcd-display-utils.js";

	let {
		ref = $bindable(null),
		align = "end",
		alignOffset = 0,
		side = "bottom",
		sideOffset = 8,
		preventScroll = true,
		class: className,
		style,
		children,
		...restProps
	}: LcdDisplaySelectContentProps = $props();

	const display = useLcdDisplay() ?? DEFAULT_CONTEXT;
	let shared = $state("");
	const mergedStyle = $derived(mergeProps({ style: shared }, { style }).style);

	// Copies the display's variables, so a custom ink or font reaches the popup.
	$effect(() => {
		const root = display.root;
		if (!(ref && root)) {
			return;
		}
		const computed = getComputedStyle(root);
		const declarations: string[] = [];
		for (const name of SHARED_VARIABLES) {
			const value = computed.getPropertyValue(name).trim();
			if (value) {
				declarations.push(`${name}: ${value};`);
			}
		}
		shared = declarations.join(" ");
	});
</script>

<!-- The list of choices, drawn as a small screen in the display's ink. -->
<SelectPrimitive.Portal>
	<SelectPrimitive.Content
		bind:ref
		{align}
		{alignOffset}
		{side}
		{sideOffset}
		{preventScroll}
		data-appearance={display.appearance}
		data-slot="lcd-display-select-content"
		data-variant={display.variant}
		class={cn(
			lcdDisplayVariants({
				appearance: display.appearance,
				size: display.size,
				variant: display.variant,
			}),
			"isolate z-50 max-h-(--bits-select-content-available-height) min-w-(--bits-select-anchor-width) origin-(--bits-select-content-transform-origin) overflow-y-auto rounded-md bg-(--lcd-display-bezel-edge) p-1 font-(family-name:--lcd-display-font) leading-none tracking-[0.12em] uppercase shadow-xl ring-1 ring-(--lcd-display-bezel-ring) transition-[opacity,scale] duration-100 outline-none data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none",
			className
		)}
		style={mergedStyle}
		{...restProps}
	>
		<LcdDisplayScreen contentClass="p-1" matrix={display.matrix} scanlines={display.scanlines}>
			<SelectPrimitive.Viewport>
				{@render children?.()}
			</SelectPrimitive.Viewport>
		</LcdDisplayScreen>
	</SelectPrimitive.Content>
</SelectPrimitive.Portal>
