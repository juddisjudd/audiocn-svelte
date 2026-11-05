<script lang="ts">
	import { useLcdDisplay } from "./index.js";

	const display = useLcdDisplay();
</script>

<span data-testid="probe">{display ? `${display.size} ${display.matrix}` : "null"}</span>
