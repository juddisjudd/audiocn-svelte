<script lang="ts" module>
	import { Select as SelectPrimitive } from "bits-ui";

	export type LcdDisplaySelectProps = SelectPrimitive.RootProps;
</script>

<script lang="ts">
	let {
		open = $bindable(false),
		value = $bindable(),
		...restProps
	}: LcdDisplaySelectProps = $props();
</script>

<!-- A row value the user can change, built on bits-ui's Select. -->
<SelectPrimitive.Root bind:open bind:value={value as never} {...restProps} />
