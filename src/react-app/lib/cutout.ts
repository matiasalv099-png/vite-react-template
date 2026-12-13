/**
 * Las fotos de la tienda son frascos sobre fondo blanco. Para mostrarlos
 * "flotando" sobre fondos oscuros borramos el blanco liso conectado al borde
 * (relleno por inundación) y recortamos los márgenes. Todo en el navegador.
 */

const cache = new Map<string, Promise<string | null>>();
let running = 0;
const queue: Array<() => void> = [];

function schedule<T>(job: () => Promise<T>, priority: boolean): Promise<T> {
	return new Promise((resolve, reject) => {
		const run = () => {
			running++;
			job()
				.then(resolve, reject)
				.finally(() => {
					running--;
					queue.shift()?.();
				});
		};
		if (running < 2) run();
		else if (priority) queue.unshift(run);
		else queue.push(run);
	});
}

function loadImage(src: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.crossOrigin = "anonymous";
		img.decoding = "async";
		img.onload = () => resolve(img);
		img.onerror = () => reject(new Error("img"));
		img.src = src;
	});
}

const idle = () =>
	new Promise<void>((r) =>
		"requestIdleCallback" in window
			? window.requestIdleCallback(() => r(), { timeout: 300 })
			: setTimeout(r, 16),
	);

async function process(src: string, maxSide: number): Promise<string | null> {
	const img = await loadImage(src);
	await idle();
	const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
	const w = Math.max(1, Math.round(img.naturalWidth * scale));
	const h = Math.max(1, Math.round(img.naturalHeight * scale));
	const canvas = document.createElement("canvas");
	canvas.width = w;
	canvas.height = h;
	const ctx = canvas.getContext("2d", { willReadFrequently: true });
	if (!ctx) return null;
	ctx.drawImage(img, 0, 0, w, h);
	let data: ImageData;
	try {
		data = ctx.getImageData(0, 0, w, h);
	} catch {
		return null; // sin CORS no podemos leer los píxeles
	}
	const px = data.data;
	const n = w * h;
	const bg = new Uint8Array(n); // 1 = fondo
	const isWhite = (i: number) => {
		const o = i * 4;
		const r = px[o],
			g = px[o + 1],
			b = px[o + 2];
		const mn = Math.min(r, g, b);
		const mx = Math.max(r, g, b);
		return mn >= 228 && mx - mn <= 22;
	};
	const stack = new Int32Array(n);
	let sp = 0;
	const push = (i: number) => {
		if (!bg[i] && isWhite(i)) {
			bg[i] = 1;
			stack[sp++] = i;
		}
	};
	for (let x = 0; x < w; x++) {
		push(x);
		push((h - 1) * w + x);
	}
	for (let y = 0; y < h; y++) {
		push(y * w);
		push(y * w + w - 1);
	}
	while (sp) {
		const i = stack[--sp];
		const x = i % w;
		if (x > 0) push(i - 1);
		if (x < w - 1) push(i + 1);
		if (i >= w) push(i - w);
		if (i < n - w) push(i + w);
	}
	let removed = 0;
	let minX = w,
		minY = h,
		maxX = 0,
		maxY = 0;
	for (let i = 0; i < n; i++) {
		const o = i * 4;
		if (bg[i]) {
			px[o + 3] = 0;
			removed++;
			continue;
		}
		const x = i % w;
		const y = (i / w) | 0;
		// suavizamos el borde: píxeles claros pegados al fondo quedan semitransparentes
		const nearBg =
			(x > 0 && bg[i - 1]) || (x < w - 1 && bg[i + 1]) || (i >= w && bg[i - w]) || (i < n - w && bg[i + w]);
		if (nearBg) {
			const mn = Math.min(px[o], px[o + 1], px[o + 2]);
			if (mn > 190) px[o + 3] = Math.round(255 * Math.min(1, (255 - mn) / 65));
		}
		if (x < minX) minX = x;
		if (x > maxX) maxX = x;
		if (y < minY) minY = y;
		if (y > maxY) maxY = y;
	}
	// si casi no había fondo blanco (foto ambientada), devolvemos la original
	if (removed / n < 0.08 || maxX <= minX || maxY <= minY) return null;
	ctx.putImageData(data, 0, 0);
	const pad = Math.round(Math.max(w, h) * 0.02);
	const cx = Math.max(0, minX - pad);
	const cy = Math.max(0, minY - pad);
	const cw = Math.min(w, maxX + pad) - cx;
	const ch = Math.min(h, maxY + pad) - cy;
	const out = document.createElement("canvas");
	out.width = cw;
	out.height = ch;
	out.getContext("2d")?.drawImage(canvas, cx, cy, cw, ch, 0, 0, cw, ch);
	const blob = await new Promise<Blob | null>((r) => out.toBlob(r, "image/png"));
	return blob ? URL.createObjectURL(blob) : null;
}

/** Devuelve una URL (blob) del frasco sin fondo, o null si no se pudo. */
export function cutout(src: string, maxSide = 720, priority = false): Promise<string | null> {
	const key = `${src}@${maxSide}`;
	let p = cache.get(key);
	if (!p) {
		p = schedule(() => process(src, maxSide), priority).catch(() => null);
		cache.set(key, p);
	}
	return p;
}
