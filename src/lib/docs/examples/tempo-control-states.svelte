<script lang="ts">
	import { TempoControl } from "#lib/components/ui/tempo-control/index.js";
</script>

<div class="flex w-full max-w-xs flex-col gap-4">
	<div class="flex items-center justify-between gap-4">
		<span class="text-sm text-muted-foreground">Small</span>
		<TempoControl aria-label="Small tempo" size="sm" value={80} />
	</div>
	<div class="flex items-center justify-between gap-4">
		<span class="text-sm text-muted-foreground">Large</span>
		<TempoControl aria-label="Large tempo" size="lg" value={128} />
	</div>
	<div class="flex items-center justify-between gap-4">
		<span class="text-sm text-muted-foreground">Disabled</span>
		<TempoControl aria-label="Disabled tempo" disabled value={100} />
	</div>
	<div class="flex items-center justify-between gap-4">
		<span class="text-sm text-muted-foreground">Read-only</span>
		<TempoControl aria-label="Read-only tempo" readOnly value={140} />
	</div>
</div>
