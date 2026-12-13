import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { Monogram } from "../components/Logo";
import { Reveal, SplitText } from "../components/motion-bits";

const sparks = Array.from({ length: 22 }, (_, i) => ({
	left: `${(i * 37) % 100}%`,
	top: `${(i * 53) % 100}%`,
	delay: `${(i % 7) * 0.45}s`,
	dur: `${3 + (i % 5)}s`,
	size: 2 + (i % 3),
}));

export function Seal() {
	const mx = useMotionValue(0);
	const my = useMotionValue(0);
	const rx = useSpring(useTransform(my, [-1, 1], [14, -14]), { stiffness: 80, damping: 14 });
	const ry = useSpring(useTransform(mx, [-1, 1], [-18, 18]), { stiffness: 80, damping: 14 });

	return (
		<section
			className="seal"
			onPointerMove={(e) => {
				const r = e.currentTarget.getBoundingClientRect();
				mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
				my.set(((e.clientY - r.top) / r.height) * 2 - 1);
			}}
		>
			<div className="wrap seal__inner">
				<div className="seal__copy">
					<p className="eyebrow eyebrow--accent">El sello de la casa</p>
					<SplitText as="h2" className="display seal__title" text={"Nos reconocés\npor el sello MT."} />
					<Reveal delay={0.25}>
						<p className="seal__lead">
							Es la firma de Mat Importados. Donde ves el sello hay un perfume original, elegido uno por uno en Trelew y enviado a todo el
							país.
						</p>
						<div className="pills">
							<span className="pill">100% originales</span>
							<span className="pill">Envíos a todo el país</span>
							<span className="pill">3 cuotas sin interés</span>
						</div>
					</Reveal>
				</div>
				<div className="seal__stage">
					<div className="seal__sparks" aria-hidden>
						{sparks.map((s, i) => (
							<span key={i} style={{ left: s.left, top: s.top, animationDelay: s.delay, animationDuration: s.dur, width: s.size, height: s.size }} />
						))}
					</div>
					<svg className="seal__ring" viewBox="0 0 400 400" aria-hidden>
						<defs>
							<path id="ring-path" d="M200,200 m-160,0 a160,160 0 1,1 320,0 a160,160 0 1,1 -320,0" />
						</defs>
						<text>
							<textPath href="#ring-path" startOffset="0">
								MAT IMPORTADOS · PERFUMES ORIGINALES · TRELEW · CHUBUT · ENVÍOS A TODO EL PAÍS ·
							</textPath>
						</text>
					</svg>
					<motion.div className="seal__emblem" style={{ rotateX: rx, rotateY: ry }}>
						<div className="seal__float">
							<Monogram className="seal__mono" id="seal" />
							<span className="seal__shine" aria-hidden />
						</div>
					</motion.div>
					<svg className="seal__bolts" viewBox="0 0 400 400" aria-hidden>
						<path d="M120 90 l18 30 l-14 4 l22 34" />
						<path d="M290 110 l-16 26 l14 6 l-20 30" />
						<path d="M110 300 l24 -20 l4 14 l26 -18" />
						<path d="M300 290 l-22 -14 l-2 14 l-24 -14" />
					</svg>
				</div>
			</div>
		</section>
	);
}
