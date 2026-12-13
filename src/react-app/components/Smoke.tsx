import { useEffect, useRef } from "react";

type Props = {
	className?: string;
	colors?: string[];
	/** ambient: humo que sube desde abajo · spray: chorro desde un punto */
	mode?: "ambient" | "spray";
	/** origen del chorro, relativo (0-1) */
	origin?: [number, number];
	/** dirección en grados (0 = derecha, -90 = arriba) */
	angle?: number;
	spread?: number;
	speed?: number;
	/** partículas por segundo a intensidad 1 */
	rate?: number;
	/** tamaño base relativo al ancho */
	size?: number;
	/** cuánto crece cada partícula durante su vida */
	growth?: number;
	life?: number;
	opacity?: number;
	blend?: GlobalCompositeOperation;
	/** 0-1, se lee en cada cuadro (por ejemplo, el avance del scroll) */
	intensity?: () => number;
};

type P = { x: number; y: number; vx: number; vy: number; r: number; g: number; age: number; life: number; s: number; rot: number; vr: number };

function hexToRgb(hex: string) {
	const h = hex.replace("#", "");
	const v = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
	const n = parseInt(v, 16);
	return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function makeSprite(color: string, seed: number) {
	const c = document.createElement("canvas");
	c.width = c.height = 128;
	const ctx = c.getContext("2d")!;
	const [r, g, b] = hexToRgb(color);
	let s = seed * 9301 + 49297;
	const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
	for (let i = 0; i < 7; i++) {
		const x = 64 + (rnd() - 0.5) * 44;
		const y = 64 + (rnd() - 0.5) * 44;
		const rad = 26 + rnd() * 34;
		const grad = ctx.createRadialGradient(x, y, 0, x, y, rad);
		grad.addColorStop(0, `rgba(${r},${g},${b},0.34)`);
		grad.addColorStop(0.55, `rgba(${r},${g},${b},0.12)`);
		grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
		ctx.fillStyle = grad;
		ctx.beginPath();
		ctx.arc(x, y, rad, 0, Math.PI * 2);
		ctx.fill();
	}
	return c;
}

export function Smoke({
	className = "",
	colors = ["#ffffff"],
	mode = "ambient",
	origin = [0.5, 1],
	angle = -90,
	spread = 30,
	speed = 1,
	rate = 22,
	size = 0.16,
	growth = 2.2,
	life = 5,
	opacity = 1,
	blend = "screen",
	intensity,
}: Props) {
	const ref = useRef<HTMLCanvasElement>(null);
	const opts = useRef({ colors, mode, origin, angle, spread, speed, rate, size, growth, life, opacity, blend, intensity });
	opts.current = { colors, mode, origin, angle, spread, speed, rate, size, growth, life, opacity, blend, intensity };
	const colorKey = colors.join(",");

	useEffect(() => {
		const canvas = ref.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const sprites = colorKey.split(",").flatMap((c, i) => [makeSprite(c, i * 3 + 1), makeSprite(c, i * 3 + 2), makeSprite(c, i * 3 + 3)]);
		const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
		let W = 0,
			H = 0;
		const resize = () => {
			const rect = canvas.getBoundingClientRect();
			W = Math.max(1, rect.width);
			H = Math.max(1, rect.height);
			canvas.width = Math.round(W * dpr);
			canvas.height = Math.round(H * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		};
		resize();
		const ro = new ResizeObserver(resize);
		ro.observe(canvas);

		const parts: P[] = [];
		let visible = true;
		const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "120px" });
		io.observe(canvas);

		const spawn = () => {
			const o = opts.current;
			const base = Math.min(W, 1400) * o.size;
			const a = ((o.angle + (Math.random() - 0.5) * o.spread) * Math.PI) / 180;
			const sp = (0.35 + Math.random() * 0.9) * o.speed * (W / 900);
			let x: number, y: number;
			if (o.mode === "ambient") {
				x = Math.random() * W;
				y = H + base * 0.3;
			} else {
				x = o.origin[0] * W;
				y = o.origin[1] * H;
			}
			parts.push({
				x,
				y,
				vx: Math.cos(a) * sp * (o.mode === "spray" ? 3.2 : 1),
				vy: Math.sin(a) * sp * (o.mode === "spray" ? 3.2 : 1),
				r: base * (0.45 + Math.random() * 0.7),
				g: o.growth * (0.7 + Math.random() * 0.6),
				age: 0,
				life: o.life * (0.6 + Math.random() * 0.8),
				s: (Math.random() * sprites.length) | 0,
				rot: Math.random() * Math.PI * 2,
				vr: (Math.random() - 0.5) * 0.01,
			});
		};

		// precalentamos el humo ambiente para que no arranque vacío
		if (opts.current.mode === "ambient") {
			for (let i = 0; i < opts.current.rate * opts.current.life * 0.8; i++) {
				spawn();
				const p = parts[parts.length - 1];
				const t = Math.random() * p.life;
				p.age = t;
				p.x += p.vx * t * 60;
				p.y += p.vy * t * 60;
			}
		}

		let raf = 0;
		let last = performance.now();
		let acc = 0;
		const frame = (now: number) => {
			raf = requestAnimationFrame(frame);
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			if (!visible) return;
			const o = opts.current;
			const k = o.intensity ? Math.max(0, Math.min(1, o.intensity())) : 1;
			acc += o.rate * k * dt;
			while (acc >= 1 && parts.length < 420) {
				spawn();
				acc--;
			}
			ctx.clearRect(0, 0, W, H);
			ctx.globalCompositeOperation = o.blend;
			for (let i = parts.length - 1; i >= 0; i--) {
				const p = parts[i];
				p.age += dt;
				if (p.age >= p.life) {
					parts.splice(i, 1);
					continue;
				}
				const t = p.age / p.life;
				const drag = o.mode === "spray" ? 0.965 : 0.995;
				p.vx *= drag;
				p.vy = p.vy * drag - (o.mode === "spray" ? 0.012 : 0.004) * (W / 900);
				p.x += p.vx * dt * 60;
				p.y += p.vy * dt * 60;
				p.rot += p.vr;
				const rad = p.r * (1 + p.g * t);
				const alpha = Math.sin(Math.PI * Math.min(1, t * 1.15)) * o.opacity;
				ctx.globalAlpha = Math.max(0, alpha);
				ctx.save();
				ctx.translate(p.x, p.y);
				ctx.rotate(p.rot);
				ctx.drawImage(sprites[p.s], -rad, -rad, rad * 2, rad * 2);
				ctx.restore();
			}
			ctx.globalAlpha = 1;
		};
		if (reduce) {
			frame(performance.now());
			cancelAnimationFrame(raf);
		} else raf = requestAnimationFrame(frame);
		return () => {
			cancelAnimationFrame(raf);
			ro.disconnect();
			io.disconnect();
		};
	}, [colorKey]);

	return <canvas ref={ref} className={`smoke ${className}`} aria-hidden />;
}
