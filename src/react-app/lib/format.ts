const ars = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });

export const money = (n: number) => `$${ars.format(n)}`;

/** Cuota con tarjeta: el precio de lista se divide en 3 sin interés. */
export const cuota = (listPrice: number) => money(Math.round(listPrice / 3 / 500) * 500);

export const shortConcentration = (c: string) =>
	({
		"Extrait de Parfum": "Extrait",
		Parfum: "Parfum",
		"Eau de Parfum": "EDP",
		"Eau de Toilette": "EDT",
		"Eau de Cologne": "EDC",
	})[c] ?? c;
