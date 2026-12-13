/**
 * Datos de la tienda. Cambiá acá los enlaces si mudás el dominio.
 * STORE_URL es la tienda actual (carrito, checkout y panel siguen allá).
 */
export const STORE_URL = "https://mat-importados-nueva.vercel.app";
export const WHATSAPP_NUMBER = "5492804866889";
export const INSTAGRAM_USER = "mat.importadostw";
export const CITY = "Trelew, Chubut";

export const links = {
	catalog: `${STORE_URL}/catalogo`,
	arabes: `${STORE_URL}/catalogo?linea=%C3%81rabe`,
	disenador: `${STORE_URL}/catalogo?linea=Dise%C3%B1ador`,
	decants: `${STORE_URL}/decants`,
	/** el test ahora está en esta misma página */
	advisor: "#encontra",
	favorites: `${STORE_URL}/favoritos`,
	shipping: `${STORE_URL}/envios-y-pagos`,
	instagram: `https://instagram.com/${INSTAGRAM_USER}`,
	product: (slug: string) => `${STORE_URL}/perfumes/${slug}`,
	whatsapp: (text = "Hola Mat Importados! Quería hacer una consulta.") =>
		`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`,
};
