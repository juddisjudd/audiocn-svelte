import Root from "./lcd-display.svelte";
import Label from "./lcd-display-label.svelte";
import Row from "./lcd-display-row.svelte";
import SelectContent from "./lcd-display-select-content.svelte";
import SelectItem from "./lcd-display-select-item.svelte";
import SelectTrigger from "./lcd-display-select-trigger.svelte";
import Select from "./lcd-display-select.svelte";
import Separator from "./lcd-display-separator.svelte";
import Status from "./lcd-display-status.svelte";
import Value from "./lcd-display-value.svelte";

export { lcdDisplayVariants, type LcdDisplayProps } from "./lcd-display.svelte";
export { type LcdDisplaySelectProps } from "./lcd-display-select.svelte";
export { type LcdDisplaySelectContentProps } from "./lcd-display-select-content.svelte";
export { type LcdDisplaySelectItemProps } from "./lcd-display-select-item.svelte";
export { type LcdDisplaySelectTriggerProps } from "./lcd-display-select-trigger.svelte";
export { type LcdDisplayStatusProps } from "./lcd-display-status.svelte";
export { type LcdDisplayValueProps } from "./lcd-display-value.svelte";
export {
	useLcdDisplay,
	type LcdDisplayAppearance,
	type LcdDisplayContextValue,
	type LcdDisplaySize,
	type LcdDisplayVariant,
} from "./lcd-display-utils.js";

export {
	Root,
	Row,
	Label,
	Value,
	Separator,
	Status,
	Select,
	SelectTrigger,
	SelectContent,
	SelectItem,
	//
	Root as LcdDisplay,
	Row as LcdDisplayRow,
	Label as LcdDisplayLabel,
	Value as LcdDisplayValue,
	Separator as LcdDisplaySeparator,
	Status as LcdDisplayStatus,
	Select as LcdDisplaySelect,
	SelectTrigger as LcdDisplaySelectTrigger,
	SelectContent as LcdDisplaySelectContent,
	SelectItem as LcdDisplaySelectItem,
};
