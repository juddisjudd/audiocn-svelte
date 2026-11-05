<script lang="ts">
	import { LcdDisplay } from "./index.js";
	import Probe from "./lcd-display-probe.test.svelte";
</script>

<Probe />
<LcdDisplay matrix={false} size="lg">
	<Probe />
</LcdDisplay>
