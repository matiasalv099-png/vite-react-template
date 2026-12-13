import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { bySlug, type Product } from "../data/catalog";
import { Bottle } from "../components/Bottle";
import { Counter, Reveal, SplitText, ease } from "../components/motion-bits";

const LEVELS = [
	{ n: 30, name: "Extrait de Parfum", time: "12 h o más en piel", tone: ["#3a2a12", "#0c0a08"], fill: "#e7b85a" },
	{ n: 20, name: "Eau de Parfum", time: "De 6 a 8 horas", tone: ["#3d2207", "#0b0806"], fill: "#ff9b45" },
	{ n: 15, name: "Eau de Toilette", time: "De 3 a 5 horas", tone: ["#1f2a33", "#08090b"], fill: "#9fc6e0" },
	{ n: 5, name: "Eau de Cologne", time: "Cerca de 2 horas", tone: ["#24262a", "#09090b"], fill: "#d7dbe0" },
];

export function Concentration({ products }: { products: Product[] }) {
	const ref = useRef<HTMLElement>(null);
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
	const bottleY = useTransform(scrollYProgress, [0, 1], ["18%", "-22%"]);
	const bottleR = useTransform(scrollYProgress, [0, 1], [-8, 10]);
	const tileY = useTransform(scrollYProgress, [0, 1], ["40%", "-40%"]);
	const tileR = useTransform(scrollYProgress, [0, 1], [8, -6]);
	const p = bySlug(products, "afnan-9pm-night-out") ?? products[0];
	const p2 = bySlug(products, "french-avenue-liquid-brun") ?? products[1];

	return (
		<section ref={ref} className="conc">
			<div className="wrap conc__head">
				<div>
					<p className="eyebrow">Por qué duran</p>
					<SplitText as="h2" className="display conc__title" text={"Concentración,\nno promesas."} />
					<Reveal delay={0.2}>
						<p className="conc__lead">
							La duración de un perfume depende de cuánta esencia tiene. Los árabes que traemos son, en su mayoría, Eau de Parfum o Extrait:
							rinden todo el día.
						</p>
					</Reveal>
				</div>
				<div className="conc__visual" aria-hidden>
					<motion.div className="conc__tile conc__tile--a" style={{ y: bottleY, rotate: bottleR }}>
						<Bottle src={p?.image} alt="" mode="multiply" />
					</motion.div>
					<motion.div
						className="conc__tile conc__tile--b"
						style={{ y: tileY, rotate: tileR }}
					>
						<Bottle src={p2?.image} alt="" mode="multiply" />
					</motion.div>
				</div>
			</div>

			<div className="wrap conc__cards">
				{LEVELS.map((l, i) => (
					<motion.article
						key={l.name}
						className="level"
						style={{ background: `linear-gradient(160deg, ${l.tone[0]}, ${l.tone[1]})` }}
						initial={{ opacity: 0, y: 80, rotateX: 18 }}
						whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
						viewport={{ once: true, margin: "0px 0px -10% 0px" }}
						transition={{ duration: 1, ease, delay: i * 0.12 }}
					>
						<div className="level__liquid" aria-hidden>
							<motion.span
								style={{ background: `linear-gradient(to top, ${l.fill}, ${l.fill}22)` }}
								initial={{ scaleY: 0 }}
								whileInView={{ scaleY: l.n / 30 }}
								viewport={{ once: true }}
								transition={{ duration: 1.8, ease, delay: 0.3 + i * 0.12 }}
							/>
						</div>
						<p className="level__num">
							<Counter to={l.n} suffix="%" />
						</p>
						<h3 className="level__name">{l.name}</h3>
						<p className="level__time">{l.time}</p>
						<span className="level__hint">de esencia</span>
					</motion.article>
				))}
			</div>
		</section>
	);
}
