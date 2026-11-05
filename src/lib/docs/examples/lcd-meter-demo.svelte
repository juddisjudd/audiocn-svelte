<script lang="ts">
	import {
		LcdDisplay,
		LcdDisplayLabel,
		LcdDisplayRow,
		LcdDisplaySelect,
		LcdDisplaySelectContent,
		LcdDisplaySelectItem,
		LcdDisplaySelectTrigger,
		LcdDisplaySeparator,
		LcdDisplayStatus,
	} from "#lib/components/ui/lcd-display/index.js";
	import { LcdMeter } from "#lib/components/ui/lcd-meter/index.js";
	import { useDemoSignal } from "#lib/hooks/use-demo-signal.svelte.js";

	const INPUTS = [
		{ kind: "music", label: "Line In", value: "line" },
		{ kind: "speech", label: "USB Mic", value: "usb" },
		{ kind: "tone", label: "Test Tone", value: "tone" },
	] as const;

	let input = $state<string>("line");
	const kind = $derived(INPUTS.find((item) => item.value === input)?.kind ?? INPUTS[0].kind);
	const signal = useDemoSignal(() => ({ channels: 2, kind, seed: 3 }));
</script>

<LcdDisplay class="w-full max-w-96">
	<LcdDisplayRow>
		<LcdDisplayLabel>Input</LcdDisplayLabel>
		<LcdDisplaySelect type="single" items={[...INPUTS]} bind:value={input}>
			<LcdDisplaySelectTrigger />
			<LcdDisplaySelectContent>
				{#each INPUTS as item (item.value)}
					<LcdDisplaySelectItem value={item.value} label={item.label} />
				{/each}
			</LcdDisplaySelectContent>
		</LcdDisplaySelect>
	</LcdDisplayRow>
	<LcdDisplaySeparator />
	<LcdMeter aria-label="Input level" source={signal.meter} />
	<LcdDisplayStatus />
</LcdDisplay>
