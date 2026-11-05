<script lang="ts">
	import {
		LcdDisplay,
		LcdDisplayLabel,
		LcdDisplayRow,
		LcdDisplaySelect,
		LcdDisplaySelectContent,
		LcdDisplaySelectItem,
		LcdDisplaySelectTrigger,
	} from "./index.js";

	const EFFORTS = [
		{ label: "Low", value: "low" },
		{ label: "High", value: "high" },
	];

	let {
		onValueChange,
		labelId,
		style,
		display = true,
		content = true,
	}: {
		onValueChange?: (value: string) => void;
		labelId?: string;
		style?: string;
		display?: boolean;
		content?: boolean;
	} = $props();
</script>

{#snippet select()}
	<LcdDisplaySelect type="single" value="high" items={EFFORTS} {onValueChange}>
		<LcdDisplaySelectTrigger aria-label={display ? undefined : "Effort"} />
		{#if content}
			<LcdDisplaySelectContent>
				{#each EFFORTS as item (item.value)}
					<LcdDisplaySelectItem value={item.value} label={item.label} />
				{/each}
			</LcdDisplaySelectContent>
		{/if}
	</LcdDisplaySelect>
{/snippet}

{#if display}
	<LcdDisplay {style}>
		<LcdDisplayRow>
			<LcdDisplayLabel id={labelId}>Effort</LcdDisplayLabel>
			{@render select()}
		</LcdDisplayRow>
	</LcdDisplay>
{:else}
	{@render select()}
{/if}
