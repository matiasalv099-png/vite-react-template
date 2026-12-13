import { useEffect, useState, type CSSProperties } from "react";
import { cutout } from "../lib/cutout";

type State = { src: string | null; url: string | null; status: "loading" | "ok" | "fallback" };

/** Frasco sin fondo. Solo empieza a procesar cuando `enabled` es true. */
export function useCutout(src: string | null | undefined, maxSide = 720, enabled = true, priority = false) {
	const [state, setState] = useState<State>({ src: null, url: null, status: "loading" });
	useEffect(() => {
		if (!src || !enabled) return;
		let alive = true;
		cutout(src, maxSide, priority).then((url) => {
			if (alive) setState({ src, url, status: url ? "ok" : "fallback" });
		});
		return () => {
			alive = false;
		};
	}, [src, maxSide, enabled, priority]);
	if (!src) return { url: null, status: "fallback" as const };
	if (state.src !== src) return { url: null, status: "loading" as const };
	return { url: state.url, status: state.status };
}

/** true cuando el elemento está cerca de la pantalla (una sola vez). */
function useNear(el: Element | null, skip: boolean) {
	const [near, setNear] = useState(false);
	useEffect(() => {
		if (skip || !el || near) return;
		const io = new IntersectionObserver(
			([e]) => {
				if (e.isIntersecting) {
					setNear(true);
					io.disconnect();
				}
			},
			{ rootMargin: "800px 400px" },
		);
		io.observe(el);
		return () => io.disconnect();
	}, [el, skip, near]);
	return skip || near;
}

type Props = {
	src: string | null | undefined;
	alt: string;
	className?: string;
	style?: CSSProperties;
	/**
	 * cutout: frasco sin fondo para secciones oscuras.
	 * multiply: foto tal cual, el blanco se funde con fondos claros.
	 */
	mode?: "cutout" | "multiply";
	maxSide?: number;
	/** procesar ya y con prioridad (por ejemplo, el héroe) */
	eager?: boolean;
};

export function Bottle({ src, alt, className = "", style, mode = "cutout", maxSide, eager = false }: Props) {
	const [el, setEl] = useState<Element | null>(null);
	const near = useNear(el, eager || mode !== "cutout");
	const cut = useCutout(mode === "cutout" ? src : null, maxSide, near, eager);
	if (!src) return <div className={`bottle bottle--empty ${className}`} style={style} aria-hidden />;
	if (mode === "multiply") {
		return (
			<img
				className={`bottle bottle--multiply ${className}`}
				style={style}
				src={src}
				alt={alt}
				loading={eager ? "eager" : "lazy"}
				decoding="async"
				draggable={false}
			/>
		);
	}
	if (cut.status === "fallback") {
		return (
			<span className={`bottle bottle--framed ${className}`} style={style}>
				<img src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} />
			</span>
		);
	}
	return (
		<img
			ref={setEl}
			className={`bottle bottle--cut ${cut.status === "ok" ? "is-ready" : ""} ${className}`}
			style={style}
			src={cut.url ?? undefined}
			alt={alt}
			draggable={false}
		/>
	);
}
