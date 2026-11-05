<script lang="ts">
	import {
		LcdDisplay,
		type LcdDisplayAppearance,
		type LcdDisplayVariant,
	} from "#lib/components/ui/lcd-display/index.js";
	import { LcdMeter } from "#lib/components/ui/lcd-meter/index.js";
	import { type DemoSignalKind, useDemoSignal } from "#lib/hooks/use-demo-signal.svelte.js";

	const INKS: readonly {
		appearance?: LcdDisplayAppearance;
		kind: DemoSignalKind;
		label: string;
		seed: number;
		variant: LcdDisplayVariant;
	}[] = [
		{ kind: "music", label: "Drums", seed: 1, variant: "amber" },
		{ kind: "speech", label: "Vocal", seed: 2, variant: "green" },
		{ kind: "music", label: "Keys", seed: 5, variant: "cyan" },
		// A dark screen in both themes.
		{ appearance: "dark", kind: "music", label: "Bass", seed: 8, variant: "red" },
	];

	const meters = INKS.map((ink) => ({
		...ink,
		signal: useDemoSignal({ kind: ink.kind, seed: ink.seed }),
	}));
</script>

<div class="grid w-full max-w-xl gap-4 sm:grid-cols-2">
	{#each meters as ink (ink.variant)}
		<LcdDisplay appearance={ink.appearance ?? "auto"} size="sm" variant={ink.variant}>
			<LcdMeter aria-label="{ink.label} level" source={ink.signal.meter} />
		</LcdDisplay>
	{/each}
</div>
