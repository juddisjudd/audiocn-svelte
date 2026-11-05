<script lang="ts">
	import { LcdDisplayValue } from "./index.js";

	let { text, live = false }: { text: string; live?: boolean } = $props();

	let ref = $state<HTMLSpanElement | null>(null);

	export function getRef() {
		return ref;
	}
</script>

<LcdDisplayValue bind:ref {live}>{text}</LcdDisplayValue>
