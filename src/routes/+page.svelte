<main class="selector-root">
	<div class="bg" aria-hidden="true">
		<svg
			xmlns="http://www.w3.org/2000/svg"
			version="1.1"
			xmlns:xlink="http://www.w3.org/1999/xlink"
			viewBox="0 0 800 450"
			opacity="1"
		>
			<defs
				><filter
					id="bbblurry-filter"
					x="-100%"
					y="-100%"
					width="400%"
					height="400%"
					filterUnits="objectBoundingBox"
					primitiveUnits="userSpaceOnUse"
					color-interpolation-filters="sRGB"
				>
					<feGaussianBlur
						stdDeviation="130"
						x="0%"
						y="0%"
						width="100%"
						height="100%"
						in="SourceGraphic"
						edgeMode="none"
						result="blur"
					/>
				</filter></defs
			>
			<g filter="url(#bbblurry-filter)">
				<ellipse rx="208.5" ry="154" cx="693.64" cy="37.86" fill="hsla(114, 100%, 50%, 1.00)" />
				<ellipse rx="208.5" ry="154" cx="60.57" cy="401.80" fill="hsla(111, 100%, 50%, 1.00)" />
				<ellipse rx="208.5" ry="154" cx="134.33" cy="41.20" fill="hsla(139, 100%, 50%, 1.00)" />
				<ellipse rx="208.5" ry="154" cx="709.94" cy="376.29" fill="hsla(149, 100%, 50%, 1.00)" />
				<ellipse rx="208.5" ry="154" cx="471.12" cy="22.82" fill="hsla(111, 72%, 64%, 0.63)" />
				<ellipse rx="208.5" ry="154" cx="350.78" cy="364.62" fill="hsla(149, 100%, 50%, 1.00)" />
			</g>
		</svg>
	</div>

	<section class="hero-panel">
		<p class="eyebrow">Unified Demo Access</p>
		<h1 class="title">Crevista</h1>
		<p class="subtitle">Choose a portal. Both apps stay synced in one live demo state.</p>
		<div class="portal-grid">
			<a href="/customer/order/new" class="portal-card customer">
				<h2>Customer Portal</h2>
				<p>Browse the menu, place new orders, and track receipts in one flow.</p>
				<span>Open customer app</span>
			</a>
			<a href="/console/login" target="_blank" rel="noopener noreferrer" class="portal-card console">
				<h2>Store Console</h2>
				<p>Manage orders, store availability, menu inventory, and branch operations.</p>
				<span>Open store console</span>
			</a>
		</div>
	</section>
</main>

<style>
	.selector-root {
		min-height: 100dvh;
		background: var(--primary);
		display: flex;
		align-items: center;
		justify-content: center;
		position: relative;
		overflow: hidden;
	}

	.bg {
		position: absolute;
		inset: 0;
		z-index: -1;
	}

	.bg svg {
		width: 100%;
		height: 100%;
	}

	.hero-panel {
		width: min(980px, 100%);
		border: 1px solid var(--border);
		border-radius: 22px;
		background: color-mix(in oklab, var(--background) 90%, transparent);
		backdrop-filter: blur(4px);
		box-shadow: 0 24px 48px rgba(18, 40, 30, 0.2);
		padding: clamp(1.2rem, 4vw, 2.6rem);
	}

	.eyebrow {
		font-size: 0.82rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--muted-foreground);
		margin-bottom: 0.55rem;
	}

	.title {
		font-size: clamp(2rem, 9vw, 4.8rem);
		line-height: 0.92;
		color: var(--primary);
		margin: 0;
	}

	.subtitle {
		margin-top: 0.9rem;
		max-width: 58ch;
		font-size: 1rem;
		color: var(--muted-foreground);
	}

	.portal-grid {
		margin-top: 1.25rem;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.95rem;
	}

	.portal-card {
		border-radius: 16px;
		border: 1px solid var(--border);
		padding: 1rem;
		color: var(--foreground);
		text-decoration: none;
		transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
	}

	.portal-card:hover {
		transform: translateY(-2px);
		border-color: var(--primary);
		box-shadow: 0 10px 24px rgba(31, 82, 63, 0.17);
	}

	.portal-card h2 {
		font-size: 1.25rem;
		margin: 0;
	}

	.portal-card p {
		margin: 0;
		color: var(--muted-foreground);
		font-size: 0.95rem;
	}

	.portal-card span {
		margin-top: 0.15rem;
		color: var(--primary);
		font-weight: 600;
	}

	.portal-card.customer {
		background: linear-gradient(170deg, rgba(255, 245, 227, 0.7), rgba(255, 245, 227, 0.18));
	}

	.portal-card.console {
		background: linear-gradient(170deg, rgba(227, 247, 240, 0.66), rgba(227, 247, 240, 0.18));
	}

	@media (max-width: 760px) {
		.portal-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
