<script lang="ts" module>
	import type { LevelMeterChannelProps } from "#lib/components/ui/level-meter/index.js";

	export type LcdMeterChannelProps = LevelMeterChannelProps;
</script>

<script lang="ts">
	import { LevelMeterChannel } from "#lib/components/ui/level-meter/index.js";
	import { cn } from "#lib/utils.js";
	import { setLcdMeterChannelContext } from "./lcd-meter-utils.js";

	let {
		ref = $bindable(null),
		index = 0,
		class: className,
		children,
		...restProps
	}: LcdMeterChannelProps = $props();

	setLcdMeterChannelContext({
		get index() {
			return index;
		},
	});
</script>

<!-- One row of the meter: a label, a track and a readout for one channel. -->
<LevelMeterChannel
	bind:ref
	{index}
	data-slot="lcd-meter-channel"
	class={cn("col-span-full grid grid-cols-subgrid items-center", className)}
	{...restProps}
>
	{@render children?.()}
</LevelMeterChannel>
