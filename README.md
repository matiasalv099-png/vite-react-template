# Mat Importados · página con movimiento

Página principal de Mat Importados (perfumes árabes y de diseñador, Trelew), hecha con
React + Vite y animaciones con [Motion](https://motion.dev) y scroll suave con [Lenis](https://lenis.darkroom.engineering).

## Secciones

1. **Héroe**: carrusel automático de perfumes destacados, con humo, notas flotando,
   parallax con el mouse y botón de compra con precio en vivo (frasco o decant).
2. **Marcas**: cinta infinita.
3. **Catálogo**: filtros animados (hombre, mujer, árabes, diseñador, decants…), buscador
   y tarjetas con inclinación 3D.
4. **Concentración, no promesas**: porcentajes que cuentan solos.
5. **El sello de la casa**: monograma MT en 3D con anillo giratorio y destellos.
6. **El aire lo lleva**: humo que crece a medida que bajás.
7. **Quien lo prueba… vuelve**: tarjeta que se agranda hasta ocupar la pantalla mientras el frasco rocía.
8. **La estela se queda**: notas del perfume que aparecen con el scroll.
9. **Los árabes que más piden**: carrusel 3D que se arrastra.
10. **Frascos de cerca**: columnas infinitas inclinadas.
11. **Comprá tranquilo**: pagos y envíos con un haz de luz animado.

## Datos

- Los productos salen de `src/react-app/data/products.json` (copia del catálogo de la tienda).
- Al abrir la página se piden precios y stock en vivo a `/api/catalogo`, que el servidor
  reenvía a la tienda actual. Si falla, se usa la copia.
- Los botones de compra llevan a la ficha del producto en la tienda actual (carrito, checkout
  y panel siguen allá). Los enlaces se cambian en `src/react-app/config.ts`.
- Las fotos de producto (frascos sobre blanco) se recortan en el navegador para que
  "floten" sobre los fondos oscuros (`src/react-app/lib/cutout.ts`).

## Uso

```bash
npm install
npm run dev      # desarrollo
npm run build    # compilar
```

Se puede publicar en Vercel (`vercel.json` ya incluido) o en Cloudflare Workers (`npm run deploy`).
