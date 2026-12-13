import snapshot from "./products.json";

export type Product = {
	slug: string;
	name: string;
	brand: string;
	line: string;
	gender: string;
	concentration: string;
	family: string;
	reference: string | null;
	image: string | null;
	accords: string[];
	longevity: number;
	sillage: number;
	status: "in" | "low" | "order" | string;
	statusLabel: string;
	price: number;
	compareAt: number | null;
	listPrice: number;
	ml: number | null;
	decantPrice: number | null;
	search: string;
};

export const SNAPSHOT = snapshot as Product[];

/** Lo que devuelve /api/catalogo de la tienda (forma reducida). */
type LiveItem = {
	slug: string;
	name: string;
	brand: string;
	reference: string | null;
	line: string;
	gender: string;
	concentration: string;
	family: string;
	searchText: string;
	image: string | null;
	minPrice: number;
	status: string;
	statusLabel: string;
};

/**
 * Actualiza precios, stock y fotos con la tienda en vivo (vía /api/catalogo,
 * que el servidor reenvía a la tienda). Si falla, queda la copia incluida.
 */
export async function loadLiveCatalog(signal?: AbortSignal): Promise<Product[] | null> {
	try {
		const res = await fetch("/api/catalogo", { signal, headers: { accept: "application/json" } });
		if (!res.ok) return null;
		const data = (await res.json()) as { items?: LiveItem[] };
		if (!data.items?.length) return null;
		const known = new Map(SNAPSHOT.map((p) => [p.slug, p]));
		return data.items.map((it) => {
			const base = known.get(it.slug);
			const ratio = base && base.price ? base.listPrice / base.price : 1.25;
			const merged: Product = {
				...(base ?? {
					accords: [],
					longevity: 4,
					sillage: 4,
					compareAt: null,
					ml: 100,
					decantPrice: null,
				}),
				slug: it.slug,
				name: it.name,
				brand: it.brand,
				reference: it.reference,
				line: it.line,
				gender: it.gender,
				concentration: it.concentration,
				family: it.family,
				image: it.image,
				status: it.status,
				statusLabel: it.statusLabel,
				price: it.minPrice,
				listPrice: Math.round((it.minPrice * ratio) / 500) * 500,
				compareAt: base && base.price === it.minPrice ? base.compareAt : null,
				search: it.searchText,
			} as Product;
			return merged;
		});
	} catch {
		return null;
	}
}

export const bySlug = (list: Product[], slug: string) => list.find((p) => p.slug === slug);

export const inStock = (p: Product) => p.status === "in" || p.status === "low";

export const normalize = (s: string) =>
	s
		.toLowerCase()
		.normalize("NFD")
		.replace(/[̀-ͯ]/g, "");
