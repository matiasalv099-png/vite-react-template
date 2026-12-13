import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { links } from "../config";
import { Wordmark } from "./Logo";
import { Marquee, ease } from "./motion-bits";

const nav = [
	{ label: "Catálogo", href: "#catalogo" },
	{ label: "Árabes", href: "#arabes" },
	{ label: "Diseñador", href: links.disenador },
	{ label: "Decants", href: links.decants },
];

export function Header() {
	const { scrollY } = useScroll();
	const [solid, setSolid] = useState(false);
	const [hidden, setHidden] = useState(false);
	const [open, setOpen] = useState(false);
	const last = useRef(0);
	useMotionValueEvent(scrollY, "change", (y) => {
		setSolid(y > 40);
		const goingDown = y > last.current;
		setHidden(goingDown && y > 600 && !open);
		last.current = y;
	});
	useEffect(() => {
		document.documentElement.classList.toggle("menu-open", open);
	}, [open]);

	return (
		<>
			<motion.header
				className={`header ${solid ? "is-solid" : ""}`}
				animate={{ y: hidden ? "-100%" : "0%" }}
				transition={{ duration: 0.5, ease }}
			>
				<div className="announce">
					<Marquee speed={38}>
						{["Envíos a todo el país", "3 cuotas sin interés", "Decants para probar antes del frasco", "100% originales", "Retiro sin cargo en Trelew"].map((t) => (
							<span key={t} className="announce__item">
								{t} <i>✦</i>
							</span>
						))}
					</Marquee>
				</div>
				<div className="header__bar wrap">
					<nav className="header__nav" aria-label="Principal">
						{nav.map((n) => (
							<a key={n.label} href={n.href} className="link-underline">
								{n.label}
							</a>
						))}
					</nav>
					<button className="header__burger" aria-label="Abrir menú" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
						<span />
						<span />
					</button>
					<a href="#top" className="header__logo" aria-label="Mat Importados, inicio">
						<Wordmark />
					</a>
					<div className="header__actions">
						<a className="btn btn--accent btn--sm header__cta" href={links.advisor}>
							Encontrá tu perfume
						</a>
						<a className="icon-btn" href={links.catalog} aria-label="Buscar en la tienda">
							<svg viewBox="0 0 24 24" aria-hidden>
								<circle cx="11" cy="11" r="7" />
								<path d="m20 20-3.5-3.5" />
							</svg>
						</a>
						<a className="icon-btn" href={links.favorites} aria-label="Favoritos">
							<svg viewBox="0 0 24 24" aria-hidden>
								<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
							</svg>
						</a>
						<a className="icon-btn" href={links.whatsapp()} aria-label="WhatsApp" target="_blank" rel="noreferrer">
							<svg viewBox="0 0 24 24" aria-hidden>
								<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z" />
							</svg>
						</a>
					</div>
				</div>
			</motion.header>
			<AnimatePresence>
				{open && (
					<motion.div
						className="mobile-menu"
						initial={{ clipPath: "inset(0 0 100% 0)" }}
						animate={{ clipPath: "inset(0 0 0% 0)" }}
						exit={{ clipPath: "inset(0 0 100% 0)" }}
						transition={{ duration: 0.7, ease }}
					>
						<nav>
							{[...nav, { label: "Encontrá tu perfume", href: links.advisor }, { label: "WhatsApp", href: links.whatsapp() }].map((n, i) => (
								<motion.a
									key={n.label}
									href={n.href}
									onClick={() => setOpen(false)}
									initial={{ y: 40, opacity: 0 }}
									animate={{ y: 0, opacity: 1 }}
									transition={{ delay: 0.2 + i * 0.06, duration: 0.6, ease }}
								>
									{n.label}
								</motion.a>
							))}
						</nav>
					</motion.div>
				)}
			</AnimatePresence>
		</>
	);
}

export function ScrollProgress() {
	const { scrollYProgress } = useScroll();
	const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
	return <motion.div className="scroll-progress" style={{ scaleX }} />;
}

/** Intro: el logo se arma y una cortina se abre. */
export function Loader({ onDone }: { onDone: () => void }) {
	const [show, setShow] = useState(true);
	useEffect(() => {
		const t = setTimeout(() => setShow(false), 1500);
		return () => clearTimeout(t);
	}, []);
	return (
		<AnimatePresence onExitComplete={onDone}>
			{show && (
				<motion.div
					className="loader"
					exit={{ clipPath: "inset(0 0 100% 0)" }}
					transition={{ duration: 0.9, ease }}
					initial={{ clipPath: "inset(0 0 0% 0)" }}
				>
					<div className="loader__inner">
						<div className="loader__word">
							{"MAT".split("").map((c, i) => (
								<motion.span
									key={i}
									initial={{ y: "110%" }}
									animate={{ y: "0%" }}
									transition={{ delay: 0.1 + i * 0.08, duration: 0.8, ease }}
								>
									{c}
								</motion.span>
							))}
						</div>
						<motion.div
							className="loader__sub"
							initial={{ opacity: 0, letterSpacing: "0.1em" }}
							animate={{ opacity: 1, letterSpacing: "0.55em" }}
							transition={{ delay: 0.45, duration: 1, ease }}
						>
							IMPORTADOS
						</motion.div>
						<motion.div className="loader__bar" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.3, ease }} />
					</div>
				</motion.div>
			)}
		</AnimatePresence>
	);
}

/** Cursor con aro que sigue al mouse (solo en computadoras). */
export function Cursor() {
	const dot = useRef<HTMLDivElement>(null);
	const ring = useRef<HTMLDivElement>(null);
	useEffect(() => {
		if (!window.matchMedia("(pointer: fine)").matches) return;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		document.documentElement.classList.add("has-cursor");
		let x = innerWidth / 2,
			y = innerHeight / 2,
			rx = x,
			ry = y,
			raf = 0;
		const move = (e: PointerEvent) => {
			x = e.clientX;
			y = e.clientY;
			document.documentElement.classList.add("cursor-on");
			const t = e.target as HTMLElement;
			const hot = !!t.closest("a,button,[data-cursor]");
			ring.current?.classList.toggle("is-hot", hot);
			const label = (t.closest("[data-cursor]") as HTMLElement | null)?.dataset.cursor ?? "";
			if (ring.current) ring.current.dataset.label = label;
		};
		const loop = () => {
			rx += (x - rx) * 0.18;
			ry += (y - ry) * 0.18;
			if (dot.current) dot.current.style.transform = `translate3d(${x}px,${y}px,0)`;
			if (ring.current) ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`;
			raf = requestAnimationFrame(loop);
		};
		addEventListener("pointermove", move);
		raf = requestAnimationFrame(loop);
		return () => {
			removeEventListener("pointermove", move);
			cancelAnimationFrame(raf);
			document.documentElement.classList.remove("has-cursor", "cursor-on");
		};
	}, []);
	return (
		<>
			<div ref={ring} className="cursor-ring" aria-hidden />
			<div ref={dot} className="cursor-dot" aria-hidden />
		</>
	);
}
