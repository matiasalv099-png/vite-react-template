import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { links } from "../config";
import { inStock, normalize, type Product } from "../data/catalog";
import { cuota, money } from "../lib/format";
import { Bottle } from "../components/Bottle";
import { SplitText, ease } from "../components/motion-bits";

/* ───────── Preguntas ───────── */

type GroupId = "dulce" | "fresco" | "amaderado" | "especiado" | "floral" | "frutal" | "aromatico";

const GROUPS: { id: GroupId; label: string; hint: string; kw: string[] }[] = [
	{ id: "dulce", label: "Dulce", hint: "vainilla, caramelo, praliné", kw: ["dulce", "vainilla", "miel", "cacao", "cafe", "caramelo", "praline", "haba tonka", "almendra", "gourmand"] },
	{ id: "fresco", label: "Fresco y cítrico", hint: "limón, bergamota, marino", kw: ["citrico", "fresco", "acuatico", "verde", "bergamota", "limon", "pomelo", "menta", "marina"] },
	{ id: "amaderado", label: "Amaderado", hint: "maderas, cuero, tabaco", kw: ["amaderado", "oud", "tabaco", "cuero", "ahumado", "sandalo", "cedro", "vetiver"] },
	{ id: "especiado", label: "Especiado y ámbar", hint: "canela, ámbar, azafrán", kw: ["ambar", "calido especiado", "canela", "azafran", "incienso", "pimienta", "cardamomo"] },
	{ id: "floral", label: "Floral", hint: "jazmín, rosa, azahar", kw: ["floral", "floral blanco", "rosa", "atalcado", "jazmin", "iris", "azahar"] },
	{ id: "frutal", label: "Frutal", hint: "frutos rojos, ananá, manzana", kw: ["frutal", "tropical", "pina", "manzana", "frutos rojos", "mango", "frambuesa", "pera"] },
	{ id: "aromatico", label: "Aromático", hint: "lavanda, hierbas", kw: ["aromatico", "lavanda", "fresco especiado", "salvia", "romero"] },
];

const FAMILY_TO_GROUP: Record<string, GroupId> = {
	dulce: "dulce",
	aromatico: "aromatico",
	fresco: "fresco",
	oriental: "especiado",
	frutal: "frutal",
	floral: "floral",
	amaderado: "amaderado",
};

const WHO = [
	{ id: "el", label: "Para él" },
	{ id: "ella", label: "Para ella" },
	{ id: "unisex", label: "Unisex" },
	{ id: "igual", label: "Me da igual" },
] as const;

const WHEN = [
	{ id: "dia", label: "De día o en verano", hint: "algo que refresque" },
	{ id: "noche", label: "De noche o en invierno", hint: "algo que abrigue" },
	{ id: "todo", label: "Todo el año", hint: "un comodín" },
] as const;

const POWER = [
	{ id: "suave", label: "Suave, cerca de la piel", target: 2.5 },
	{ id: "medio", label: "Que se note", target: 3.8 },
	{ id: "fuerte", label: "Que deje estela", target: 5 },
] as const;

const BUDGET = [
	{ id: "80", label: "Hasta $80.000", max: 80000 },
	{ id: "130", label: "Hasta $130.000", max: 130000 },
	{ id: "250", label: "Hasta $250.000", max: 250000 },
	{ id: "sin", label: "Sin tope", max: Infinity },
] as const;

type Answers = {
	who?: (typeof WHO)[number]["id"];
	groups: GroupId[];
	when?: (typeof WHEN)[number]["id"];
	power?: (typeof POWER)[number]["id"];
	budget?: (typeof BUDGET)[number]["id"];
};

const STEPS = ["who", "groups", "when", "power", "budget"] as const;

/* ───────── Puntaje ───────── */

function groupScore(p: Product, g: GroupId) {
	const kw = GROUPS.find((x) => x.id === g)!.kw;
	let s = 0;
	p.accords.forEach((a, i) => {
		if (kw.includes(normalize(a))) s = Math.max(s, 1 - i * 0.12);
	});
	if (FAMILY_TO_GROUP[normalize(p.family)] === g) s = Math.max(s, 0.9);
	if (s === 0) {
		const t = normalize(p.search ?? "");
		if (kw.some((k) => t.includes(k))) s = 0.35;
	}
	return s;
}

function genderWeight(p: Product, who: Answers["who"]) {
	if (!who || who === "igual") return 1;
	if (who === "unisex") return p.gender === "Unisex" ? 1 : 0.55;
	const own = who === "el" ? "Masculino" : "Femenino";
	if (p.gender === own) return 1;
	if (p.gender === "Unisex") return 0.75;
	return 0;
}

type Pick = { p: Product; score: number; reasons: string[] };

function recommend(products: Product[], a: Answers, onlyStock: boolean): { picks: Pick[]; stretched: boolean } {
	const max = BUDGET.find((b) => b.id === a.budget)?.max ?? Infinity;
	const target = POWER.find((x) => x.id === a.power)?.target ?? 3.8;
	const score = (p: Product): Pick | null => {
		const gw = genderWeight(p, a.who);
		if (gw === 0) return null;
		const per = a.groups.map((g) => ({ g, s: groupScore(p, g) }));
		const aroma = per.length ? per.reduce((t, x) => t + x.s, 0) / per.length : 0.5;
		const fresh = Math.max(groupScore(p, "fresco"), groupScore(p, "aromatico"), groupScore(p, "frutal"));
		const warm = Math.max(groupScore(p, "dulce"), groupScore(p, "especiado"), groupScore(p, "amaderado"));
		const moment = a.when === "dia" ? 0.22 * fresh - 0.08 * warm : a.when === "noche" ? 0.22 * warm - 0.08 * fresh : 0;
		const power = -0.07 * Math.abs((p.sillage ?? 4) - target) + (a.power === "fuerte" ? 0.04 * ((p.longevity ?? 4) - 3) : 0);
		const stock = inStock(p) ? 0.12 : 0;
		const total = gw * (0.62 * aroma + moment + power + stock);
		const reasons = per
			.filter((x) => x.s >= 0.5)
			.map((x) => GROUPS.find((g) => g.id === x.g)!.label.toLowerCase());
		return { p, score: total, reasons };
	};
	const all = products
		.filter((p) => p.price >= 5000 && (!onlyStock || inStock(p))) // evita precios mal cargados
		.map(score)
		.filter((x): x is Pick => !!x)
		.sort((x, y) => y.score - x.score);
	const within = all.filter((x) => x.p.price <= max);
	if (within.length >= 3) return { picks: within, stretched: false };
	// si no alcanza el presupuesto, mostramos lo más cercano que se pasa poco
	const extra = all.filter((x) => x.p.price > max).sort((x, y) => x.p.price - y.p.price);
	return { picks: [...within, ...extra], stretched: extra.length > 0 && within.length < 3 };
}

/* ───────── Componente ───────── */

export function Advisor({ products }: { products: Product[] }) {
	const [step, setStep] = useState(0);
	const [a, setA] = useState<Answers>({ groups: [] });
	const [done, setDone] = useState(false);
	const [page, setPage] = useState(0);
	const [onlyStock, setOnlyStock] = useState(false);

	const panel = useRef<HTMLDivElement>(null);
	const touched = useRef(false);
	// en celu, que la pregunta o el resultado queden a la vista al avanzar
	useEffect(() => {
		if (!touched.current || !panel.current) return;
		const r = panel.current.getBoundingClientRect();
		if (r.top > 70 && r.top < window.innerHeight * 0.45) return;
		const lenis = (window as unknown as { __lenis?: { scrollTo: (t: Element, o?: object) => void } }).__lenis;
		if (lenis) lenis.scrollTo(panel.current, { offset: -100 });
		else window.scrollBy({ top: r.top - 100, behavior: "smooth" });
	}, [step, done, page]);

	const result = useMemo(() => (done ? recommend(products, a, onlyStock) : null), [done, products, a, onlyStock]);
	const pages = result ? Math.max(1, Math.ceil(Math.min(result.picks.length, 9) / 3)) : 1;
	const shown = result ? result.picks.slice(page * 3, page * 3 + 3) : [];

	const key = STEPS[step];
	const canNext = key === "groups" ? a.groups.length > 0 : !!a[key];

	const next = () => {
		touched.current = true;
		if (step < STEPS.length - 1) setStep(step + 1);
		else {
			setPage(0);
			setDone(true);
		}
	};
	const pickOne = <K extends "who" | "when" | "power" | "budget">(k: K, v: Answers[K]) => {
		touched.current = true;
		setA((prev) => ({ ...prev, [k]: v }));
		// avanza solo, como un test rápido
		window.setTimeout(() => {
			if (step < STEPS.length - 1) setStep(step + 1);
			else {
				setPage(0);
				setDone(true);
			}
		}, 260);
	};
	const toggleGroup = (g: GroupId) =>
		setA((prev) => {
			const has = prev.groups.includes(g);
			if (has) return { ...prev, groups: prev.groups.filter((x) => x !== g) };
			if (prev.groups.length >= 3) return prev;
			return { ...prev, groups: [...prev.groups, g] };
		});
	const restart = () => {
		setA({ groups: [] });
		setStep(0);
		setDone(false);
		setPage(0);
		setOnlyStock(false);
	};

	const summary = [
		WHO.find((x) => x.id === a.who)?.label,
		...a.groups.map((g) => GROUPS.find((x) => x.id === g)!.label),
		WHEN.find((x) => x.id === a.when)?.label,
		POWER.find((x) => x.id === a.power)?.label,
		BUDGET.find((x) => x.id === a.budget)?.label,
	].filter(Boolean) as string[];

	return (
		<section id="encontra" className="advisor">
			<div className="advisor__glow" aria-hidden />
			<div className="wrap advisor__inner">
				<div className="advisor__intro">
					<p className="eyebrow eyebrow--accent">Test de 1 minuto</p>
					<SplitText as="h2" className="display advisor__title" text={"Encontrá\ntu perfume"} />
					<p className="advisor__lead">
						Cinco preguntas y te mostramos los perfumes del catálogo que más van con vos, con precio y stock al día.
					</p>
					{!done && (
						<div className="advisor__progress" aria-hidden>
							{STEPS.map((s, i) => (
								<span key={s} className={i <= step ? "is-on" : ""} />
							))}
						</div>
					)}
					{done && (
						<div className="advisor__summary">
							{summary.map((s) => (
								<span key={s} className="advisor__tag">
									{s}
								</span>
							))}
						</div>
					)}
				</div>

				<div className="advisor__panel" ref={panel}>
					<AnimatePresence mode="wait">
						{!done ? (
							<motion.div
								key={key}
								className="advisor__q"
								initial={{ opacity: 0, x: 40 }}
								animate={{ opacity: 1, x: 0 }}
								exit={{ opacity: 0, x: -40 }}
								transition={{ duration: 0.45, ease }}
							>
								<p className="advisor__step">
									Pregunta {step + 1} de {STEPS.length}
								</p>
								{key === "who" && (
									<>
										<h3 className="advisor__h">¿Para quién es?</h3>
										<div className="advisor__opts advisor__opts--2">
											{WHO.map((o) => (
												<Opt key={o.id} on={a.who === o.id} onClick={() => pickOne("who", o.id)} label={o.label} />
											))}
										</div>
									</>
								)}
								{key === "groups" && (
									<>
										<h3 className="advisor__h">¿Qué aromas te gustan?</h3>
										<p className="advisor__note">Elegí hasta 3.</p>
										<div className="advisor__opts advisor__opts--2">
											{GROUPS.map((o) => (
												<Opt key={o.id} on={a.groups.includes(o.id)} onClick={() => toggleGroup(o.id)} label={o.label} hint={o.hint} />
											))}
										</div>
									</>
								)}
								{key === "when" && (
									<>
										<h3 className="advisor__h">¿Cuándo lo vas a usar más?</h3>
										<div className="advisor__opts">
											{WHEN.map((o) => (
												<Opt key={o.id} on={a.when === o.id} onClick={() => pickOne("when", o.id)} label={o.label} hint={o.hint} />
											))}
										</div>
									</>
								)}
								{key === "power" && (
									<>
										<h3 className="advisor__h">¿Cuánto querés que se sienta?</h3>
										<div className="advisor__opts">
											{POWER.map((o) => (
												<Opt key={o.id} on={a.power === o.id} onClick={() => pickOne("power", o.id)} label={o.label} />
											))}
										</div>
									</>
								)}
								{key === "budget" && (
									<>
										<h3 className="advisor__h">¿Cuánto querés gastar?</h3>
										<p className="advisor__note">Precio por transferencia, frasco completo.</p>
										<div className="advisor__opts advisor__opts--2">
											{BUDGET.map((o) => (
												<Opt key={o.id} on={a.budget === o.id} onClick={() => pickOne("budget", o.id)} label={o.label} />
											))}
										</div>
									</>
								)}
								<div className="advisor__nav">
									{step > 0 ? (
										<button className="advisor__back" onClick={() => setStep(step - 1)}>
											← Atrás
										</button>
									) : (
										<span />
									)}
									{key === "groups" && (
										<button className="btn btn--accent" disabled={!canNext} onClick={next}>
											Siguiente <i aria-hidden>→</i>
										</button>
									)}
								</div>
							</motion.div>
						) : (
							<motion.div
								key="result"
								className="advisor__result"
								initial={{ opacity: 0, y: 30 }}
								animate={{ opacity: 1, y: 0 }}
								exit={{ opacity: 0, y: -20 }}
								transition={{ duration: 0.5, ease }}
							>
								<div className="advisor__result-head">
									<h3 className="advisor__h">{shown.length ? "Estos van con vos" : "No encontramos coincidencias"}</h3>
									<label className="advisor__switch">
										<input
											type="checkbox"
											checked={onlyStock}
											onChange={(e) => {
												setOnlyStock(e.target.checked);
												setPage(0);
											}}
										/>
										<span>Solo entrega inmediata</span>
									</label>
								</div>
								{result?.stretched && (
									<p className="advisor__note">Con ese presupuesto había pocos, así que sumamos los más cercanos.</p>
								)}
								<div className="advisor__cards">
									<AnimatePresence mode="popLayout">
										{shown.map((x, i) => (
											<motion.article
												key={x.p.slug}
												className="pick"
												initial={{ opacity: 0, y: 40, scale: 0.97 }}
												animate={{ opacity: 1, y: 0, scale: 1 }}
												exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
												transition={{ duration: 0.6, ease, delay: i * 0.08 }}
											>
												{page === 0 && i === 0 && <span className="pick__top">Tu mejor opción</span>}
												<a className="pick__media" href={links.product(x.p.slug)} data-cursor="Ver">
													<Bottle src={x.p.image} alt={`${x.p.brand} ${x.p.name}`} className="pick__img" maxSide={520} />
												</a>
												<div className="pick__body">
													<p className="pick__brand">{x.p.brand}</p>
													<h4 className="pick__name">{x.p.name}</h4>
													{x.p.reference && <p className="pick__ref">Similar a {x.p.reference}</p>}
													<div className="pick__tags">
														{x.reasons.slice(0, 2).map((r) => (
															<span key={r}>{r}</span>
														))}
														<span className={inStock(x.p) ? "is-ok" : ""}>{x.p.statusLabel}</span>
													</div>
													<p className="pick__price">
														{money(x.p.price)} <small>transferencia · 3 cuotas de {cuota(x.p.listPrice)}</small>
													</p>
													<div className="pick__actions">
														<a className="btn btn--light btn--sm" href={links.product(x.p.slug)}>
															Ver fragancia ↗
														</a>
														<a
															className="btn btn--ghost btn--sm"
															href={links.whatsapp(`Hola! Hice el test de la web y me salió ${x.p.brand} ${x.p.name}. ¿Lo tenés?`)}
															target="_blank"
															rel="noreferrer"
														>
															Pedir por WhatsApp
														</a>
													</div>
												</div>
											</motion.article>
										))}
									</AnimatePresence>
								</div>
								{!shown.length && (
									<p className="advisor__note">Probá sacar "Solo entrega inmediata" o cambiar el presupuesto.</p>
								)}
								<div className="advisor__nav">
									<button className="advisor__back" onClick={restart}>
										↺ Hacer el test de nuevo
									</button>
									{pages > 1 && (
										<button className="btn btn--ghost btn--sm" onClick={() => setPage((p) => (p + 1) % pages)}>
											{page + 1 < pages ? "Ver otras 3 opciones" : "Volver a las primeras"}
										</button>
									)}
								</div>
							</motion.div>
						)}
					</AnimatePresence>
				</div>
			</div>
		</section>
	);
}

function Opt({ on, onClick, label, hint }: { on: boolean; onClick: () => void; label: string; hint?: string }) {
	return (
		<button type="button" className={`opt ${on ? "is-on" : ""}`} aria-pressed={on} onClick={onClick}>
			<span className="opt__label">{label}</span>
			{hint && <span className="opt__hint">{hint}</span>}
			<span className="opt__dot" aria-hidden />
		</button>
	);
}
