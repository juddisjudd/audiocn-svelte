<script lang="ts" module>
	import { tv } from "tailwind-variants";
	import type { LevelMeterProps } from "#lib/components/ui/level-meter/index.js";

	/** Segments in dots of the display's pitch; each thickness centres the track on a text line with whole dots above and below. */
	export const lcdMeterVariants = tv({
		base: "[--lcd-meter-gap:var(--lcd-display-pitch)] [--lcd-meter-nudge-x:0px] [--lcd-meter-nudge-y:0px] [--lcd-meter-segment:calc(var(--lcd-display-pitch)*3)] [--lcd-meter-unlit:color-mix(in_oklab,var(--lcd-display-lit)_14%,transparent)]",
		variants: {
			size: {
				default: "[--lcd-meter-thickness:calc(var(--lcd-display-pitch)*7)]",
				lg: "[--lcd-meter-thickness:calc(var(--lcd-display-pitch)*10)]",
				sm: "[--lcd-meter-thickness:calc(var(--lcd-display-pitch)*5)]",
			},
		},
		defaultVariants: {
			size: "default",
		},
	});

	export type LcdMeterProps = Omit<
		LevelMeterProps,
		"orientation" | "segments" | "size" | "variant"
	>;
</script>

<script lang="ts">
	import type { MeterFrame } from "#lib/audio/types.js";
	import { useLcdDisplay } from "#lib/components/ui/lcd-display/index.js";
	import { LevelMeter } from "#lib/components/ui/level-meter/index.js";
	import { cn } from "#lib/utils.js";
	import LcdMeterRows from "./lcd-meter-rows.svelte";
	import { pitchOf, toNextDot } from "./lcd-meter-utils.js";

	let {
		ref = $bindable(null),
		taper = "audio",
		class: className,
		style,
		children,
		...restProps
	}: LcdMeterProps = $props();

	const found = useLcdDisplay();
	if (!found) {
		throw new Error("LcdMeter must be used inside LcdDisplay.");
	}
	const display = found;

	let meter: ReturnType<typeof LevelMeter> | undefined;
	let nudgeX = $state(0);
	let nudgeY = $state(0);
	const nudgeStyle = $derived(
		`${nudgeX ? `--lcd-meter-nudge-x: ${nudgeX}px; ` : ""}${nudgeY ? `--lcd-meter-nudge-y: ${nudgeY}px; ` : ""}${style ?? ""}`
	);

	export function paint(frame: MeterFrame) {
		meter?.paint(frame);
	}

	export function reset() {
		meter?.reset();
	}

	// The screen's dot mask starts at its content box, so labels or rows above of any size can leave the tracks part of a dot off it.
	$effect(() => {
		const root = ref;
		const content = root?.closest<HTMLElement>("[data-slot=lcd-display-content]");
		if (!(root && content)) {
			return;
		}
		const applied = (name: string) => Number.parseFloat(root.style.getPropertyValue(name)) || 0;
		const align = () => {
			const track = root.querySelector<HTMLElement>("[data-slot=lcd-meter-track]");
			const pitch = pitchOf(content);
			let x = 0;
			let y = 0;
			if (track && pitch > 0) {
				const origin = content.getBoundingClientRect();
				const rect = track.getBoundingClientRect();
				x = toNextDot(rect.left - applied("--lcd-meter-nudge-x") - origin.left, pitch);
				y = toNextDot(rect.top - applied("--lcd-meter-nudge-y") - origin.top, pitch);
			}
			nudgeX = x;
			nudgeY = y;
		};
		align();
		if (typeof ResizeObserver === "undefined") {
			return;
		}
		const resize = new ResizeObserver(align);
		const observe = () => {
			resize.observe(content);
			for (const label of root.querySelectorAll("[data-slot=lcd-meter-label]")) {
				resize.observe(label);
			}
		};
		observe();
		// A new row or label changes the layout without a resize.
		const rows = new MutationObserver(() => {
			observe();
			align();
		});
		rows.observe(root, { childList: true, subtree: true });
		return () => {
			resize.disconnect();
			rows.disconnect();
		};
	});
</script>

<!-- A level meter on an LcdDisplay's screen; the audio taper gives the loud end most of the track, like a recorder. -->
<LevelMeter
	bind:this={meter}
	bind:ref
	data-slot="lcd-meter"
	class={cn(
		lcdMeterVariants({ size: display.size }),
		"grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-[calc(var(--lcd-display-pitch)*4)] gap-y-[calc(var(--lcd-display-pitch)*2)] pt-[calc(0.75rem_+_var(--lcd-meter-nudge-y))] pb-3 has-[[data-slot=db-scale]]:pb-3",
		className
	)}
	orientation="horizontal"
	size={display.size}
	style={nudgeStyle || undefined}
	{taper}
	{...restProps}
>
	{#if children}
		{@render children()}
	{:else}
		<LcdMeterRows />
	{/if}
</LevelMeter>
