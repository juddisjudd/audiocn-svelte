<script lang="ts">
	import {
		LcdDisplay,
		LcdDisplayLabel,
		LcdDisplayRow,
		LcdDisplaySeparator,
		LcdDisplayStatus,
		LcdDisplayValue,
	} from "./index.js";
</script>

<LcdDisplay class="text-2xl">
	<LcdDisplayRow class="py-1">
		<LcdDisplayLabel class="opacity-80">Tempo</LcdDisplayLabel>
		<LcdDisplayValue class="text-white">128</LcdDisplayValue>
	</LcdDisplayRow>
	<LcdDisplaySeparator />
	<LcdDisplayStatus />
</LcdDisplay>
