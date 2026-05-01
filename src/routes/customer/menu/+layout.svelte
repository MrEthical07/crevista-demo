<script lang="ts">
	let { children } = $props();
</script>


<back-body class="back-body">
	<div class="container-box">
		{@render children()}
		<div class="footer p-4 flex flex-col gap-2">
			<div class="heading">
				Order from Anywhere, Pick Up When Ready!
			</div>
			<div class="ref-links flex flex-col gap-0.5">
				<a href="/customer/order/new" class="link-text">Home</a>
				<a href="/customer/order/new" class="link-text">Order</a>
				<a href="/customer/order/history" class="link-text">Past Orders</a>
				<a href="/customer/receipt/history" class="link-text">Receipts</a>
				<a href="/console/login" target="_blank" rel="noopener noreferrer" class="link-text">Switch to Console</a>
			</div>
			<div class="foot mt-8">
				CREVISTA
			</div>
		</div>
	</div>
</back-body>
<style>

	.back-body {
		background:
			radial-gradient(120% 120% at 0% 0%, rgba(255, 177, 66, 0.16) 0%, rgba(255, 177, 66, 0) 42%),
			radial-gradient(120% 120% at 100% 100%, rgba(47, 126, 95, 0.16) 0%, rgba(47, 126, 95, 0) 45%),
			var(--back-body);
		width: 100%;
		min-height: 100dvh;
		display: flex;
		align-items: stretch;
		justify-content: center;
		padding: clamp(0.4rem, 1.4vw, 1rem);
	}

    .footer{
        z-index: 10;
        background-image: url('/images/nnnoise.svg');
		width: 100%;
    }

	.heading{
		font-size: clamp(1.7rem, 4vw, 2.5rem);
		font-weight: 400;
		line-height: 120%;
		width: 100%;
		text-align: center;
		padding: 0.4rem;
		position: relative;
		color: var(--muted);
	}

	.link-text{
		border-bottom: 1px solid var(--background);
		width: fit-content;
	}

	.ref-links{
		font-size: clamp(1rem, 2vw, 1.25rem);
		font-weight: 400;
		line-height: 120%;
		width: 100%;
		text-align: left;
		padding: 0.4rem;
		position: relative;
		color: var(--background);
	}

	.foot{
		border-top: 2px solid var(--border);
		border-bottom: 2px solid var(--border);
		font-size: clamp(2.4rem, 7vw, 4rem);
		font-weight: 200;
		line-height: 120%;
		width: 100%;
		text-align: center;
		padding: 0.4rem;
		position: relative;
		color: var(--muted);
	}

	.container-box{
		display: flex;
		flex-direction: column;
		width: min(1180px, 100%);
		min-height: 100vh;
		background-color: var(--muted);
		height: auto;
		border-radius: 16px;
		overflow: hidden;
		border: 1px solid var(--border);
		box-shadow: 0 14px 40px rgba(24, 49, 37, 0.12);
	}

	@media (min-width: 900px) {
		.ref-links {
			display: grid;
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: 0.55rem 1rem;
		}
	}

</style>
