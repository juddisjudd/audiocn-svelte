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

	const MODELS = [
		{ label: "Opus 5.5", value: "opus" },
		{ label: "Sonnet 5.5", value: "sonnet" },
		{ label: "Haiku 5.5", value: "haiku" },
	];

	const EFFORTS = [
		{ label: "Low", value: "low" },
		{ label: "Med", value: "med" },
		{ label: "High", value: "high" },
		{ label: "Ultra", value: "ultra" },
	];

	let model = $state("opus");
	let effort = $state("high");
</script>

<LcdDisplay class="w-full max-w-80">
	<LcdDisplayRow>
		<LcdDisplayLabel>Model</LcdDisplayLabel>
		<LcdDisplaySelect type="single" items={MODELS} bind:value={model}>
			<LcdDisplaySelectTrigger />
			<LcdDisplaySelectContent>
				{#each MODELS as item (item.value)}
					<LcdDisplaySelectItem value={item.value} label={item.label} />
				{/each}
			</LcdDisplaySelectContent>
		</LcdDisplaySelect>
	</LcdDisplayRow>
	<LcdDisplaySeparator />
	<LcdDisplayRow>
		<LcdDisplayLabel>Effort</LcdDisplayLabel>
		<LcdDisplaySelect type="single" items={EFFORTS} bind:value={effort}>
			<LcdDisplaySelectTrigger />
			<LcdDisplaySelectContent>
				{#each EFFORTS as item (item.value)}
					<LcdDisplaySelectItem value={item.value} label={item.label} />
				{/each}
			</LcdDisplaySelectContent>
		</LcdDisplaySelect>
	</LcdDisplayRow>
	<LcdDisplayStatus />
</LcdDisplay>
