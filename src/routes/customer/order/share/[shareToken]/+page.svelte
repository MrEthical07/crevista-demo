<script lang="ts">
	import { onMount } from 'svelte';
	import { Badge } from '$lib/components/ui/badge';
	import { buttonVariants } from '$lib/components/ui/button';
	import { getSharedOrderDetail, subscribeDemoStateEvents } from '$lib/demo/store';
	import { toast } from 'svelte-sonner';

	type SharedOrder = {
		orderId: number;
		status: string;
		mobNum: string;
		amount: number;
		charges: number;
		totalAmount: number;
		payMethod: string | null;
		payStatus: string;
		createdAt: string;
		pickupCode: number | null;
		transactionId: string;
		notes: string | null;
		items: { name: string; quantity: number; price: number; imgLink: string }[];
		store: { storeId: number; storeName: string };
	};

	let { data } = $props();
	const shareToken = $derived(String(data.shareToken ?? ''));

	let loading = $state(true);
	let errorMessage = $state('');
	let order = $state<SharedOrder | null>(null);
	let expiresAt = $state<number | null>(null);

	function formatDate(isoString: string): string {
		const date = new Date(isoString);
		return date.toLocaleString('en-IN', {
			day: '2-digit',
			month: 'short',
			year: 'numeric',
			hour: '2-digit',
			minute: '2-digit',
			hour12: true
		});
	}

	onMount(() => {
		const result = getSharedOrderDetail(shareToken);
		if (!result.ok || !result.order) {
			errorMessage =
				result.message ??
				'oops demo links only work in the main browser used for creating the link (demo limitations)';
			loading = false;
			return;
		}
		order = result.order;
		expiresAt = result.expiresAt ?? null;
		loading = false;

		const unsubscribe = subscribeDemoStateEvents((event) => {
			if (event.type === 'ORDER_STATUS_UPDATED' && event.payload?.orderId === order?.orderId) {
                // Manually refresh data by calling the getter again since it's client-side only
                const refreshResult = getSharedOrderDetail(shareToken);
                if (refreshResult.ok && refreshResult.order) {
                    order = refreshResult.order;
                    const status = event.payload?.status as string;
                    if (status === 'READY') {
                        toast.success('Order ready for pickup! Visit the store and tell the unique pickup code to receive your order.');
                    } else {
                        toast.info(`Order status updated to ${status}`);
                    }
                }
			}
		});
		return unsubscribe;
	});
</script>

<main class="share-root">
	{#if loading}
		<section class="share-card loading-card">
			<h1>Loading shared order...</h1>
			<p>Please wait while we verify this demo link.</p>
		</section>
	{:else if errorMessage}
		<section class="share-card error-card">
			<p class="eyebrow">Demo Link Error</p>
			<h1>Unable to open this shared order</h1>
			<p>{errorMessage}</p>
			<a href="/customer/order/new" class={buttonVariants({ variant: 'default' })}>Open Customer Portal</a>
		</section>
	{:else if order}
		<section class="share-card">
			<p class="eyebrow">Shared Via Demo Link</p>
			<h1>Order #{order.orderId}</h1>
			<p class="subline">{order.store.storeName}</p>
			<p class="subline">Placed on {formatDate(order.createdAt)}</p>
			{#if expiresAt}
				<p class="subline">Share link valid till {formatDate(new Date(expiresAt).toISOString())}</p>
			{/if}

			<div class="status-row">
				<Badge>{order.status}</Badge>
				<Badge variant={order.payStatus.toLowerCase() === 'completed' ? 'default' : 'tertiary'}>
					Payment: {order.payStatus}
				</Badge>
			</div>

			<div class="pickup-box">
				<div>Pickup Code</div>
				<strong>{order.pickupCode}</strong>
			</div>

			<div class="items">
				{#each order.items as item (`${item.name}-${item.price}-${item.quantity}`)}
					<div class="item-row">
						<img src={item.imgLink} alt={item.name} />
						<div class="item-info">
							<div class="item-name">{item.name}</div>
							<div class="item-meta">Qty {item.quantity}</div>
						</div>
						<div class="item-price">Rs. {item.price}</div>
					</div>
				{/each}
			</div>

			<div class="totals">
				<div><span>Subtotal</span><strong>Rs. {order.amount}</strong></div>
				<div><span>Charges</span><strong>Rs. {order.charges}</strong></div>
				<div class="final-total"><span>Total</span><strong>Rs. {order.totalAmount}</strong></div>
			</div>

			<a href="/customer/order/view/{order.orderId}" class={buttonVariants({ variant: 'outline' })}
				>Open Full Order</a
			>
		</section>
	{/if}
</main>

<style>
	.share-root {
		min-height: 100dvh;
		padding: 1rem;
		display: flex;
		align-items: center;
		justify-content: center;
		background:
			radial-gradient(90% 80% at 0% 0%, rgba(255, 177, 66, 0.2), rgba(255, 177, 66, 0)),
			radial-gradient(90% 90% at 100% 100%, rgba(47, 126, 95, 0.22), rgba(47, 126, 95, 0)),
			var(--muted);
	}

	.share-card {
		width: min(700px, 100%);
		padding: 1.1rem;
		border-radius: 14px;
		border: 1px solid var(--border);
		background: var(--background);
		display: flex;
		flex-direction: column;
		gap: 0.8rem;
		box-shadow: 0 15px 35px rgba(25, 55, 39, 0.12);
	}

	.loading-card,
	.error-card {
		text-align: center;
	}

	.eyebrow {
		text-transform: uppercase;
		letter-spacing: 0.12em;
		font-size: 0.72rem;
		color: var(--muted-foreground);
	}

	h1 {
		font-size: clamp(1.6rem, 3.2vw, 2.2rem);
		line-height: 1.1;
		margin: 0;
		color: var(--primary);
	}

	.subline {
		margin: 0;
		color: var(--muted-foreground);
	}

	.status-row {
		display: flex;
		gap: 0.55rem;
		flex-wrap: wrap;
	}

	.pickup-box {
		border: 1px dashed var(--primary);
		border-radius: 10px;
		padding: 0.7rem;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.items {
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
	}

	.item-row {
		display: grid;
		grid-template-columns: 56px 1fr auto;
		gap: 0.6rem;
		align-items: center;
		background: var(--muted);
		border-radius: 10px;
		padding: 0.45rem;
	}

	.item-row img {
		width: 56px;
		height: 56px;
		object-fit: cover;
		border-radius: 8px;
	}

	.item-name {
		font-weight: 600;
	}

	.item-meta {
		font-size: 0.85rem;
		color: var(--muted-foreground);
	}

	.item-price {
		font-weight: 700;
		color: var(--primary);
	}

	.totals {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		border-top: 1px solid var(--border);
		padding-top: 0.7rem;
	}

	.totals > div {
		display: flex;
		justify-content: space-between;
	}

	.final-total {
		font-size: 1.02rem;
	}
</style>
