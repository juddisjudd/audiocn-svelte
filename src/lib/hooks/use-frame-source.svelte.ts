import { untrack } from "svelte";
import { extract, type MaybeGetter } from "runed";

import type { FrameSource } from "#lib/audio/types.js";

export interface UseFrameSourceOptions {
	/** Pause the subscription without unmounting. Default true. */
	enabled?: boolean;
	/** The element showing the frames. The subscription pauses while it is offscreen or not displayed. */
	target?: Element | null;
	/** Follow `target`'s visibility. Default true. Set false for work that must see every frame, such as counting clips. */
	pauseWhenHidden?: boolean;
	/** Called with true when the subscription starts and false when it pauses or ends. */
	onActiveChange?: (active: boolean) => void;
}

/** The last frame of a source that remembers it, like `createFrameEmitter`'s. */
const latestOf = <T>(source: FrameSource<T>): T | undefined =>
	"latest" in source ? (source as { latest?: T }).latest : undefined;

/**
 * Subscribes `onFrame` to a frame source for the life of the calling component.
 * Call it during component setup. `onFrame` always sees current props, so it
 * never causes a resubscribe. With a `target`, the subscription pauses while
 * that element is offscreen, and a frame missed meanwhile arrives on return.
 */
export const useFrameSource = <T>(
	source: MaybeGetter<FrameSource<T> | null | undefined>,
	onFrame: (frame: T) => void,
	options: MaybeGetter<UseFrameSourceOptions> = {}
): void => {
	const current = $derived(extract(source));
	const enabled = $derived(extract(options).enabled ?? true);
	const target = $derived(
		(extract(options).pauseWhenHidden ?? true) ? extract(options).target : null
	);

	const notifyActive = (active: boolean) => {
		untrack(() => extract(options).onActiveChange?.(active));
	};

	$effect(() => {
		if (!(current && enabled)) {
			return;
		}
		const frames = current;
		let unsubscribe: (() => void) | null = null;
		let paused = false;
		// A frame the source already held at mount counts as seen.
		let delivered = untrack(() => latestOf(frames));

		const deliver = (frame: T) => {
			delivered = frame;
			untrack(() => onFrame(frame));
		};
		const attach = () => {
			if (unsubscribe) {
				return;
			}
			unsubscribe = frames.subscribe(deliver);
			notifyActive(true);
			const missed = paused ? latestOf(frames) : undefined;
			paused = false;
			if (missed !== undefined && missed !== delivered) {
				deliver(missed);
			}
		};
		const detach = () => {
			if (unsubscribe) {
				unsubscribe();
				unsubscribe = null;
				notifyActive(false);
			}
		};

		// Start as if visible, so frames before the observer's first report still arrive.
		attach();
		if (!target || typeof IntersectionObserver === "undefined") {
			return detach;
		}
		const observer = new IntersectionObserver((entries) => {
			if (entries.at(-1)?.isIntersecting) {
				attach();
			} else if (unsubscribe) {
				detach();
				paused = true;
			}
		});
		observer.observe(target);
		return () => {
			observer.disconnect();
			detach();
		};
	});
};
