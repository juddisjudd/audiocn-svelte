<script lang="ts" module>
	import type { LevelMeterClipProps } from "#lib/components/ui/level-meter/index.js";

	export type LcdMeterClipProps = LevelMeterClipProps;
</script>

<script lang="ts">
	import { LevelMeterClip } from "#lib/components/ui/level-meter/index.js";
	import { cn } from "#lib/utils.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: LcdMeterClipProps = $props();

	let clip: ReturnType<typeof LevelMeterClip> | undefined;

	export function report(db: number) {
		clip?.report(db);
	}

	export function reset() {
		clip?.reset();
	}
</script>

<!-- A CLIP flag: an unlit ghost that inverts while the clip hold is on. -->
<LevelMeterClip
	bind:this={clip}
	bind:ref
	data-slot="lcd-meter-clip"
	class={cn(
		"col-start-3 h-auto self-end justify-self-end rounded-sm px-1 py-0.5 text-[0.75em] font-normal text-(--lcd-meter-unlit) uppercase transition-none hover:bg-transparent focus-visible:ring-1 focus-visible:ring-(--lcd-display-lit) data-clipping:bg-(--lcd-display-lit) data-clipping:text-(--lcd-display-glass)",
		className
	)}
	{...restProps}
>
	{#if children}
		{@render children()}
	{:else}
		Clip
	{/if}
</LevelMeterClip>
