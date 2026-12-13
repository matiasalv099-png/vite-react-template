import { Hono } from "hono";

/** Tienda actual: de acá salen precios y stock en vivo. */
const STORE_URL = "https://mat-importados-nueva.vercel.app";

const app = new Hono<{ Bindings: Env }>();

// Reenvía el catálogo de la tienda (evita problemas de CORS en el navegador).
app.get("/api/catalogo", async (c) => {
	try {
		const res = await fetch(`${STORE_URL}/api/catalogo`, {
			headers: { accept: "application/json" },
			cf: { cacheTtl: 60, cacheEverything: true },
		} as RequestInit);
		if (!res.ok) return c.json({ items: [] }, 502);
		return new Response(res.body, {
			headers: { "content-type": "application/json", "cache-control": "public, max-age=60" },
		});
	} catch {
		return c.json({ items: [] }, 502);
	}
});

export default app;
