import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { links } from "../config";
import { bySlug, type Product } from "../data/catalog";
import { cuota, money } from "../lib/format";
import { Bottle } from "../components/Bottle";
import { cutout } from "../lib/cutout";
import { Smoke } from "../components/Smoke";
import { Magnetic, ease } from "../components/motion-bits";

type Theme = {
	slug: string;
	title: string;
	bg: [string, string];
	glow: string;
	accent: string;
	smoke: string[];
	notes: string[];
};

const SLIDES: Theme[] = [
	{
		slug: "afnan-supremacy-collector-s-edition",
		title: "Supremacy\nCollector",
		bg: ["#1d1a14", "#06070a"],
		glow: "#e2b04a",
		accent: "#f3c55b",
		smoke: ["#d9d2c3", "#8a7a55"],
		notes: ["Piña", "Bergamota", "Abedul", "Ámbar gris"],
	},
	{
		slug: "afnan-9pm-night-out",
		title: "9PM Night\nOut",
		bg: ["#1d1130", "#05050a"],
		glow: "#c9963c",
		accent: "#e7b85a",
		smoke: ["#7b5aa6", "#c9963c"],
		notes: ["Fruta del dragón", "Coñac", "Toffee", "Lavanda"],
	},
	{
		slug: "armaf-odyssey-mandarin-sky",
		title: "Mandarin\nSky",
		bg: ["#2a1306", "#07060a"],
		glow: "#ff8a1f",
		accent: "#ffa94d",
		smoke: ["#ff9b45", "#5a2a10"],
		notes: ["Mandarina", "Caramelo", "Haba tonka", "Azafrán"],
	},
	{
		slug: "lattafa-khamrah",
		title: "Khamrah",
		bg: ["#2a0d10", "#07050a"],
		glow: "#c2412f",
		accent: "#ff7a5c",
		smoke: ["#b8433a", "#e0a36a"],
		notes: ["Dátiles", "Canela", "Praliné", "Vainilla"],
	},
	{
		slug: "rasasi-hawas-ice",
		title: "Hawas\nIce",
		bg: ["#0a1d2b", "#04070b"],
		glow: "#5cc8f2",
		accent: "#8fdcff",
		smoke: ["#bfe9ff", "#3a8fc0"],
		notes: ["Manzana", "Anís estrellado", "Notas acuáticas", "Almizcle"],
	},
];

const DURATION = 7000;

const chips = [
	{ x: -36, y: -30, z: 1.2 },
	{ x: 30, y: -36, z: 0.7 },
	{ x: 34, y: 20, z: 1.4 },
	{ x: -30, y: 28, z: 0.9 },
];

const drops = [
	{ x: -22, y: -42, s: 34, z: 1.6, d: 0 },
	{ x: 26, y: -8, s: 18, z: 0.6, d: 0.3 },
	{ x: -40, y: 6, s: 22, z: 1.1, d: 0.6 },
	{ x: 18, y: 40, s: 42, z: 1.8, d: 0.2 },
	{ x: 44, y: -40, s: 14, z: 0.5, d: 0.8 },
	{ x: -14, y: 44, s: 12, z: 0.8, d: 0.5 },
];

export function Hero({ products, ready }: { products: Product[]; ready: boolean }) {
	const slides = useMemo(
		() => SLIDES.map((t) => ({ t, p: bySlug(products, t.slug) })).filter((s): s is { t: Theme; p: Product } => !!s.p),
		[products],
	);
	const [index, setIndex] = useState(0);
	const [size, setSize] = useState<"full" | "decant">("full");
	const [paused, setPaused] = useState(false);
	const section = useRef<HTMLElement>(null);
	const current = slides[index % slides.length];

	// preparamos todos los frascos del héroe de entrada, para que el cambio sea instantáneo
	useEffect(() => {
		slides.forEach(({ p }) => p.image && cutout(p.image, 900, true));
	}, [slides]);

	const go = (i: number) => {
		setIndex(i);
		setSize("full");
	};

	// avance automático
	useEffect(() => {
		if (!ready || paused) return;
		const t = setTimeout(() => {
			setIndex((i) => (i + 1) % slides.length);
			setSize("full");
		}, DURATION);
		return () => clearTimeout(t);
	}, [index, ready, paused, slides.length]);

	// pausa cuando el héroe no se ve
	useEffect(() => {
		const el = section.current;
		if (!el) return;
		const io = new IntersectionObserver(([e]) => setPaused(!e.isIntersecting), { threshold: 0.2 });
		io.observe(el);
		return () => io.disconnect();
	}, []);

	// parallax con el mouse
	const mx = useMotionValue(0);
	const my = useMotionValue(0);
	const sx = useSpring(mx, { stiffness: 60, damping: 18 });
	const sy = useSpring(my, { stiffness: 60, damping: 18 });
	const rotY = useTransform(sx, [-1, 1], [-10, 10]);
	const rotX = useTransform(sy, [-1, 1], [6, -6]);

	if (!current) return null;
	const { t, p } = current;
	const price = size === "decant" && p.decantPrice ? p.decantPrice : p.price;
	const list = size === "decant" && p.decantPrice ? Math.round(p.decantPrice * 1.25) : p.listPrice;

	return (
		<section
			id="top"
			ref={section}
			className="hero"
			style={{ ["--accent" as string]: t.accent, ["--glow" as string]: t.glow }}
			onPointerMove={(e) => {
				const r = e.currentTarget.getBoundingClientRect();
				mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
				my.set(((e.clientY - r.top) / r.height) * 2 - 1);
			}}
		>
			<AnimatePresence initial={false}>
				<motion.div
					key={t.slug}
					className="hero__bg"
					style={{ background: `radial-gradient(80% 70% at 55% 45%, ${t.bg[0]} 0%, ${t.bg[1]} 70%)` }}
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					transition={{ duration: 1.4 }}
				>
					<Smoke className="hero__smoke" colors={t.smoke} rate={9} size={0.22} speed={0.7} life={7} opacity={0.9} />
					<div className="hero__glow" style={{ background: `radial-gradient(closest-side, ${t.glow}55, transparent)` }} />
				</motion.div>
			</AnimatePresence>
			<div className="hero__grain" aria-hidden />

			<div className="hero__inner wrap">
				<div className="hero__copy">
					<AnimatePresence mode="wait">
						<motion.div
							key={t.slug}
							initial="in"
							animate="show"
							exit="out"
							variants={{ in: {}, show: {}, out: {} }}
						>
							<motion.p
								className="hero__meta"
								variants={{ in: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 }, out: { opacity: 0, y: -12 } }}
								transition={{ duration: 0.6, ease }}
							>
								<span>
									{p.brand} · {p.concentration}
								</span>
								<span className="hero__meta-store">Mat Importados</span>
							</motion.p>
							<h1 className="hero__title" aria-label={p.name}>
								{t.title.split("\n").map((line, li) => (
									<span className="hero__title-line" key={li} aria-hidden>
										{Array.from(line).map((ch, ci) => (
											<span className="hero__char-mask" key={ci}>
												<motion.span
													className="hero__char"
													variants={{
														in: { y: "105%", rotate: 6 },
														show: { y: "0%", rotate: 0 },
														out: { y: "-105%", rotate: -4 },
													}}
													transition={{ duration: 0.8, ease, delay: (li * 8 + ci) * 0.028 }}
												>
													{ch === " " ? " " : ch}
												</motion.span>
											</span>
										))}
									</span>
								))}
							</h1>
							<motion.div
								className="hero__buy"
								variants={{ in: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0 }, out: { opacity: 0, y: -16 } }}
								transition={{ duration: 0.7, ease, delay: 0.25 }}
							>
								<div className="hero__sizes">
									<span className="hero__label">Tamaño</span>
									<button className={`chip ${size === "full" ? "is-active" : ""}`} onClick={() => setSize("full")}>
										{p.ml ?? 100} ml
									</button>
									{p.decantPrice ? (
										<button className={`chip ${size === "decant" ? "is-active" : ""}`} onClick={() => setSize("decant")}>
											Decant 10 ml
										</button>
									) : null}
								</div>
								<Magnetic>
									<a className="hero__add" href={links.product(p.slug)} data-cursor="Comprar">
										<span>Agregar</span>
										<AnimatePresence mode="popLayout" initial={false}>
											<motion.strong
												key={price}
												initial={{ y: 14, opacity: 0 }}
												animate={{ y: 0, opacity: 1 }}
												exit={{ y: -14, opacity: 0 }}
												transition={{ duration: 0.35, ease }}
											>
												{money(price)}
											</motion.strong>
										</AnimatePresence>
										<i aria-hidden>↗</i>
									</a>
								</Magnetic>
								<p className="hero__trust">
									<span className="hero__dots" aria-hidden>
										<b />
										<b />
										<b />
									</span>
									<strong>Originales</strong> · transferencia o 3 cuotas de {cuota(list)}
								</p>
								<a className="hero__more link-underline" href={links.product(p.slug)}>
									Ver la fragancia →
								</a>
							</motion.div>
						</motion.div>
					</AnimatePresence>
				</div>

				<div className="hero__stage">
					<motion.div className="hero__stage-3d" style={{ rotateY: rotY, rotateX: rotX }}>
						<AnimatePresence mode="popLayout" initial={false}>
							<motion.div
								key={t.slug}
								className="hero__bottle-wrap"
								initial={{ opacity: 0, scale: 0.82, y: 80, rotate: -8, filter: "blur(18px)" }}
								animate={{ opacity: 1, scale: 1, y: 0, rotate: 0, filter: "blur(0px)" }}
								exit={{ opacity: 0, scale: 1.08, y: -60, rotate: 6, filter: "blur(14px)" }}
								transition={{ duration: 1.1, ease }}
							>
								<div className="hero__halo" />
								<div className="hero__float">
									<Bottle src={p.image} alt={`${p.brand} ${p.name}`} className="hero__bottle" eager maxSide={900} />
								</div>
								<div className="hero__shadow" />
							</motion.div>
						</AnimatePresence>
					</motion.div>

					<AnimatePresence>
						{t.notes.map((n, i) => (
							<Floating key={`${t.slug}-${n}`} x={chips[i].x} y={chips[i].y} z={chips[i].z} sx={sx} sy={sy} delay={0.35 + i * 0.1}>
								<span className="note-chip">
									<i style={{ background: t.accent }} />
									{n}
								</span>
							</Floating>
						))}
						{drops.map((d, i) => (
							<Floating key={`${t.slug}-drop-${i}`} x={d.x} y={d.y} z={d.z} sx={sx} sy={sy} delay={0.2 + d.d * 0.4}>
								<span
									className="drop"
									style={{
										width: d.s,
										height: d.s,
										background: `radial-gradient(circle at 30% 30%, #fff, ${t.accent} 35%, ${t.glow} 60%, #0000 72%)`,
									}}
								/>
							</Floating>
						))}
					</AnimatePresence>
					<svg className="hero__swoosh" viewBox="0 0 600 600" aria-hidden>
						<defs>
							<linearGradient id="swoosh" x1="0" x2="1">
								<stop offset="0" stopColor={t.accent} stopOpacity="0" />
								<stop offset="0.5" stopColor={t.accent} />
								<stop offset="1" stopColor="#fff" stopOpacity="0" />
							</linearGradient>
						</defs>
						<motion.path
							key={t.slug}
							d="M60 420 C 160 300, 260 520, 360 360 S 520 180, 560 220"
							fill="none"
							stroke="url(#swoosh)"
							strokeWidth="3"
							strokeLinecap="round"
							initial={{ pathLength: 0, opacity: 0 }}
							animate={{ pathLength: 1, opacity: [0, 1, 0.6] }}
							transition={{ duration: 1.8, ease }}
						/>
					</svg>
				</div>

				<aside className="hero__list" aria-label="Destacados">
					{slides.map(({ t: st, p: sp }, i) => (
						<button
							key={st.slug}
							className={`hero__item ${i === index ? "is-active" : ""}`}
							onClick={() => go(i)}
							aria-label={`Ver ${sp.name}`}
						>
							<span className="hero__thumb">
								<Bottle src={sp.image} alt="" maxSide={240} />
							</span>
							<span className="hero__item-text">
								<b>{sp.name}</b>
								<small>{money(sp.price)}</small>
							</span>
							{i === index && (
								<motion.span
									key={`${index}-${paused}`}
									className="hero__progress"
									initial={{ scaleX: 0 }}
									animate={{ scaleX: ready && !paused ? 1 : 0 }}
									transition={{ duration: DURATION / 1000, ease: "linear" }}
								/>
							)}
						</button>
					))}
				</aside>
			</div>

			<div className="hero__footer wrap">
				<span className="hero__count">
					<b>{String(index + 1).padStart(2, "0")}</b> / {String(slides.length).padStart(2, "0")}
				</span>
				<span className="hero__scroll">
					<span className="hero__scroll-line" />
					Deslizá
				</span>
			</div>
		</section>
	);
}

function Floating({
	children,
	x,
	y,
	z,
	sx,
	sy,
	delay,
}: {
	children: React.ReactNode;
	x: number;
	y: number;
	z: number;
	sx: ReturnType<typeof useSpring>;
	sy: ReturnType<typeof useSpring>;
	delay: number;
}) {
	const px = useTransform(sx, (v) => v * -26 * z);
	const py = useTransform(sy, (v) => v * -18 * z);
	return (
		<motion.div className="floating" style={{ left: `${50 + x}%`, top: `${50 + y}%`, x: px, y: py }}>
			<motion.div
				initial={{ opacity: 0, scale: 0.3, x: `${-x * 2.4}%`, y: `${-y * 2.4}%` }}
				animate={{ opacity: 1, scale: 1, x: "0%", y: "0%" }}
				exit={{ opacity: 0, scale: 0.6, filter: "blur(10px)" }}
				transition={{ duration: 1.2, ease, delay }}
			>
				<div className="floating__bob" style={{ animationDelay: `${-delay * 3}s`, animationDuration: `${5 + z * 2}s` }}>
					{children}
				</div>
			</motion.div>
		</motion.div>
	);
}
