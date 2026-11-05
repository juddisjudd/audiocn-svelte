<script lang="ts" module>
	import { tv } from "tailwind-variants";
	import type { HTMLAttributes } from "svelte/elements";
	import { cn, type WithElementRef } from "#lib/utils.js";
	import type {
		LcdDisplayAppearance,
		LcdDisplaySize,
		LcdDisplayVariant,
	} from "./lcd-display-utils.js";

	/** A backlit screen: pale glass tinted by the ink, with dark pixels and no glow, like a calculator or a pager. */
	const LIGHT_SCREEN =
		"[--lcd-display-bezel-edge:oklch(0.85_0.004_250)] [--lcd-display-bezel-ring:rgb(0_0_0/0.14)] [--lcd-display-bezel-shadow:inset_0_1px_0_rgb(255_255_255/0.8),0_1px_3px_rgb(0_0_0/0.18)] [--lcd-display-bezel:oklch(0.95_0.003_250)] [--lcd-display-glass:oklch(from_var(--lcd-display-ink)_0.93_calc(c*0.35)_h)] [--lcd-display-glow:color-mix(in_oklab,var(--lcd-display-lit)_22%,transparent)] [--lcd-display-lit:color-mix(in_oklab,var(--lcd-display-ink),black_62%)] [--lcd-display-recess:inset_0_1px_4px_rgb(0_0_0/0.28),inset_0_0_0_1px_rgb(0_0_0/0.2)] [--lcd-display-scanline:rgb(0_0_0/0.04)] [--lcd-display-sheen:rgb(255_255_255/0.35)]";

	/** An unlit dark glass where the ink itself glows. */
	const DARK_SCREEN =
		"[--lcd-display-bezel-edge:oklch(0.24_0.004_250)] [--lcd-display-bezel-ring:rgb(0_0_0/0.7)] [--lcd-display-bezel-shadow:inset_0_1px_0_rgb(255_255_255/0.06),0_2px_6px_rgb(0_0_0/0.5)] [--lcd-display-bezel:oklch(0.33_0.004_250)] [--lcd-display-glass:oklch(0.15_0.004_200)] [--lcd-display-glow:color-mix(in_oklab,var(--lcd-display-lit)_60%,transparent)] [--lcd-display-lit:var(--lcd-display-ink)] [--lcd-display-recess:inset_0_2px_10px_rgb(0_0_0/0.9),inset_0_0_0_1px_rgb(0_0_0/0.8)] [--lcd-display-scanline:rgb(0_0_0/0.22)] [--lcd-display-sheen:rgb(255_255_255/0.05)]";

	/** The dark screen under the site's `.dark` class, written out for Tailwind. */
	const DARK_SCREEN_IN_DARK_THEME =
		"dark:[--lcd-display-bezel-edge:oklch(0.24_0.004_250)] dark:[--lcd-display-bezel-ring:rgb(0_0_0/0.7)] dark:[--lcd-display-bezel-shadow:inset_0_1px_0_rgb(255_255_255/0.06),0_2px_6px_rgb(0_0_0/0.5)] dark:[--lcd-display-bezel:oklch(0.33_0.004_250)] dark:[--lcd-display-glass:oklch(0.15_0.004_200)] dark:[--lcd-display-glow:color-mix(in_oklab,var(--lcd-display-lit)_60%,transparent)] dark:[--lcd-display-lit:var(--lcd-display-ink)] dark:[--lcd-display-recess:inset_0_2px_10px_rgb(0_0_0/0.9),inset_0_0_0_1px_rgb(0_0_0/0.8)] dark:[--lcd-display-scanline:rgb(0_0_0/0.22)] dark:[--lcd-display-sheen:rgb(255_255_255/0.05)]";

	/** The hardware colours, the ink and the dot grid; a custom colour needs only `--lcd-display-ink`, in both appearances. */
	export const lcdDisplayVariants = tv({
		base: "[--lcd-display-font:var(--font-mono)] [--lcd-display-ink-dim:color-mix(in_oklab,var(--lcd-display-lit)_40%,transparent)] [--lcd-display-ink-unlit:color-mix(in_oklab,var(--lcd-display-lit)_7%,transparent)] [--lcd-display-pitch:2px]",
		variants: {
			appearance: {
				auto: `${LIGHT_SCREEN} ${DARK_SCREEN_IN_DARK_THEME}`,
				dark: DARK_SCREEN,
				light: LIGHT_SCREEN,
			},
			size: {
				default: "text-lg",
				lg: "text-2xl",
				sm: "text-sm",
			},
			variant: {
				amber: "[--lcd-display-ink:oklch(0.76_0.13_52)]",
				cyan: "[--lcd-display-ink:oklch(0.84_0.12_205)]",
				green: "[--lcd-display-ink:oklch(0.85_0.19_142)]",
				primary: "[--lcd-display-ink:var(--primary)]",
				red: "[--lcd-display-ink:oklch(0.68_0.2_27)]",
			},
		},
		defaultVariants: {
			appearance: "auto",
			size: "default",
			variant: "primary",
		},
	});

	export type LcdDisplayProps = WithElementRef<HTMLAttributes<HTMLDivElement>, HTMLDivElement> & {
		/** The ink colour. `primary` follows the theme's `--primary`; the others are fixed hardware inks. Default `primary`. */
		variant?: LcdDisplayVariant;
		/** `light` is a backlit screen with dark pixels, `dark` an unlit screen with glowing ink, `auto` follows the theme. Default `auto`. */
		appearance?: LcdDisplayAppearance;
		/** The text size; rows, separator and status follow it. Default `default`. */
		size?: LcdDisplaySize;
		/** Break the text into dots on a `--lcd-display-pitch` grid. Default true. */
		matrix?: boolean;
		/** Faint horizontal scanlines over the glass. Default true. */
		scanlines?: boolean;
	};
</script>

<script lang="ts">
	import LcdDisplayScreen from "./lcd-display-screen.svelte";
	import { setLcdDisplayContext } from "./lcd-display-utils.js";

	let {
		ref = $bindable(null),
		variant = "primary",
		appearance = "auto",
		size = "default",
		matrix = true,
		scanlines = true,
		class: className,
		children,
		...restProps
	}: LcdDisplayProps = $props();

	setLcdDisplayContext({
		get appearance() {
			return appearance;
		},
		get matrix() {
			return matrix;
		},
		get root() {
			return ref;
		},
		get scanlines() {
			return scanlines;
		},
		get size() {
			return size;
		},
		get variant() {
			return variant;
		},
	});
</script>

<div
	bind:this={ref}
	role="group"
	data-appearance={appearance}
	data-matrix={matrix ? "" : undefined}
	data-size={size}
	data-slot="lcd-display"
	data-variant={variant}
	class={cn(
		lcdDisplayVariants({ appearance, size, variant }),
		"rounded-lg bg-linear-to-b from-(--lcd-display-bezel) to-(--lcd-display-bezel-edge) p-1.5 font-(family-name:--lcd-display-font) leading-none tracking-[0.12em] uppercase shadow-(--lcd-display-bezel-shadow) ring-1 ring-(--lcd-display-bezel-ring)",
		className
	)}
	{...restProps}
>
	<LcdDisplayScreen contentClass="flex flex-col px-4 py-2" {matrix} {scanlines}>
		{@render children?.()}
	</LcdDisplayScreen>
</div>
