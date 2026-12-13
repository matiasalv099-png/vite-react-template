import Lenis from "lenis";
import { useEffect, useState } from "react";

/** Scroll suave en toda la página (se desactiva con "reducir movimiento"). */
export function useSmoothScroll(enabled: boolean) {
	useEffect(() => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		const lenis = new Lenis({ autoRaf: true, anchors: { offset: -70 }, lerp: 0.1, wheelMultiplier: 0.95 });
		if (!enabled) lenis.stop();
		const w = window as unknown as { __lenis?: Lenis };
		w.__lenis = lenis;
		return () => {
			lenis.destroy();
			delete w.__lenis;
		};
	}, [enabled]);
}

export function useMediaQuery(query: string) {
	const [match, setMatch] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
	useEffect(() => {
		const m = window.matchMedia(query);
		const on = () => setMatch(m.matches);
		on();
		m.addEventListener("change", on);
		return () => m.removeEventListener("change", on);
	}, [query]);
	return match;
}
