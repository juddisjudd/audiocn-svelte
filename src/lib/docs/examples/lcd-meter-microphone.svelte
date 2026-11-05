<script lang="ts">
	import MicrophoneIcon from "phosphor-svelte/lib/MicrophoneIcon";
	import MicrophoneSlashIcon from "phosphor-svelte/lib/MicrophoneSlashIcon";
	import { Button } from "#lib/components/ui/button/index.js";
	import { LcdDisplay, LcdDisplayStatus } from "#lib/components/ui/lcd-display/index.js";
	import {
		LcdMeter,
		LcdMeterBar,
		LcdMeterChannel,
		LcdMeterClip,
		LcdMeterHold,
		LcdMeterLabel,
		LcdMeterScale,
		LcdMeterTrack,
		LcdMeterValue,
	} from "#lib/components/ui/lcd-meter/index.js";
	import { useAudioAnalyser } from "#lib/hooks/use-audio-analyser.svelte.js";
	import { useMicrophone } from "#lib/hooks/use-microphone.svelte.js";

	const microphone = useMicrophone();
	const analyser = useAudioAnalyser(() => microphone.stream);
	const listening = $derived(microphone.status === "active");
</script>

<div class="flex w-full max-w-96 flex-col gap-4">
	<LcdDisplay>
		<LcdMeter aria-label="Microphone level" source={analyser.meter}>
			<LcdMeterChannel>
				<LcdMeterLabel>Mic</LcdMeterLabel>
				<LcdMeterTrack>
					<LcdMeterBar />
					<LcdMeterHold />
				</LcdMeterTrack>
				<LcdMeterValue />
			</LcdMeterChannel>
			<LcdMeterScale />
			<LcdMeterClip />
		</LcdMeter>
		<LcdDisplayStatus state={listening ? "idle" : "off"} />
	</LcdDisplay>
	<Button
		class="self-start"
		onclick={() => (listening ? microphone.stop() : microphone.start())}
		size="sm"
		variant="outline"
	>
		{#if listening}
			<MicrophoneSlashIcon data-icon="inline-start" />
			Stop microphone
		{:else}
			<MicrophoneIcon data-icon="inline-start" />
			Use my microphone
		{/if}
	</Button>
</div>
