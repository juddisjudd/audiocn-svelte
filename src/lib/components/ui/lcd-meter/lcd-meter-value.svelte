<script lang="ts" module>
	import type { LevelMeterValueProps } from "#lib/components/ui/level-meter/index.js";

	export type LcdMeterValueProps = LevelMeterValueProps;
</script>

<script lang="ts">
	import { LevelMeterValue } from "#lib/components/ui/level-meter/index.js";
	import { cn } from "#lib/utils.js";
	import { getLcdMeterChannelContext } from "./lcd-meter-utils.js";

	let {
		ref = $bindable(null),
		channel,
		unit = false,
		class: className,
		...restProps
	}: LcdMeterValueProps = $props();

	const row = getLcdMeterChannelContext();
</script>

<!-- The readout sizes itself in ch, so ×1.2 adds the screen's 0.12em tracking per 0.6em mono digit; text-[1em] undoes LevelMeterValue's text-xs. -->
<LevelMeterValue
	bind:ref
	channel={channel ?? row?.index ?? "max"}
	data-slot="lcd-meter-value"
	class={cn(
		"col-start-3 min-w-[calc(var(--db-readout-width)*1.2)] font-(family-name:--lcd-display-font) text-[1em] text-(--lcd-display-lit)",
		className
	)}
	{unit}
	{...restProps}
/>
