import Root from "./tempo-control.svelte";
import Input from "./tempo-control-input.svelte";
import Tap from "./tempo-control-tap.svelte";

export { tempoControlVariants, type TempoControlProps } from "./tempo-control.svelte";
export { type TempoControlInputProps } from "./tempo-control-input.svelte";
export { type TempoControlTapProps } from "./tempo-control-tap.svelte";

export {
	Root,
	Input,
	Tap,
	//
	Root as TempoControl,
	Input as TempoControlInput,
	Tap as TempoControlTap,
};
