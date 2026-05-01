<script lang="ts">
    import { page } from '$app/state';
    import { onMount } from 'svelte';
    import * as Table from '$lib/components/ui/table/index.js';
    import Badge from '$lib/components/ui/badge/badge.svelte';
    import Separator from '$lib/components/ui/separator/separator.svelte';
    import {
        getStoreById,
        listStoreCompletedOrdersToday,
        listStoreOrdersToday,
        subscribeDemoStateEvents
    } from '$lib/demo/store';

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

    const storeId = $derived(Number(page.params.storeId ?? '1'));
    let storeName = $state('');
    let allOrders = $state<ConsoleOrder[]>([]);

    const totalOrders = $derived(allOrders.length);
    const completedOrders = $derived(allOrders.filter((order) => order.orderStatus.toLowerCase() === 'completed').length);
    const pendingOrders = $derived(
        allOrders.filter((order) => ['new', 'pending', 'waiting', 'placed'].includes(order.orderStatus.toLowerCase())).length
    );
    const totalRevenue = $derived(
        allOrders
            .filter((order) => order.orderStatus.toLowerCase() === 'completed')
            .reduce((sum, order) => sum + order.totalAmount, 0)
    );

    const recentOrders = $derived(
        [...allOrders]
            .sort((a, b) => (a.orderTime > b.orderTime ? -1 : 1))
            .slice(0, 12)
    );

    const orderData = $derived.by(() => {
        const now = new Date();
        const buckets = Array.from({ length: 12 }, (_, index) => {
            const stamp = new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate(),
                now.getHours() - (11 - index),
                0,
                0,
                0
            );
            return { timeStamp: stamp, completed: 0, failed: 0 };
        });

        for (const order of allOrders) {
            const orderDate = new Date(order.orderTime);
            const hourBucket = buckets.find((bucket) => bucket.timeStamp.getHours() === orderDate.getHours());
            if (!hourBucket) {
                continue;
            }
            const normalized = order.orderStatus.toLowerCase();
            if (normalized === 'completed') {
                hourBucket.completed += 1;
            }
            if (normalized === 'failed' || normalized === 'cancelled') {
                hourBucket.failed += 1;
            }
        }

        return buckets;
    });

    function formatDate(timestamp: string) {
        const date = new Date(timestamp);
        return date.toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    }

    const refresh = () => {
        const resolvedStoreId = storeId;
        storeName = getStoreById(resolvedStoreId)?.storeName ?? `Crevista Store ${resolvedStoreId}`;
        const active = listStoreOrdersToday(resolvedStoreId);
        const completed = listStoreCompletedOrdersToday(resolvedStoreId);
        allOrders = [...active, ...completed];
    };

    onMount(() => {
        refresh();
        return subscribeDemoStateEvents((event) => {
            if (event.type === 'NEW_ORDER' || event.type === 'ORDER_STATUS_UPDATED' || event.type === 'STATE_RESET') {
                refresh();
            }
        });
    });
</script>

<main class="bg-background min-h-screen w-full">
    <header class="flex h-16 shrink-0 items-center gap-2 px-4">
        <h1 class="heading">Dashboard</h1>
        <p class="text-sm text-muted-foreground">{storeName}</p>
    </header>

    <div class="grid grid-cols-1 md:grid-cols-4 gap-3 p-4">
        <div class="stat-card">
            <div class="label">Total Orders</div>
            <div class="value">{totalOrders}</div>
        </div>
        <div class="stat-card">
            <div class="label">Completed</div>
            <div class="value">{completedOrders}</div>
        </div>
        <div class="stat-card">
            <div class="label">Active Queue</div>
            <div class="value">{pendingOrders}</div>
        </div>
        <div class="stat-card">
            <div class="label">Revenue</div>
            <div class="value">INR {totalRevenue.toFixed(2)}</div>
        </div>
    </div>

    <div class="px-4 pb-4">
        <div class="panel">
            <div class="text-lg mb-2">Last 12 Hours Performance</div>
            <!-- Implement line chart here -->
            <div class="flex gap-4 text-xs text-muted-foreground mt-2">
                <span>Primary line: Completed Orders</span>
                <span>Red line: Failed/Cancelled Orders</span>
            </div>
        </div>
    </div>

    <div class="px-4 pb-6">
        <div class="panel">
            <div class="flex items-center justify-between">
                <h2 class="text-lg">Recent Orders</h2>
                <a class="text-sm text-primary" href={`/console/store/${storeId}/manageorders`}>Open queue</a>
            </div>
            <Separator class="my-2 h-0.5 bg-primary" />
            <Table.Root class="bg-background">
                <Table.Header>
                    <Table.Row>
                        <Table.Head class="w-22.5">Order</Table.Head>
                        <Table.Head class="w-27.5 text-center">Status</Table.Head>
                        <Table.Head class="text-center">Time</Table.Head>
                        <Table.Head class="text-right">Amount</Table.Head>
                    </Table.Row>
                </Table.Header>
                <Table.Body>
                    {#if recentOrders.length === 0}
                        <Table.Row>
                            <Table.Cell colspan={4} class="text-center text-muted-foreground">No orders yet for this branch.</Table.Cell>
                        </Table.Row>
                    {:else}
                        {#each recentOrders as order (order.orderId)}
                            <Table.Row>
                                <Table.Cell class="font-medium">#{order.orderId}</Table.Cell>
                                <Table.Cell>
                                    {#if order.orderStatus.toLowerCase() === 'completed'}
                                        <Badge variant="default" class="w-25"><span class="w-full text-center">Completed</span></Badge>
                                    {:else if ['new', 'pending', 'waiting', 'placed'].includes(order.orderStatus.toLowerCase())}
                                        <Badge variant="secondary" class="w-25"><span class="w-full text-center">Pending</span></Badge>
                                    {:else}
                                        <Badge variant="destructive" class="w-25"><span class="w-full text-center">Failed</span></Badge>
                                    {/if}
                                </Table.Cell>
                                <Table.Cell class="text-center">{formatDate(order.orderTime)}</Table.Cell>
                                <Table.Cell class="text-right">INR {order.totalAmount.toFixed(2)}</Table.Cell>
                            </Table.Row>
                        {/each}
                    {/if}
                </Table.Body>
            </Table.Root>
        </div>
    </div>
</main>

<style>
    .heading {
        font-size: 28px;
        font-weight: 400;
    }

    .stat-card {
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
        font-size: 1.35rem;
        font-weight: 600;
    }

    .panel {
        border: 1px solid var(--primary);
        border-radius: 10px;
        padding: 0.9rem;
        background: var(--background);
    }
</style>
