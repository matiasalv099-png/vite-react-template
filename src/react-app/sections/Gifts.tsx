import { motion } from "motion/react";
import { links } from "../config";
import { bySlug, type Product } from "../data/catalog";
import { money } from "../lib/format";
import { Reveal, SplitText, ease } from "../components/motion-bits";

/** Placas de la guía de regalos hechas en Canva. Se ocultan solas después de Navidad. */
const GIFTS = [
	{ slug: "lattafa-khamrah", img: "/regalos/khamrah.webp", title: "Para quien ama lo dulce" },
	{ slug: "lattafa-yara-elixir", img: "/regalos/yara-elixir.webp", title: "Para ella, si es golosa" },
	{ slug: "armaf-club-de-nuit-iconic", img: "/regalos/club-de-nuit-iconic.webp", title: "Para el que va a la oficina" },
	{ slug: "french-avenue-liquid-brun", img: "/regalos/liquid-brun.webp", title: "Para quien ama la vainilla" },
	{ slug: "lattafa-opulent-dubai", img: "/regalos/opulent-dubai.webp", title: "Para los días de calor" },
];

/** Último día en que se muestra la sección (hora local del visitante). */
const SHOW_UNTIL = new Date(2026, 11, 26, 23, 59, 59);

export function Gifts({ products }: { products: Product[] }) {
	if (new Date() > SHOW_UNTIL) return null;
	return (
		<section id="regalos" className="gifts">
			<div className="wrap">
				<div className="gifts__head">
					<div>
						<p className="eyebrow">¿No sabés qué regalar?</p>
						<SplitText as="h2" className="display gifts__title" text={"Guía de regalos\nde Navidad"} />
					</div>
					<Reveal delay={0.15}>
						<div className="gifts__side">
							<p className="gifts__lead">Cinco perfumes que regalás sin miedo a fallar. Y si dudás, el test te ayuda a elegir.</p>
							<a className="btn btn--accent" href="#encontra">
								Hacer el test <i aria-hidden>→</i>
							</a>
						</div>
					</Reveal>
				</div>
			</div>
			<div className="gifts__rail" role="list">
				{GIFTS.map((g, i) => {
					const p = bySlug(products, g.slug);
					return (
						<motion.a
							role="listitem"
							key={g.slug}
							href={links.product(g.slug)}
							className="gift"
							data-cursor="Ver"
							initial={{ opacity: 0, y: 60 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true, margin: "0px 0px -10% 0px" }}
							transition={{ duration: 0.8, ease, delay: i * 0.08 }}
						>
							<img src={g.img} alt={`${g.title}: ${p ? `${p.brand} ${p.name}` : g.slug}`} loading="lazy" decoding="async" width={720} height={900} />
							<span className="gift__foot">
								<span>{p ? `${p.brand} ${p.name}` : g.title}</span>
								{p && <b>{money(p.price)}</b>}
							</span>
						</motion.a>
					);
				})}
			</div>
		</section>
	);
}
