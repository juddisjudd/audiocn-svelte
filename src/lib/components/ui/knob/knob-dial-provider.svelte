<script lang="ts" module>
	import type { Snippet } from "svelte";

	export interface DialProviderProps {
		/** The turn shown by the cap and pointer: degrees clockwise from 12 o'clock. */
		angle: number;
		/** The cap inside reports its outer radius, or null when it goes away; a dial that hugs its cap sizes its drag area from it. */
		onCapRadiusChange?: (radius: number | null) => void;
		children?: Snippet;
	}
</script>

<script lang="ts">
	import { setDial } from "./knob-context.svelte.js";

	let { angle, onCapRadiusChange, children }: DialProviderProps = $props();

	setDial({
		get angle() {
			return angle;
		},
		get onCapRadiusChange() {
			return onCapRadiusChange;
		},
	});
</script>

{@render children?.()}
