import {
	animate,
	motion,
	useInView,
	useMotionValue,
	useReducedMotion,
	useSpring,
	type HTMLMotionProps,
} from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

export const ease = [0.22, 1, 0.36, 1] as const;

/** Título que entra palabra por palabra (o letra por letra) desde abajo. */
export function SplitText({
	text,
	as: Tag = "span",
	className = "",
	by = "word",
	delay = 0,
	stagger = 0.06,
	once = true,
	play,
}: {
	text: string;
	as?: "span" | "h1" | "h2" | "h3" | "p";
	className?: string;
	by?: "word" | "char";
	delay?: number;
	stagger?: number;
	once?: boolean;
	/** si se pasa, controla la animación en vez del scroll */
	play?: boolean;
}) {
	const ref = useRef<HTMLElement>(null);
	const inView = useInView(ref, { once, margin: "0px 0px -12% 0px" });
	const show = play ?? inView;
	const lines = text.split("\n");
	let idx = 0;
	return (
		<Tag ref={ref as never} className={`split ${className}`} aria-label={text.replace(/\n/g, " ")}>
			{lines.map((line, li) => (
				<span className="split__line" key={li} aria-hidden>
					{line.split(" ").map((word, wi) => {
						const pieces = by === "char" ? Array.from(word) : [word];
						return (
							<span className="split__word" key={wi}>
								{pieces.map((piece, pi) => {
									const i = idx++;
									return (
										<span className="split__mask" key={pi}>
											<motion.span
												className="split__piece"
												initial={{ y: "110%", rotate: 4 }}
												animate={show ? { y: "0%", rotate: 0 } : { y: "110%", rotate: 4 }}
												transition={{ duration: 0.9, ease, delay: delay + i * stagger }}
											>
												{piece}
											</motion.span>
										</span>
									);
								})}
								{wi < line.split(" ").length - 1 ? " " : null}
							</span>
						);
					})}
				</span>
			))}
		</Tag>
	);
}

/** Aparece suave al entrar en pantalla. */
export function Reveal({
	children,
	delay = 0,
	y = 40,
	className,
	...rest
}: { children: ReactNode; delay?: number; y?: number; className?: string } & HTMLMotionProps<"div">) {
	return (
		<motion.div
			className={className}
			initial={{ opacity: 0, y, filter: "blur(8px)" }}
			whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
			viewport={{ once: true, margin: "0px 0px -10% 0px" }}
			transition={{ duration: 1, ease, delay }}
			{...rest}
		>
			{children}
		</motion.div>
	);
}

/** Botón/enlace que se "pega" al cursor. */
export function Magnetic({ children, strength = 0.35, className = "" }: { children: ReactNode; strength?: number; className?: string }) {
	const ref = useRef<HTMLSpanElement>(null);
	const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16, mass: 0.4 });
	const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16, mass: 0.4 });
	const reduce = useReducedMotion();
	return (
		<motion.span
			ref={ref}
			className={`magnetic ${className}`}
			style={{ x, y }}
			onPointerMove={(e) => {
				if (reduce || e.pointerType !== "mouse") return;
				const r = ref.current!.getBoundingClientRect();
				x.set((e.clientX - (r.left + r.width / 2)) * strength);
				y.set((e.clientY - (r.top + r.height / 2)) * strength);
			}}
			onPointerLeave={() => {
				x.set(0);
				y.set(0);
			}}
		>
			{children}
		</motion.span>
	);
}

/** Número que cuenta hasta su valor cuando aparece. */
export function Counter({ to, suffix = "", duration = 1.6, className }: { to: number; suffix?: string; duration?: number; className?: string }) {
	const ref = useRef<HTMLSpanElement>(null);
	const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
	const [val, setVal] = useState(0);
	useEffect(() => {
		if (!inView) return;
		const c = animate(0, to, { duration, ease, onUpdate: (v) => setVal(Math.round(v)) });
		return () => c.stop();
	}, [inView, to, duration]);
	return (
		<span ref={ref} className={className}>
			{val}
			{suffix}
		</span>
	);
}

/** Cinta infinita (marquee). */
export function Marquee({ children, speed = 40, reverse = false, className = "" }: { children: ReactNode; speed?: number; reverse?: boolean; className?: string }) {
	return (
		<div className={`marquee ${className}`}>
			<div className="marquee__track" style={{ animationDuration: `${speed}s`, animationDirection: reverse ? "reverse" : "normal" }}>
				<div className="marquee__group">{children}</div>
				<div className="marquee__group" aria-hidden>
					{children}
				</div>
			</div>
		</div>
	);
}
