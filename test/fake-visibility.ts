import { flushSync } from "svelte";
import { vi } from "vitest";

/** Stubs IntersectionObserver and returns a function that reports visibility to every observer. */
export const stubVisibility = () => {
	const observers = new Set<IntersectionObserverCallback>();
	class ObserverStub {
		private readonly notify: IntersectionObserverCallback;
		constructor(notify: IntersectionObserverCallback) {
			this.notify = notify;
		}
		observe() {
			observers.add(this.notify);
		}
		disconnect() {
			observers.delete(this.notify);
		}
	}
	vi.stubGlobal("IntersectionObserver", ObserverStub);
	return (visible: boolean) => {
		for (const notify of observers) {
			notify(
				[{ isIntersecting: visible } as IntersectionObserverEntry],
				{} as IntersectionObserver
			);
		}
		flushSync();
	};
};
