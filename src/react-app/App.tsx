import { useEffect, useState } from "react";
import { Cursor, Header, Loader, ScrollProgress } from "./components/Chrome";
import { SNAPSHOT, loadLiveCatalog, type Product } from "./data/catalog";
import { useSmoothScroll } from "./lib/hooks";
import { BrandMarquee, Catalog } from "./sections/Catalog";
import { Concentration } from "./sections/Concentration";
import { Footer, Trust } from "./sections/Closing";
import { Hero } from "./sections/Hero";
import { Advisor } from "./sections/Advisor";
import { Gifts } from "./sections/Gifts";
import { Seal } from "./sections/Seal";
import { Arabes, CloseUp } from "./sections/Showcase";
import { Air, Trail, TryReturn } from "./sections/Story";

export default function App() {
	const [products, setProducts] = useState<Product[]>(SNAPSHOT);
	const [ready, setReady] = useState(false);

	useEffect(() => {
		const ac = new AbortController();
		loadLiveCatalog(ac.signal).then((live) => live && setProducts(live));
		return () => ac.abort();
	}, []);

	useSmoothScroll(ready);

	return (
		<>
			<Loader onDone={() => setReady(true)} />
			<Cursor />
			<ScrollProgress />
			<Header />
			<main>
				<Hero products={products} ready={ready} />
				<BrandMarquee products={products} />
				<Gifts products={products} />
				<Catalog products={products} />
				<Concentration products={products} />
				<Seal />
				<Air />
				<Advisor products={products} />
				<TryReturn products={products} />
				<Trail products={products} />
				<Arabes products={products} />
				<CloseUp products={products} />
				<Trust />
			</main>
			<Footer />
		</>
	);
}
