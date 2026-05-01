<script lang="ts">
    import * as Table from '$lib/components/ui/table/index.js';
    import Separator from '$lib/components/ui/separator/separator.svelte';

    type ConsoleOrder = {
        orderId: number;
        orderTime: string;
        orderStatus: string;
        totalAmount: number;
        pickupCode: string;
        userMobile: string;
        orderItems: { image: string; name: string; quantity: number }[];
        additionalNotes: string;
    };

    let { data } = $props();

    let storeName: string = $derived(data.storeName ?? '');
    let orders: ConsoleOrder[] = $derived(data.orders ?? []);
    let latestMessages: { type: string; recipient: string; text: string; createdAt: string }[] = $derived(data.latestMessages ?? []);

    const averageOrderValue = $derived(
        orders.length ? orders.reduce((sum, order) => sum + order.totalAmount, 0) / orders.length : 0
    );

    const failedOrders = $derived(
        orders.filter((order) => ['failed', 'cancelled'].includes(order.orderStatus.toLowerCase())).length
    );

    const completionRate = $derived.by(() => {
        if (!orders.length) {
            return 0;
        }
        const completed = orders.filter((order) => order.orderStatus.toLowerCase() === 'completed').length;
        return (completed / orders.length) * 100;
    });

    const topItems = $derived.by(() => {
        const map: Record<string, { name: string; qty: number; revenue: number }> = {};
        for (const order of orders) {
            for (const item of order.orderItems) {
                const existing = map[item.name] ?? { name: item.name, qty: 0, revenue: 0 };
                existing.qty += item.quantity;
                existing.revenue += (order.totalAmount / Math.max(order.orderItems.length, 1)) * item.quantity;
                map[item.name] = existing;
            }
        }
        return Object.values(map).sort((a, b) => b.qty - a.qty).slice(0, 8);
    });

    function formatDate(value: string) {
        return new Date(value).toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    }
</script>

<main class="bg-background min-h-screen">
    <header class="flex h-16 shrink-0 items-center gap-2 px-4">
        <h1 class="heading">Analytics</h1>
        <p class="text-sm text-muted-foreground">{storeName}</p>
    </header>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-3 p-4">
        <div class="metric">
            <div class="label">Average Order Value</div>
            <div class="value">INR {averageOrderValue.toFixed(2)}</div>
        </div>
        <div class="metric">
            <div class="label">Completion Rate</div>
            <div class="value">{completionRate.toFixed(1)}%</div>
        </div>
        <div class="metric">
            <div class="label">Failed/Cancelled</div>
            <div class="value">{failedOrders}</div>
        </div>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-2 gap-4 px-4 pb-6">
        <div class="panel">
            <h2 class="text-lg">Top Selling Items</h2>
            <Separator class="my-2 h-0.5 bg-primary" />
            <Table.Root>
                <Table.Header>
                    <Table.Row>
                        <Table.Head>Item</Table.Head>
                        <Table.Head class="text-right">Qty</Table.Head>
                        <Table.Head class="text-right">Est. Revenue</Table.Head>
                    </Table.Row>
                </Table.Header>
                <Table.Body>
                    {#if topItems.length === 0}
                        <Table.Row>
                            <Table.Cell colspan={3} class="text-center text-muted-foreground">No item sales yet.</Table.Cell>
                        </Table.Row>
                    {:else}
                        {#each topItems as item (item.name)}
                            <Table.Row>
                                <Table.Cell>{item.name}</Table.Cell>
                                <Table.Cell class="text-right">{item.qty}</Table.Cell>
                                <Table.Cell class="text-right">INR {item.revenue.toFixed(2)}</Table.Cell>
                            </Table.Row>
                        {/each}
                    {/if}
                </Table.Body>
            </Table.Root>
        </div>

        <div class="panel">
            <h2 class="text-lg">Recent Message Activity</h2>
            <Separator class="my-2 h-0.5 bg-primary" />
            <div class="space-y-2">
                {#if latestMessages.length === 0}
                    <p class="text-sm text-muted-foreground">No messages yet.</p>
                {:else}
                    {#each latestMessages as msg (msg.createdAt + msg.recipient)}
                        <div class="msg">
                            <div class="flex justify-between gap-2">
                                <div class="font-medium capitalize">{msg.type.replaceAll('_', ' ')}</div>
                                <div class="text-xs text-muted-foreground">{formatDate(msg.createdAt)}</div>
                            </div>
                            <div class="text-xs text-muted-foreground">To: {msg.recipient}</div>
                            <div class="text-sm">{msg.text}</div>
                        </div>
                    {/each}
                {/if}
            </div>
        </div>
    </div>
</main>

<style>
    .heading {
        font-size: 28px;
        font-weight: 400;
    }

    .metric {
        border: 1px solid var(--primary);
        border-radius: 10px;
        padding: 0.9rem;
        background: var(--background);
    }

    .label {
        font-size: 0.82rem;
        color: var(--muted-foreground);
    }

    .value {
        font-size: 1.3rem;
        font-weight: 600;
    }

    .panel {
        border: 1px solid var(--primary);
        border-radius: 10px;
        padding: 0.9rem;
        background: var(--background);
    }

    .msg {
        border: 1px solid var(--border);
        border-radius: 8px;
        padding: 0.65rem;
    }
</style>
