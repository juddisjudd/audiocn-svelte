<script lang="ts">
	import { SoundPad, SoundPadLabel } from "#lib/components/ui/sound-pad/index.js";
	import { TempoControl, TempoControlTap } from "#lib/components/ui/tempo-control/index.js";

	let bpm = $state(128);
</script>

<TempoControl class="w-36 flex-col" bind:value={bpm}>
	<output aria-label="Tempo" aria-live="off" class="font-mono text-lg tabular-nums">
		{bpm} BPM
	</output>
	<TempoControlTap>
		{#snippet child({ props })}
			<SoundPad {...props} class="w-full">
				<SoundPadLabel>Tap tempo</SoundPadLabel>
			</SoundPad>
		{/snippet}
	</TempoControlTap>
</TempoControl>
