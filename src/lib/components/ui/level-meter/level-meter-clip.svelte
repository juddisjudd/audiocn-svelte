<script lang="ts" module>
	import type { ClipIndicatorProps } from "#lib/components/ui/clip-indicator/index.js";

	/** To keep counting clips offscreen, set `pauseWhenHidden={false}` on the meter. */
	export type LevelMeterClipProps = Omit<ClipIndicatorProps, "pauseWhenHidden" | "source">;
</script>

<script lang="ts">
	import { ClipIndicator } from "#lib/components/ui/clip-indicator/index.js";
	import { useLevelMeterContext } from "./level-meter-utils.js";

	let { ref = $bindable(null), ...restProps }: LevelMeterClipProps = $props();

	const context = useLevelMeterContext("LevelMeterClip");
	let indicator: ReturnType<typeof ClipIndicator> | undefined;

	export function report(db: number) {
		indicator?.report(db);
	}

	export function reset() {
		indicator?.reset();
	}
</script>

<ClipIndicator
	bind:this={indicator}
	bind:ref
	pauseWhenHidden={false}
	source={context.frames}
	{...restProps}
/>
