import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useMemo, useRef } from "react";
import { links } from "../config";
import { inStock, type Product } from "../data/catalog";
import { money } from "../lib/format";
import { Bottle } from "../components/Bottle";
import { Magnetic, Reveal, SplitText } from "../components/motion-bits";

/** "Los árabes que más piden": carrusel 3D que se arrastra. */
export function Arabes({ products }: { products: Product[] }) {
	const list = useMemo(() => {
		const ar = products.filter((p) => p.line === "Árabe");
		const stock = ar.filter(inStock);
		return (stock.length >= 6 ? stock : ar).slice(0, 14);
	}, [products]);
	const track = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const el = track.current;
		if (!el) return;
		let raf = 0;
		const update = () => {
			raf = 0;
			const center = el.scrollLeft + el.clientWidth / 2;
			for (const card of Array.from(el.children) as HTMLElement[]) {
				const c = card.offsetLeft + card.offsetWidth / 2;
				const d = Math.max(-2.5, Math.min(2.5, (c - center) / card.offsetWidth));
				card.style.setProperty("--d", d.toFixed(3));
				card.style.setProperty("--ad", Math.abs(d).toFixed(3));
			}
		};
		const onScroll = () => {
			if (!raf) raf = requestAnimationFrame(update);
		};
		update();
		el.addEventListener("scroll", onScroll, { passive: true });
		addEventListener("resize", onScroll);
		// arrastrar con el mouse
		let down = false,
			startX = 0,
			startLeft = 0,
			moved = false;
		const pd = (e: PointerEvent) => {
			if (e.pointerType !== "mouse") return;
			down = true;
			moved = false;
			startX = e.clientX;
			startLeft = el.scrollLeft;
			el.classList.add("is-dragging");
		};
		const pm = (e: PointerEvent) => {
			if (!down) return;
			const dx = e.clientX - startX;
			if (Math.abs(dx) > 4) moved = true;
			el.scrollLeft = startLeft - dx;
		};
		const pu = () => {
			down = false;
			el.classList.remove("is-dragging");
		};
		const click = (e: MouseEvent) => {
			if (moved) {
				e.preventDefault();
				e.stopPropagation();
			}
		};
		el.addEventListener("pointerdown", pd);
		addEventListener("pointermove", pm);
		addEventListener("pointerup", pu);
		el.addEventListener("click", click, true);
		// arrancamos con una tarjeta centrada
		const first = el.children[1] as HTMLElement | undefined;
		if (first) el.scrollLeft = first.offsetLeft + first.offsetWidth / 2 - el.clientWidth / 2;
		return () => {
			el.removeEventListener("scroll", onScroll);
			removeEventListener("resize", onScroll);
			el.removeEventListener("pointerdown", pd);
			removeEventListener("pointermove", pm);
			removeEventListener("pointerup", pu);
			el.removeEventListener("click", click, true);
			cancelAnimationFrame(raf);
		};
	}, [list.length]);

	const nudge = (dir: number) => {
		const el = track.current;
		const card = el?.children[0] as HTMLElement | undefined;
		if (el && card) el.scrollBy({ left: dir * card.offsetWidth, behavior: "smooth" });
	};

	return (
		<section id="arabes" className="arabes">
			<div className="wrap arabes__head">
				<SplitText as="h2" className="display arabes__title" text={"Los árabes\nque más piden"} />
				<Reveal className="arabes__side" delay={0.15}>
					<p>Lattafa, Armaf, Afnan, Rasasi, Maison Alhambra, French Avenue. Intensos, duraderos y con una relación precio-calidad imbatible.</p>
					<div className="arabes__ctrl">
						<button className="round-btn" onClick={() => nudge(-1)} aria-label="Anterior">
							←
						</button>
						<button className="round-btn" onClick={() => nudge(1)} aria-label="Siguiente">
							→
						</button>
						<a className="btn btn--light btn--sm" href={links.arabes}>
							Ver todos
						</a>
					</div>
				</Reveal>
			</div>
			<div className="arabes__track" ref={track} data-cursor="Arrastrá">
				{list.map((p) => (
					<a key={p.slug} className="flow" href={links.product(p.slug)} draggable={false}>
						<div className="flow__stage">
							<div className="flow__light" />
							<Bottle src={p.image} alt={`${p.brand} ${p.name}`} className="flow__img" maxSide={600} />
							<Bottle src={p.image} alt="" className="flow__reflect" maxSide={600} />
						</div>
						<div className="flow__info">
							<span>{p.brand}</span>
							<b>{p.name}</b>
							<small>
								{money(p.price)} · {p.statusLabel}
							</small>
						</div>
					</a>
				))}
			</div>
		</section>
	);
}

/** "Frascos de cerca": columnas infinitas inclinadas en 3D. */
export function CloseUp({ products }: { products: Product[] }) {
	const ref = useRef<HTMLElement>(null);
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
	const planeY = useTransform(scrollYProgress, [0, 1], ["8%", "-8%"]);
	const planeR = useTransform(scrollYProgress, [0, 1], [-16, -8]);
	const withImg = products.filter((p) => p.image);
	const cols = [0, 1, 2].map((c) => withImg.filter((_, i) => i % 3 === c).slice(0, 9));

	return (
		<section ref={ref} className="closeup">
			<div className="closeup__plane-wrap" aria-hidden>
				<motion.div className="closeup__plane" style={{ y: planeY, rotateZ: planeR }}>
					{cols.map((col, ci) => (
						<div className={`closeup__col ${ci === 1 ? "is-reverse" : ""}`} key={ci}>
							<div className="closeup__col-track" style={{ animationDuration: `${38 + ci * 8}s` }}>
								{[...col, ...col].map((p, i) => (
									<div className="tile" key={`${p.slug}-${i}`}>
										<Bottle src={p.image} alt="" mode="multiply" />
									</div>
								))}
							</div>
						</div>
					))}
				</motion.div>
			</div>
			<div className="wrap closeup__copy-wrap">
				<div className="closeup__copy">
					<p className="eyebrow eyebrow--accent">Detalle · Mat Importados</p>
					<SplitText as="h2" className="display closeup__title" text={"Frascos\nde cerca"} />
					<Reveal delay={0.2}>
						<p>Amaderados, ambarados, cítricos, florales y gourmand. Árabes, de diseñador y de nicho. Todos originales, todos con sus notas, duración y temporada.</p>
						<Magnetic>
							<a className="btn btn--light" href="#catalogo">
								Explorar el catálogo
							</a>
						</Magnetic>
					</Reveal>
				</div>
			</div>
		</section>
	);
}
