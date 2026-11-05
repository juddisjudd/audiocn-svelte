<script lang="ts">
	import {
		TempoControl,
		TempoControlInput,
		TempoControlTap,
	} from "#lib/components/ui/tempo-control/index.js";

	let bpm = $state(96);
</script>

<div class="flex flex-col items-center gap-3">
	<TempoControl bind:value={bpm}>
		<TempoControlInput />
		<TempoControlTap>Tap tempo</TempoControlTap>
	</TempoControl>
	<span class="text-sm text-muted-foreground tabular-nums">
		Beat duration: {Math.round(60_000 / bpm)} ms
	</span>
</div>
