<script lang="ts">
	import { untrack } from "svelte";
	import { setAudioContext } from "#lib/hooks/use-audio-context.svelte.js";
	import { Knob, KnobDial, KnobLabel, type KnobProps } from "./index.js";

	let {
		audioContext,
		knobs,
	}: {
		audioContext?: AudioContext;
		knobs: (KnobProps & { label: string })[];
	} = $props();

	const provided = untrack(() => audioContext);
	if (provided) {
		setAudioContext(provided);
	}
</script>

{#each knobs as { label, ...knobProps } (label)}
	<Knob {...knobProps}>
		<KnobDial />
		<KnobLabel>{label}</KnobLabel>
	</Knob>
{/each}
