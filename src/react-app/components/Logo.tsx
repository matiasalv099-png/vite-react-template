export function Wordmark({ className = "" }: { className?: string }) {
	return (
		<span className={`wordmark ${className}`}>
			<span className="wordmark__top">MAT</span>
			<span className="wordmark__bottom">IMPORTADOS</span>
		</span>
	);
}

/** Monograma MT del sello de la casa. */
export function Monogram({ className = "", id = "mt" }: { className?: string; id?: string }) {
	return (
		<svg className={className} viewBox="0 0 200 200" role="img" aria-label="Sello Mat Importados">
			<defs>
				<linearGradient id={`${id}-metal`} x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#f4f8ff" />
					<stop offset="0.32" stopColor="#8fb4ff" />
					<stop offset="0.55" stopColor="#2f63e6" />
					<stop offset="0.78" stopColor="#bcd2ff" />
					<stop offset="1" stopColor="#1b3fa8" />
				</linearGradient>
				<linearGradient id={`${id}-edge`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
					<stop offset="1" stopColor="#5b86ff" stopOpacity="0.4" />
				</linearGradient>
				<filter id={`${id}-glow`} x="-50%" y="-50%" width="200%" height="200%">
					<feGaussianBlur stdDeviation="4" result="b" />
					<feMerge>
						<feMergeNode in="b" />
						<feMergeNode in="SourceGraphic" />
					</feMerge>
				</filter>
			</defs>
			<g filter={`url(#${id}-glow)`}>
				<path
					d="M100 14 L170 54 L170 146 L100 186 L30 146 L30 54 Z"
					fill="none"
					stroke={`url(#${id}-edge)`}
					strokeWidth="2.5"
				/>
				<path
					d="M100 26 L160 60 L160 140 L100 174 L40 140 L40 60 Z"
					fill="none"
					stroke={`url(#${id}-metal)`}
					strokeWidth="1"
					opacity="0.6"
				/>
				{/* M */}
				<path
					d="M52 132 L52 70 L76 70 L92 104 L108 70 L120 70 L120 82 L98 126 L86 126 L68 90 L68 132 Z"
					fill={`url(#${id}-metal)`}
				/>
				{/* T */}
				<path d="M112 92 L152 92 L152 104 L139 104 L139 132 L125 132 L125 104 L112 104 Z" fill={`url(#${id}-metal)`} />
			</g>
		</svg>
	);
}
