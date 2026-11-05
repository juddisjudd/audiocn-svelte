<script lang="ts" module>
	import type { Snippet } from "svelte";
	import type { HTMLButtonAttributes } from "svelte/elements";
	import { cn, type WithElementRef } from "#lib/utils.js";

	export type TempoControlTapProps = WithElementRef<HTMLButtonAttributes, HTMLButtonElement> & {
		/** Renders your own element with the tap button props. */
		child?: Snippet<[{ props: Record<string, unknown> }]>;
	};
</script>

<script lang="ts">
	import { mergeProps } from "bits-ui";
	import { useTempoControl } from "./tempo-control-utils.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		child,
		disabled: disabledProp,
		onclick,
		onkeydown,
		...restProps
	}: TempoControlTapProps = $props();

	const tempo = useTempoControl("TempoControlTap");
	const disabled = $derived(tempo.disabled || tempo.readOnly || Boolean(disabledProp));

	const mergedProps = $derived(
		mergeProps(
			{
				"aria-label": "Tap tempo",
				class: cn(
					"border-border bg-background hover:bg-muted focus-visible:ring-ring/30 active:bg-muted inline-flex h-(--tempo-height) shrink-0 touch-manipulation items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-[background-color,box-shadow,transform,scale] outline-none select-none focus-visible:ring-3 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100",
					className
				),
				"data-disabled": disabled ? "" : undefined,
				"data-slot": "tempo-control-tap",
				disabled,
				onclick: (event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }) => {
					onclick?.(event);
					if (!event.defaultPrevented) {
						tempo.tap(event);
					}
				},
				onkeydown: (event: KeyboardEvent & { currentTarget: EventTarget & HTMLButtonElement }) => {
					onkeydown?.(event);
					if (event.repeat && (event.key === "Enter" || event.key === " ")) {
						event.preventDefault();
					}
				},
				type: "button" as const,
			},
			restProps
		)
	);
</script>

{#if child}
	{@render child({ props: mergedProps })}
{:else}
	<button bind:this={ref} {...mergedProps}>
		{#if children}
			{@render children()}
		{:else}
			Tap
		{/if}
	</button>
{/if}
