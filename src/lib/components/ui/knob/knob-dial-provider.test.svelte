<script lang="ts">
	import { DialProvider, KnobCap, KnobPointer } from "./index.js";

	type Part = "cap" | "mini" | "pointer";

	let {
		angle = 0,
		onCapRadiusChange,
		parts,
		bare = false,
		hug = false,
	}: {
		angle?: number;
		onCapRadiusChange?: (radius: number | null) => void;
		parts: Part[];
		bare?: boolean;
		hug?: boolean;
	} = $props();

	let radius = $state<number | null>(null);

	const keepRadius = (next: number | null) => {
		radius = next;
	};
</script>

{#snippet dialParts()}
	{#each parts as part (part)}
		{#if part === "pointer"}
			<KnobPointer />
		{:else}
			<KnobCap variant={part === "mini" ? "mini" : "default"} />
		{/if}
	{/each}
{/snippet}

<svg data-cap-radius={radius ?? undefined}>
	{#if bare}
		{@render dialParts()}
	{:else}
		<DialProvider {angle} onCapRadiusChange={hug ? keepRadius : onCapRadiusChange}>
			{@render dialParts()}
		</DialProvider>
	{/if}
</svg>
