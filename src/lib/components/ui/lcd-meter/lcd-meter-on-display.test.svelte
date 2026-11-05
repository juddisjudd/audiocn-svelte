<script lang="ts">
	import { LcdDisplay, type LcdDisplaySize } from "#lib/components/ui/lcd-display/index.js";
	import { LcdMeter, type LcdMeterProps } from "./index.js";

	let {
		matrix = true,
		size = "default",
		...meterProps
	}: LcdMeterProps & { matrix?: boolean; size?: LcdDisplaySize } = $props();

	let ref = $state<HTMLDivElement | null>(null);

	export function getRef() {
		return ref;
	}
</script>

<LcdDisplay {matrix} {size}>
	<LcdMeter bind:ref {...meterProps} />
</LcdDisplay>
