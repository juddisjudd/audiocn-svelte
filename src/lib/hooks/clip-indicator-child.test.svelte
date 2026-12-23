<script lang="ts">
	import { ClipIndicator } from "#lib/components/ui/clip-indicator/index.js";
	import type { FrameSource, MeterFrame } from "#lib/audio/types.js";

	let { source }: { source: FrameSource<MeterFrame> } = $props();
</script>

<ClipIndicator {source}>
	{#snippet child({ props })}
		<span {...props}>Clip</span>
	{/snippet}
</ClipIndicator>
