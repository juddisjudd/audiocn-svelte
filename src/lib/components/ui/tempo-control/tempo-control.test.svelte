<script lang="ts">
	import { type AudioConfig, setAudioConfig } from "#lib/hooks/use-audio-config.svelte.js";
	import {
		TempoControl,
		TempoControlInput,
		type TempoControlInputProps,
		type TempoControlProps,
		TempoControlTap,
		type TempoControlTapProps,
	} from "./index.js";

	let {
		config = {},
		parentValue,
		parts = false,
		withTap = true,
		label,
		inputProps = {},
		tapProps = {},
		tapText,
		onInputRef,
		...rootProps
	}: TempoControlProps & {
		config?: AudioConfig;
		/** Makes the control controlled by a parent that never takes a new value. */
		parentValue?: number;
		/** Renders the parts as children instead of the defaults. */
		parts?: boolean;
		withTap?: boolean;
		/** A visible label for the input, by its id. */
		label?: { for: string; text: string };
		inputProps?: TempoControlInputProps;
		tapProps?: TempoControlTapProps;
		tapText?: string;
		onInputRef?: (node: HTMLInputElement | null) => void;
	} = $props();

	setAudioConfig(() => config);
</script>

{#snippet content()}
	<TempoControlInput bind:ref={() => null, (node) => onInputRef?.(node)} {...inputProps} />
	{#if withTap}
		<TempoControlTap {...tapProps}>
			{#if tapText}
				{tapText}
			{:else}
				Tap
			{/if}
		</TempoControlTap>
	{/if}
{/snippet}

{#if label}
	<label for={label.for}>{label.text}</label>
{/if}
{#if parentValue === undefined}
	<TempoControl {...rootProps} children={parts ? content : undefined} />
{:else}
	<TempoControl
		bind:value={() => parentValue ?? 0, () => {}}
		{...rootProps}
		children={parts ? content : undefined}
	/>
{/if}
