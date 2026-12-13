import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { CITY, INSTAGRAM_USER, links } from "../config";
import { Wordmark } from "../components/Logo";
import { Magnetic, SplitText, ease } from "../components/motion-bits";

const TRUST = [
	{ t: "Transferencia", d: "El mejor precio de la tienda. Te pasamos los datos al confirmar el pedido.", k: "01" },
	{ t: "3 cuotas sin interés", d: "Con tarjeta, al precio de lista. Pagás online con Mercado Pago.", k: "02" },
	{ t: "Envío a todo el país", d: "Por Correo Argentino o Andreani. Cotizamos según tu código postal.", k: "03" },
	{ t: "Retiro sin cargo", d: "En Trelew, Chubut. Coordinamos día y horario por WhatsApp.", k: "04" },
];

/** "Comprá tranquilo" con un haz de luz que cruza la sección. */
export function Trust() {
	return (
		<section className="trust">
			<svg className="trust__beam" viewBox="0 0 1200 700" preserveAspectRatio="none" aria-hidden>
				<defs>
					<linearGradient id="beam" x1="0" y1="1" x2="1" y2="0">
						<stop offset="0" stopColor="#5b86ff" stopOpacity="0" />
						<stop offset="0.6" stopColor="#9db8ff" />
						<stop offset="1" stopColor="#ffffff" />
					</linearGradient>
					<filter id="beam-glow" x="-20%" y="-20%" width="140%" height="140%">
						<feGaussianBlur stdDeviation="6" />
					</filter>
				</defs>
				<path className="trust__beam-trail" d="M-40 720 C 320 640, 620 520, 820 330 S 1120 60, 1260 -20" />
				<path className="trust__beam-glow" pathLength={1000} d="M-40 720 C 320 640, 620 520, 820 330 S 1120 60, 1260 -20" stroke="url(#beam)" filter="url(#beam-glow)" />
				<path className="trust__beam-core" pathLength={1000} d="M-40 720 C 320 640, 620 520, 820 330 S 1120 60, 1260 -20" stroke="url(#beam)" />
			</svg>
			<div className="wrap trust__inner">
				<div className="trust__head">
					<p className="eyebrow eyebrow--accent">Pagos y envíos</p>
					<SplitText as="h2" className="display trust__title" text={"Comprá\ntranquilo"} />
					<p className="trust__lead">Perfumes con stock en Trelew: los coordinás y los tenés enseguida. Y si no está, lo traemos por encargo.</p>
				</div>
				<div className="trust__cards">
					{TRUST.map((c, i) => (
						<motion.article
							key={c.t}
							className="glass"
							initial={{ opacity: 0, y: 40 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true, margin: "0px 0px -10% 0px" }}
							transition={{ duration: 0.9, ease, delay: i * 0.1 }}
						>
							<span className="glass__k">{c.k}</span>
							<h3>{c.t}</h3>
							<p>{c.d}</p>
						</motion.article>
					))}
				</div>
				<motion.div
					className="social"
					initial={{ opacity: 0, y: 40 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true }}
					transition={{ duration: 1, ease }}
				>
					<div>
						<p className="eyebrow">Seguinos</p>
						<p className="social__text">Novedades, ingresos y consultas: estamos a un mensaje.</p>
					</div>
					<div className="social__actions">
						<Magnetic>
							<a className="btn btn--accent" href={links.whatsapp()} target="_blank" rel="noreferrer">
								Escribinos por WhatsApp
							</a>
						</Magnetic>
						<a className="btn btn--ghost" href={links.instagram} target="_blank" rel="noreferrer">
							@{INSTAGRAM_USER}
						</a>
					</div>
				</motion.div>
			</div>
		</section>
	);
}

export function Footer() {
	const ref = useRef<HTMLElement>(null);
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
	const word = "MAT IMPORTADOS";
	return (
		<footer ref={ref} className="footer">
			<div className="wrap footer__top">
				<div className="footer__brand">
					<Wordmark />
					<p>Perfumes importados árabes y de diseñador, en frasco completo o decant.</p>
					<p className="footer__city">{CITY}</p>
				</div>
				<nav className="footer__cols" aria-label="Pie de página">
					<div>
						<h4>Tienda</h4>
						<a href={links.catalog}>Catálogo</a>
						<a href={links.arabes}>Árabes</a>
						<a href={links.disenador}>Diseñador</a>
						<a href={links.decants}>Decants</a>
					</div>
					<div>
						<h4>Ayuda</h4>
						<a href={links.advisor}>Encontrá tu perfume</a>
						<a href={links.shipping}>Envíos y pagos</a>
						<a href={links.favorites}>Favoritos</a>
					</div>
					<div>
						<h4>Contacto</h4>
						<a href={links.whatsapp()} target="_blank" rel="noreferrer">
							WhatsApp
						</a>
						<a href={links.instagram} target="_blank" rel="noreferrer">
							Instagram
						</a>
					</div>
				</nav>
			</div>
			<div className="footer__giant" aria-hidden>
				{Array.from(word).map((ch, i) => (
					<FooterChar key={i} ch={ch} i={i} n={word.length} progress={scrollYProgress} />
				))}
			</div>
			<div className="wrap footer__bottom">
				<span>© {new Date().getFullYear()} Mat Importados</span>
				<a href="#top" className="link-underline">
					Volver arriba ↑
				</a>
			</div>
		</footer>
	);
}

function FooterChar({ ch, i, n, progress }: { ch: string; i: number; n: number; progress: ReturnType<typeof useScroll>["scrollYProgress"] }) {
	const start = 0.2 + (i / n) * 0.4;
	const y = useTransform(progress, [start, start + 0.35], ["100%", "0%"]);
	return (
		<span className="footer__char-mask">
			<motion.span style={{ y, display: "inline-block" }}>{ch === " " ? " " : ch}</motion.span>
		</span>
	);
}
