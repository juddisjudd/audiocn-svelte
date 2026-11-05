<script lang="ts">
	import { LevelMeter } from "./index.js";
	import Probe from "./level-meter-probe.test.svelte";
</script>

<LevelMeter
	aria-label="Program"
	channels={[{ peakDb: -12 }, { peakDb: -24 }]}
	zones={[{ fromDb: Number.NEGATIVE_INFINITY, zone: "ok" }]}
>
	<Probe />
</LevelMeter>
