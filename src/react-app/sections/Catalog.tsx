import { AnimatePresence, LayoutGroup, motion, useMotionValue, useSpring } from "motion/react";
import { useMemo, useState } from "react";
import { links } from "../config";
import { normalize, type Product } from "../data/catalog";
import { cuota, money } from "../lib/format";
import { Bottle } from "../components/Bottle";
import { Marquee, SplitText, ease } from "../components/motion-bits";

const FILTERS = [
	{ id: "todos", label: "Todos", test: () => true },
	{ id: "stock", label: "Entrega inmediata", test: (p: Product) => p.status === "in" || p.status === "low" },
	{ id: "hombre", label: "Hombre", test: (p: Product) => p.gender === "Masculino" },
	{ id: "mujer", label: "Mujer", test: (p: Product) => p.gender === "Femenino" },
	{ id: "unisex", label: "Unisex", test: (p: Product) => p.gender === "Unisex" },
	{ id: "arabes", label: "Árabes", test: (p: Product) => p.line === "Árabe" },
	{ id: "disenador", label: "Diseñador", test: (p: Product) => p.line === "Diseñador" },
	{ id: "nicho", label: "Nicho", test: (p: Product) => p.line === "Nicho" },
	{ id: "decants", label: "Decants", test: (p: Product) => !!p.decantPrice },
];

const PAGE = 12;

export function BrandMarquee({ products }: { products: Product[] }) {
	const brands = useMemo(() => Array.from(new Set(products.map((p) => p.brand))), [products]);
	return (
		<section className="brands" aria-label="Marcas">
			<Marquee speed={55}>
				{brands.map((b) => (
					<span className="brands__item" key={b}>
						{b}
						<i>✦</i>
					</span>
				))}
			</Marquee>
		</section>
	);
}

export function Catalog({ products }: { products: Product[] }) {
	const [filter, setFilter] = useState("todos");
	const [query, setQuery] = useState("");
	const [limit, setLimit] = useState(PAGE);
	const list = useMemo(() => {
		const f = FILTERS.find((x) => x.id === filter) ?? FILTERS[0];
		const q = normalize(query.trim());
		return products
			.filter(f.test)
			.filter((p) => !q || normalize(`${p.name} ${p.brand} ${p.reference ?? ""} ${p.search}`).includes(q));
	}, [products, filter, query]);
	const visible = list.slice(0, limit);

	return (
		<section id="catalogo" className="catalog">
			<div className="wrap">
				<div className="catalog__head">
					<div>
						<p className="eyebrow">Perfumería importada · Trelew</p>
						<SplitText as="h2" className="display catalog__title" text="Catálogo" by="char" stagger={0.04} />
					</div>
					<p className="catalog__lead">
						{products.length} fragancias originales, árabes y de diseñador. En frasco completo o en decant para probarlas antes.
					</p>
				</div>
				<div className="catalog__bar">
					<LayoutGroup id="filters">
						<div className="filters" role="tablist" aria-label="Filtrar catálogo">
							{FILTERS.map((f) => (
								<button
									key={f.id}
									role="tab"
									aria-selected={filter === f.id}
									className={`filters__btn ${filter === f.id ? "is-active" : ""}`}
									onClick={() => {
										setFilter(f.id);
										setLimit(PAGE);
									}}
								>
									{filter === f.id && <motion.span layoutId="filter-pill" className="filters__pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
									<span>{f.label}</span>
								</button>
							))}
						</div>
					</LayoutGroup>
					<label className="search">
						<svg viewBox="0 0 24 24" aria-hidden>
							<circle cx="11" cy="11" r="7" />
							<path d="m20 20-3.5-3.5" />
						</svg>
						<input
							value={query}
							onChange={(e) => {
								setQuery(e.target.value);
								setLimit(PAGE);
							}}
							placeholder="Buscar perfume, marca o nota…"
							aria-label="Buscar perfume, marca o nota"
						/>
					</label>
				</div>

				<motion.div layout className="grid">
					<AnimatePresence mode="popLayout">
						{visible.map((p, i) => (
							<motion.div
								layout
								key={p.slug}
								initial={{ opacity: 0, y: 50, scale: 0.96 }}
								animate={{ opacity: 1, y: 0, scale: 1 }}
								exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.25 } }}
								transition={{ duration: 0.7, ease, delay: (i % PAGE) * 0.04 }}
							>
								<ProductCard p={p} />
							</motion.div>
						))}
					</AnimatePresence>
				</motion.div>
				{list.length === 0 && <p className="catalog__empty">No encontramos perfumes con esa búsqueda. Probá con una marca o una nota (ej: vainilla).</p>}
				<div className="catalog__more">
					{limit < list.length ? (
						<button className="btn btn--dark" onClick={() => setLimit((l) => l + PAGE)}>
							Ver más ({list.length - limit})
						</button>
					) : null}
					<a className="btn btn--ghost-dark" href={links.catalog}>
						Ir a la tienda completa ↗
					</a>
				</div>
			</div>
			<div className="catalog__marquee" aria-hidden>
				<Marquee speed={30} reverse>
					<span className="outline-text">Árabes · Diseñador · Nicho · Decants ·&nbsp;</span>
				</Marquee>
			</div>
		</section>
	);
}

export function ProductCard({ p }: { p: Product }) {
	const rx = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
	const ry = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
	const off = p.compareAt && p.compareAt > p.price ? Math.round((1 - p.price / p.compareAt) * 100) : 0;
	return (
		<motion.a
			href={links.product(p.slug)}
			className="card"
			data-cursor="Ver"
			style={{ rotateX: rx, rotateY: ry }}
			onPointerMove={(e) => {
				if (e.pointerType !== "mouse") return;
				const r = e.currentTarget.getBoundingClientRect();
				ry.set(((e.clientX - r.left) / r.width - 0.5) * 10);
				rx.set(-((e.clientY - r.top) / r.height - 0.5) * 10);
			}}
			onPointerLeave={() => {
				rx.set(0);
				ry.set(0);
			}}
		>
			<div className="card__media">
				<Bottle src={p.image} alt={`${p.brand} ${p.name}`} mode="multiply" className="card__img" />
				<div className="card__badges">
					{p.status === "in" || p.status === "low" ? <span className="badge badge--ok">{p.statusLabel}</span> : <span className="badge">{p.statusLabel}</span>}
					{off > 0 && <span className="badge badge--sale">-{off}%</span>}
				</div>
				<span className="card__cta">Ver fragancia ↗</span>
			</div>
			<div className="card__body">
				<div className="card__row">
					<span className="card__brand">{p.brand}</span>
					<span className="card__price">
						{p.compareAt && p.compareAt > p.price ? <s>{money(p.compareAt)}</s> : null}
						{money(p.price)}
					</span>
				</div>
				<h3 className="card__name">{p.name}</h3>
				<p className="card__meta">
					{p.reference ? <>Similar a {p.reference}</> : <>{p.concentration} · {p.ml ?? 100} ml</>}
				</p>
				<p className="card__cuotas">3 cuotas de {cuota(p.listPrice)}</p>
			</div>
		</motion.a>
	);
}
