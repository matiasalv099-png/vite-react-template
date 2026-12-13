import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { links } from "../config";
import { bySlug, type Product } from "../data/catalog";
import { money } from "../lib/format";
import { Bottle } from "../components/Bottle";
import { Smoke } from "../components/Smoke";
import { Magnetic, Reveal, SplitText, ease } from "../components/motion-bits";
import { useMediaQuery } from "../lib/hooks";

/** ¿Qué esperás…? + "El aire lo lleva. La piel lo guarda." con humo que explota al hacer scroll. */
export function Air() {
	const ref = useRef<HTMLDivElement>(null);
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
	const power = useRef(0);
	useMotionValueEvent(scrollYProgress, "change", (v) => (power.current = v));
	const textY = useTransform(scrollYProgress, [0.4, 1], [80, 0]);
	const textO = useTransform(scrollYProgress, [0.45, 0.8], [0, 1]);

	return (
		<section className="air">
			<div className="air__band">
				<div className="wrap air__band-inner">
					<div>
						<SplitText as="h2" className="air__question" text="¿Qué esperás para encontrar tu firma?" />
						<Reveal delay={0.2}>
							<p className="air__small">
								Contanos qué aromas te gustan, para qué momento y tu presupuesto. Te recomendamos perfumes reales del catálogo.
							</p>
						</Reveal>
					</div>
					<Magnetic>
						<a className="btn btn--dark" href={links.advisor}>
							Encontrá tu perfume <i aria-hidden>→</i>
						</a>
					</Magnetic>
				</div>
			</div>
			<div ref={ref} className="air__scene">
				<div className="air__sticky">
					<Smoke
						className="air__smoke"
						mode="spray"
						origin={[0.5, 1.08]}
						angle={-90}
						spread={64}
						speed={1.7}
						rate={34}
						size={0.07}
						growth={5}
						life={3.4}
						opacity={0.5}
						blend="source-over"
						colors={["#f2f5fa", "#9aa8bd", "#d9dfe8"]}
						intensity={() => 0.12 + power.current * 1.1}
					/>
					<Smoke className="air__smoke air__smoke--soft" colors={["#7d8ba3"]} rate={4} size={0.25} speed={0.5} life={8} opacity={0.45} />
					<div className="air__shade" />
					<motion.h2 className="air__title display" style={{ y: textY, opacity: textO }}>
						El aire lo lleva.
						<br />
						La piel lo guarda.
					</motion.h2>
				</div>
			</div>
		</section>
	);
}

/** "Quien lo prueba … vuelve": una tarjeta que crece hasta llenar la pantalla mientras el frasco rocía. */
export function TryReturn({ products }: { products: Product[] }) {
	const ref = useRef<HTMLDivElement>(null);
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
	const power = useRef(0);
	useMotionValueEvent(scrollYProgress, "change", (v) => (power.current = v));
	const p = bySlug(products, "lattafa-khamrah") ?? products[0];
	const mobile = useMediaQuery("(max-width: 760px)");

	const w = useTransform(scrollYProgress, [0, 0.55], [mobile ? "80vw" : "34vw", "100vw"]);
	const h = useTransform(scrollYProgress, [0, 0.55], [mobile ? "46vh" : "40vh", "100vh"]);
	const radius = useTransform(scrollYProgress, [0, 0.5, 0.55], [28, 18, 0]);
	const leftX = useTransform(scrollYProgress, [0.06, 0.45], ["0vw", "-40vw"]);
	const rightX = useTransform(scrollYProgress, [0.06, 0.45], ["0vw", "40vw"]);
	const wordsO = useTransform(scrollYProgress, [0.3, 0.45], [1, 0]);
	const bottleS = useTransform(scrollYProgress, [0, 0.55], [1, 1.12]);
	const innerO = useTransform(scrollYProgress, [0.55, 0.7], [0, 1]);
	const innerY = useTransform(scrollYProgress, [0.55, 0.75], [60, 0]);

	return (
		<section ref={ref} className="try">
			<div className="try__sticky">
				<motion.span className="try__word try__word--left" style={{ x: leftX, opacity: wordsO }}>
					Quien lo
					<br />
					prueba
				</motion.span>
				<motion.div className="try__card" style={{ width: w, height: h, borderRadius: radius }}>
					<Smoke
						className="try__smoke"
						mode="spray"
						origin={[0.36, 0.3]}
						angle={-10}
						spread={22}
						speed={2}
						rate={60}
						size={0.022}
						growth={9}
						life={2.4}
						opacity={0.42}
						blend="source-over"
						colors={["#ffffff", "#e9e4da", "#c9ccd2"]}
						intensity={() => 0.35 + power.current}
					/>
					<motion.div className="try__bottle" style={{ scale: bottleS }}>
						<Bottle src={p?.image} alt={p ? `${p.brand} ${p.name}` : ""} maxSide={800} />
					</motion.div>
					<motion.div className="try__inner" style={{ opacity: innerO, y: innerY }}>
						<p className="eyebrow eyebrow--accent">Decants</p>
						<h3 className="try__inner-title">Probalo en tu piel antes del frasco.</h3>
						<p>
							Fraccionamos el perfume original en atomizadores de 10 ml. Si te enamora, vas por el frasco completo.
						</p>
						<div className="try__inner-actions">
							<a className="btn btn--light" href={links.decants}>
								Ver decants
							</a>
							{p?.decantPrice ? (
								<a className="btn btn--ghost" href={links.product(p.slug)}>
									{p.name} en decant · {money(p.decantPrice)}
								</a>
							) : null}
						</div>
					</motion.div>
				</motion.div>
				<motion.span className="try__word try__word--right" style={{ x: rightX, opacity: wordsO }}>
					vuelve
				</motion.span>
			</div>
		</section>
	);
}

const CALLOUTS = [
	{ label: "Salida: bergamota, fruta del dragón y lavanda", x: 64, y: 16, side: "right" as const },
	{ label: "Corazón: coñac, manzana y cardamomo", x: 66, y: 40, side: "right" as const },
	{ label: "Fondo: toffee, cedro y haba tonka", x: 32, y: 58, side: "left" as const },
	{ label: "Extrait de Parfum · 100 ml", x: 34, y: 80, side: "left" as const },
];

/** "La estela se queda cuando te vas." con anotaciones que aparecen al bajar. */
export function Trail({ products }: { products: Product[] }) {
	const ref = useRef<HTMLDivElement>(null);
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
	const [step, setStep] = useState(0);
	useMotionValueEvent(scrollYProgress, "change", (v) => setStep(Math.min(CALLOUTS.length, Math.floor(v * (CALLOUTS.length + 1.4)))));
	const p = bySlug(products, "afnan-9pm-night-out") ?? products[0];
	const mobile = useMediaQuery("(max-width: 760px)");
	const titleX = useTransform(scrollYProgress, [0, 0.3], ["-6%", "0%"]);
	const bottleY = useTransform(scrollYProgress, [0, 1], ["6%", "-6%"]);
	const bottleR = useTransform(scrollYProgress, [0, 1], [-4, 4]);

	return (
		<section ref={ref} className="trail">
			<div className="trail__sticky">
				<div className="wrap trail__inner">
					<motion.h2 className="display trail__title" style={{ x: titleX }}>
						<SplitText text={"La estela se queda\ncuando te vas."} />
					</motion.h2>
					<div className="trail__stage">
						<motion.div className="trail__bottle" style={{ y: bottleY, rotate: bottleR }}>
							<Bottle src={p?.image} alt={p ? `${p.brand} ${p.name}` : ""} maxSide={900} />
						</motion.div>
						{CALLOUTS.map((raw, i) => {
							// en el celular todas las notas van a la derecha para no salirse de la pantalla
							const c = mobile ? { ...raw, side: "right" as const, x: 64 } : raw;
							return (
							<motion.div
								key={c.label}
								className={`callout callout--${c.side}`}
								style={{ left: `${c.x}%`, top: `${c.y}%` }}
								initial={false}
								animate={step > i ? { opacity: 1, x: 0, filter: "blur(0px)" } : { opacity: 0, x: c.side === "right" ? 30 : -30, filter: "blur(6px)" }}
								transition={{ duration: 0.7, ease }}
							>
								<motion.span
									className="callout__line"
									initial={false}
									animate={{ scaleX: step > i ? 1 : 0 }}
									transition={{ duration: 0.6, ease, delay: 0.1 }}
								/>
								<span className="callout__dot" />
								<span className="callout__text">{c.label}</span>
							</motion.div>
							);
						})}
					</div>
					{p && (
						<div className="trail__buy">
							<p>
								Afnan 9PM Night Out. Fresco al salir, dulce y cálido al final: la clase de perfume que te preguntan cuál es.
							</p>
							<Magnetic>
								<a className="buy-pill" href={links.product(p.slug)}>
									Comprar {p.name} <b>{money(p.price)}</b>
									<i aria-hidden>→</i>
								</a>
							</Magnetic>
						</div>
					)}
				</div>
			</div>
		</section>
	);
}
