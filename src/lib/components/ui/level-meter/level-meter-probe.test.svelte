<script lang="ts">
	import { useLevelMeter } from "./index.js";

	const meter = useLevelMeter("Probe");
</script>

<span data-testid="probe"
	>{`${meter.minDb}..${meter.maxDb} ${meter.taper.toPosition(-30)} ${meter.zones.length} ${meter.channelCount}`}</span
>
