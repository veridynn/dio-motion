<script lang="ts">
	import { onMount } from "svelte";
	import { type SpringState, springSettled, stepSpring } from "../lib/motion";

	const scrollKeys = [
		"ArrowUp",
		"ArrowDown",
		"PageUp",
		"PageDown",
		"Home",
		"End",
		" ",
	];
	// Trailing trackpad momentum from the click must not cancel the ride.
	const cancelGrace = 250;

	onMount(() => {
		const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
		const root = document.documentElement;
		const reveals = Array.from(
			document.querySelectorAll<HTMLElement>(".reveal"),
		);
		let frame = 0;
		let rideStart = 0;

		function settle(event: TransitionEvent) {
			const element = event.currentTarget as HTMLElement;
			if (event.target !== element) return;
			// A lingering stagger delay would hold back later hover transitions.
			element.classList.remove("is-in");
			element.style.transitionDelay = "";
			element.removeEventListener("transitionend", settle);
		}

		function show(element: HTMLElement, animate: boolean) {
			if (!element.classList.contains("is-pending")) return;
			if (animate) {
				const siblings = Array.from(
					element.parentElement?.children ?? [],
				).filter((sibling) => sibling.classList.contains("reveal"));
				element.style.transitionDelay = `${siblings.indexOf(element) * 120}ms`;
				element.classList.add("is-in");
				element.addEventListener("transitionend", settle);
			}
			element.classList.remove("is-pending");
		}

		function hide(element: HTMLElement) {
			element.removeEventListener("transitionend", settle);
			element.classList.remove("is-in");
			element.style.transitionDelay = "";
			element.classList.add("is-pending");
		}

		const riding = () => root.classList.contains("is-riding");
		const entering = new IntersectionObserver(
			(entries) => {
				if (riding()) return;
				for (const entry of entries) {
					if (entry.isIntersecting) show(entry.target as HTMLElement, true);
				}
			},
			{ rootMargin: "0px 0px -100px 0px" },
		);
		// Arms whatever lies below the window, on load and again once it has
		// left downwards. Content above the window stays as it is.
		const leaving = new IntersectionObserver((entries) => {
			if (riding()) return;
			for (const entry of entries) {
				if (!entry.isIntersecting && entry.boundingClientRect.top > 0) {
					hide(entry.target as HTMLElement);
				}
			}
		});
		if (!reducedMotion.matches) {
			for (const element of reveals) {
				leaving.observe(element);
				entering.observe(element);
			}
		}

		function endRide() {
			cancelAnimationFrame(frame);
			frame = 0;
			if (!riding()) return;
			root.classList.remove("is-riding");
			// Many reveals starting at once on arrival would make the text shift.
			for (const element of reveals) {
				if (element.getBoundingClientRect().top < window.innerHeight) {
					show(element, false);
				} else {
					hide(element);
				}
			}
			document.dispatchEvent(new Event("ride-end"));
		}

		function ride(top: number, target: HTMLElement | null) {
			cancelAnimationFrame(frame);
			let state: SpringState = { position: window.scrollY, velocity: 0 };
			let last = 0;
			rideStart = performance.now();
			root.classList.add("is-riding");
			const step = (now: number) => {
				state = stepSpring(state, top, last ? (now - last) / 1000 : 0);
				last = now;
				if (!springSettled(state, top)) {
					window.scrollTo({ top: state.position, behavior: "instant" });
					frame = requestAnimationFrame(step);
					return;
				}
				window.scrollTo({ top, behavior: "instant" });
				endRide();
				if (!target) return;
				// A native jump moves the next Tab stop to the target as well.
				if (target.tabIndex < 0 && !target.hasAttribute("tabindex")) {
					target.tabIndex = -1;
					target.addEventListener(
						"blur",
						() => target.removeAttribute("tabindex"),
						{ once: true },
					);
				}
				target.focus({ preventScroll: true });
			};
			frame = requestAnimationFrame(step);
		}

		function takeLink(event: MouseEvent) {
			if (
				event.defaultPrevented ||
				event.button !== 0 ||
				event.metaKey ||
				event.ctrlKey ||
				event.shiftKey ||
				event.altKey ||
				reducedMotion.matches
			) {
				return;
			}
			const link =
				event.target instanceof Element
					? event.target.closest<HTMLAnchorElement>("a[href]")
					: null;
			if (
				!link ||
				link.target ||
				link.hasAttribute("download") ||
				// The skip link must move focus at once.
				link.classList.contains("skip-link")
			) {
				return;
			}
			const url = new URL(link.href);
			if (
				url.origin !== location.origin ||
				url.pathname !== location.pathname ||
				url.search !== location.search
			) {
				return;
			}
			const target = url.hash
				? document.getElementById(decodeURIComponent(url.hash.slice(1)))
				: null;
			if (url.hash && !target) return;
			event.preventDefault();
			const top = target
				? target.getBoundingClientRect().top +
					window.scrollY -
					Number.parseFloat(getComputedStyle(target).scrollMarginTop)
				: 0;
			// Astro keeps its scroll bookkeeping in the entry's state.
			history.replaceState(history.state, "", url);
			ride(
				Math.max(0, Math.min(top, root.scrollHeight - window.innerHeight)),
				target,
			);
		}

		function cancelRide(event: Event) {
			if (!frame || performance.now() - rideStart < cancelGrace) return;
			if (event instanceof KeyboardEvent && !scrollKeys.includes(event.key)) {
				return;
			}
			endRide();
		}

		document.addEventListener("click", takeLink, true);
		const cancelEvents = ["wheel", "touchstart", "keydown"] as const;
		for (const type of cancelEvents) {
			window.addEventListener(type, cancelRide, { passive: true });
		}
		return () => {
			endRide();
			entering.disconnect();
			leaving.disconnect();
			document.removeEventListener("click", takeLink, true);
			for (const type of cancelEvents) {
				window.removeEventListener(type, cancelRide);
			}
		};
	});
</script>
