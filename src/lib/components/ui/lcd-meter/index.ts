import Root from "./lcd-meter.svelte";
import Bar from "./lcd-meter-bar.svelte";
import Channel from "./lcd-meter-channel.svelte";
import Clip from "./lcd-meter-clip.svelte";
import Hold from "./lcd-meter-hold.svelte";
import Label from "./lcd-meter-label.svelte";
import Scale from "./lcd-meter-scale.svelte";
import Track from "./lcd-meter-track.svelte";
import Value from "./lcd-meter-value.svelte";

export { lcdMeterVariants, type LcdMeterProps } from "./lcd-meter.svelte";
export { type LcdMeterBarProps } from "./lcd-meter-bar.svelte";
export { type LcdMeterChannelProps } from "./lcd-meter-channel.svelte";
export { type LcdMeterClipProps } from "./lcd-meter-clip.svelte";
export { type LcdMeterScaleProps } from "./lcd-meter-scale.svelte";
export { type LcdMeterValueProps } from "./lcd-meter-value.svelte";

export {
	Root,
	Channel,
	Label,
	Track,
	Bar,
	Hold,
	Value,
	Scale,
	Clip,
	//
	Root as LcdMeter,
	Channel as LcdMeterChannel,
	Label as LcdMeterLabel,
	Track as LcdMeterTrack,
	Bar as LcdMeterBar,
	Hold as LcdMeterHold,
	Value as LcdMeterValue,
	Scale as LcdMeterScale,
	Clip as LcdMeterClip,
};
