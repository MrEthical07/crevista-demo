<script lang="ts">
    import Separator from "$lib/components/ui/separator/separator.svelte";
    import * as Table from "$lib/components/ui/table/index.js";
    import Badge from "$lib/components/ui/badge/badge.svelte";
	import Button from "$lib/components/ui/button/button.svelte";
    import * as Tabs from "$lib/components/ui/tabs/index.js";
    import * as Dialog from "$lib/components/ui/dialog/index.js";
    import * as Select from "$lib/components/ui/select/index";
    import { toast } from 'svelte-sonner';
    import { onDestroy, onMount } from 'svelte';
    import { startSyntheticOrderFeed, subscribeDemoStateEvents } from '$lib/demo/store';

    let { data } = $props();
    let storeId = $derived(Number(data.storeId ?? 1));

    type Order = {
        orderId: number;
        orderTime: string;
        orderStatus: string;
        totalAmount: number;
        pickupCode: string;
        userMobile: string;
        orderItems: { image: string; name: string; quantity: number }[];
        additionalNotes: string;
    };

    let ordersRaw: Order[] = $state([]);

    let categories = [
        { name: 'All', value: 'all' },
        { name: 'Ready To Pick', value: 'Waiting' },
        { name: 'Preparing', value: 'Pending' },
        { name: 'Completed', value: 'Completed' },
        { name: 'Failed', value: 'Failed' },
        { name: 'New', value: 'New' },
    ];

    let orderCount = $state(0);

    $effect(() => {
        if (!ordersRaw.length && Array.isArray(data.ordersRaw) && data.ordersRaw.length) {
            ordersRaw = data.ordersRaw as Order[];
        }
        if (!orderCount && Number(data.orderCount ?? 0) > 0) {
            orderCount = Number(data.orderCount);
        }
    });
    let selectedCategory = $state('all');

    let manageOrderPanel = $state(false);
    let newOrderPanel = $state(false);

    let newOrderToManage: Order = $state({
        orderId: 0,
        orderTime: '',
        orderStatus: '',
        totalAmount: 0,
        pickupCode: '',
        userMobile: '',
        orderItems: [],
        additionalNotes: ''
    })

    let orderToManage : Order = $state({
        orderId: 0,
        orderTime: '',
        orderStatus: '',
        totalAmount: 0,
        pickupCode: '',
        userMobile: '',
        orderItems: [],
        additionalNotes: ''
    });

    let ordersBeingPrepared = $derived(
        ordersRaw.filter(order => order.orderStatus.toLowerCase()  === 'pending')
    );

    let ordersReadyToPick = $derived(
        ordersRaw.filter(order => order.orderStatus.toLowerCase()  === 'waiting')
    );

    let ordersCompleted = $derived(
        ordersRaw.filter(order => order.orderStatus.toLowerCase()  === 'completed')
    );

    async function updateOrder() {
        try {
            const response = await fetch(`/console/store/${storeId}/manageorders/update`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(orderToManage)
            });
            const payload = await response.json();
            if (!response.ok || payload.status !== 200) {
                toast.error(payload.message ?? 'Failed to update order status');
                return;
            }
            if (payload.messageText) {
                toast.success(payload.messageText);
            }
            ordersRaw = ordersRaw.map((order) =>
                order.orderId === orderToManage.orderId ? { ...orderToManage } : order
            );
        } catch {
            toast.error('Failed to update order status');
        }
    }

    async function acceptOrder() { 
        try {
            const response = await fetch(`/console/store/${storeId}/manageorders/update`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newOrderToManage)
            });
            const payload = await response.json();
            if (!response.ok || payload.status !== 200) {
                toast.error(payload.message ?? 'Failed to accept order');
                return;
            }
            if (payload.messageText) {
                toast.success(payload.messageText);
            }
            ordersRaw = ordersRaw.map((order) =>
                order.orderId === newOrderToManage.orderId ? { ...newOrderToManage } : order
            );
        } catch {
            toast.error('Failed to accept order');
        }
    }

    let orders = $derived(
        selectedCategory === 'all'
        ? ordersRaw.filter(order => order.orderStatus.toLowerCase()  !== 'completed' && order.orderStatus.toLowerCase()  !== 'failed' && order.orderStatus.toLowerCase()  !== 'cancelled')
        : selectedCategory.toLowerCase()  === 'failed' ? ordersRaw.filter(order => order.orderStatus.toLowerCase()  === 'failed' || order.orderStatus.toLowerCase()  === 'cancelled') : ordersRaw.filter(order => order.orderStatus.toLowerCase()  === selectedCategory.toLowerCase() )
    )
    let searchQuery = $state('');
    let filteredOrders = $derived(
        searchQuery
        ? ordersRaw.filter(order => order.orderId.toString().includes(searchQuery) || order.pickupCode.includes(searchQuery))
        : orders
    )

    function formatDate(timestamp: string) {
        const date = new Date(timestamp);
        return date.toLocaleString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
        }).replace(',', ' At').replace('am', 'AM').replace('pm', 'PM').replace('/', '-');
    }


	let stopSyntheticFeed: (() => void) | null = null;
	let unsubscribeDemoEvents: (() => void) | null = null;

    onMount(() => {
        stopSyntheticFeed = startSyntheticOrderFeed(storeId, 55000);
        unsubscribeDemoEvents = subscribeDemoStateEvents((event) => {
            if (event.type === 'NEW_ORDER' || event.type === 'ORDER_STATUS_UPDATED' || event.type === 'STATE_RESET') {
                if (event.type === 'NEW_ORDER') {
                    toast.success('A new order has been placed in live demo sync.');
                }
                window.location.reload();
            }
        });
    });

    onDestroy(() => {
		stopSyntheticFeed?.();
		unsubscribeDemoEvents?.();
	});
</script>

<main class="bg-background" >
    <header class="flex h-16 shrink-0 items-center gap-2 pt-2 px-4">
        <h1 class="heading">Manage Orders</h1>
    </header>

    <div class="container bg-sidebar-accent rounded-lg w-full h-full p-4">
        <div class="stats flex flex-col gap-3 pb-4">
            <!-- <div class="stat-heading">
                Current Statistics
            </div> -->
            <div class="item-row flex flex-row justify-between h-200px gap-3">
                <div class="item-stat">
                    <div class="stat-heading flex flex-row justify-between items-center">
                        <div class="stat-head-txt">
                            Total Orders Today
                        </div>
                        <div class="svg">
                            <svg xmlns="http://www.w3.org/2000/svg" class="item-svg" enable-background="new 0 0 35 35" viewBox="0 0 35 35" id="order">
                                <path d="M27.44,32.75H7.57a5.32,5.32,0,0,1-5.32-5.32V7.56A5.32,5.32,0,0,1,7.57,2.25H27.44a5.31,5.31,0,0,1,5.31,5.31V27.43A5.32,5.32,0,0,1,27.44,32.75ZM7.57,4.75A2.81,2.81,0,0,0,4.75,7.56V27.43a2.82,2.82,0,0,0,2.82,2.82H27.44a2.81,2.81,0,0,0,2.81-2.82V7.56a2.81,2.81,0,0,0-2.81-2.81Z"></path>
                                <path d="M13.52 18.75a2.42 2.42 0 0 1-1-.22 2.49 2.49 0 0 1-1.46-2.29V3.5a1.25 1.25 0 0 1 2.5 0V16.24l2.35-2.08a2.41 2.41 0 0 1 3.21 0l2.41 2.09L21.45 3.5a1.25 1.25 0 0 1 2.5 0V16.24a2.49 2.49 0 0 1-1.46 2.29 2.41 2.41 0 0 1-2.61-.39L17.5 16.08l-2.38 2.07A2.41 2.41 0 0 1 13.52 18.75zm3.94-2.7zm.09 0zM19 26.57h-9a1.25 1.25 0 1 1 0-2.5h9a1.25 1.25 0 0 1 0 2.5z"></path>
                              </svg>
                        </div> 
                    </div>
                    <div class="stat-value">
                        {orderCount}
                    </div>
                </div>
                <div class="item-stat ">
                    <div class="stat-heading flex flex-row justify-between items-center">
                        <div class="stat-head-txt">
                            Orders Being Prepared
                        </div>
                        <div class="svg">
                            <svg xmlns="http://www.w3.org/2000/svg" class="item-svg" enable-background="new 0 0 48 48" viewBox="0 0 48 48" id="cooking">
                                <path fill-rule="evenodd" d="M31.34 19H10c-.8 0-1.56.32-2.12.88S7 21.21 7 22a3.015 3.015 0 0 0 2 2.83v1.23H7.11C5.42 26.06 4 27.5 4 29.29c.03 1.78 1.45 3.2 3.13 3.19H9v4.98c0 3.6 2.9 6.54 6.4 6.54h17.2c3.5 0 6.4-2.95 6.4-6.54v-4.98h1.91c1.68-.01 3.09-1.45 3.09-3.23 0-.03 0 .03 0 0-.03-1.75-1.43-3.24-3.09-3.25H39v-1.17A3.01 3.01 0 0 0 41 22c0-.79-.32-1.56-.88-2.12S38.79 19 38 19h-1.3l3.04-6.85c.63-1.4.06-3.1-1.25-3.82h-.01c-.4-.22-.85-.33-1.31-.33-1.19 0-2.27.77-2.68 1.94L31.34 19ZM11 25v12.46c0 2.49 1.98 4.54 4.4 4.54h17.2c2.42 0 4.4-2.06 4.4-4.54V25H11Zm1 8v3.99c0 1.06.42 2.09 1.18 2.84a4.02 4.02 0 0 0 2.84 1.18h1.99c.55 0 1-.45 1-1s-.45-1-1-1h-1.99c-.53 0-1.05-.21-1.42-.59-.38-.38-.59-.89-.59-1.42v-3.99c0-.55-.45-1-1-1s-1 .45-1 1Zm16-6c0-.55-.45-1-1-1h-6c-.55 0-1 .45-1 1v3c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-3Zm11 1h1.9c.61 0 1.09.61 1.1 1.25 0 .65-.48 1.22-1.1 1.23H39V28ZM9 30.47H7.12c-.62 0-1.1-.55-1.12-1.19 0-.66.49-1.23 1.11-1.23H9v2.42ZM26 28v1h-4v-1h4Zm12-5H10c-.27 0-.52-.11-.71-.29C9.1 22.52 9 22.27 9 22s.11-.52.29-.71A.99.99 0 0 1 10 21h28c.27 0 .52.11.71.29.19.19.29.44.29.71s-.11.52-.29.71A.99.99 0 0 1 38 23Zm-3.49-4 3.4-7.67c.2-.46.05-1.01-.38-1.25a.768.768 0 0 0-.36-.09c-.36 0-.67.25-.8.6l-2.92 8.4h1.06ZM23.56 4.1s-2.06 1.04-2.48 2.92c-.27 1.2.04 2.84 2.27 4.74 1.37 1.16 1.78 2.05 1.61 2.78-.23 1.03-1.41 1.56-1.41 1.56a1 1 0 0 0-.46 1.34 1 1 0 0 0 1.34.46s2.06-1.04 2.48-2.92c.27-1.2-.04-2.85-2.27-4.74-1.37-1.16-1.78-2.04-1.61-2.78.23-1.03 1.4-1.55 1.4-1.55a1 1 0 0 0 .46-1.34 1 1 0 0 0-1.34-.46Zm6.01 2.03s-1.34.77-1.62 2.17c-.17.87 0 2.04 1.4 3.41.69.67.92 1.18.84 1.61-.1.53-.63.81-.63.81a1 1 0 0 0 .98 1.74s1.34-.77 1.61-2.18c.17-.87 0-2.04-1.4-3.41-.68-.67-.92-1.18-.84-1.6.1-.53.63-.81.63-.81.48-.27.65-.88.39-1.36-.27-.48-.88-.65-1.36-.39Zm-12.18.01s-1.3.76-1.56 2.17c-.16.86.01 2.03 1.35 3.39.66.68.89 1.2.81 1.63-.1.53-.6.81-.6.81-.48.28-.64.89-.36 1.37.28.48.89.64 1.37.36 0 0 1.3-.77 1.56-2.18.16-.86-.01-2.03-1.35-3.39-.66-.68-.89-1.2-.81-1.62.1-.53.6-.81.6-.81.48-.28.64-.89.36-1.37a.998.998 0 0 0-1.37-.36Z"></path>
                              </svg> 
                        </div> 
                    </div>
                    <div class="stat-value">
                        {ordersBeingPrepared.length}
                    </div>
                </div>
                <div class="item-stat ">
                    <div class="stat-heading flex flex-row justify-between items-center">
                        <div class="stat-head-txt">
                            Orders Ready To Pick
                        </div>
                        <div class="svg">
                            <svg xmlns="http://www.w3.org/2000/svg" class="item-svg" enable-background="new 0 0 64 64" viewBox="0 0 64 64" id="Delivery">
                                <path fill="#4ade80" d="M4.422,34.422l16.164,16.164c0.552,0.686,0.555,1.944,0,2.828l-8,8
                                      C12.211,61.789,11.702,62,11.172,62H4c-1.105,0-2-0.895-2-3.043V35.425C2,34.161,3.528,33.528,4.422,34.422z" class="colorf4b2b0 svgShape"></path>
                                <rect width="26" height="15" x="25" y="2" fill="#4ade80" class="colorf4b2b0 svgShape"></rect>
                                <g fill="#000000" class="color000000 svgShape">
                                  <path fill="#40b36a" d="M61.214,31.527c-1.131-0.677-2.5-0.706-3.698-0.059L56,32.371V17c0-0.553-0.448-1-1-1h-3V2
                                      c0-0.553-0.448-1-1-1H25c-0.552,0-1,0.447-1,1v14h-3c-0.552,0-1,0.447-1,1v11.157c-1.086,0.158-2.161,0.429-3.202,0.846
                                      c-0.062,0.025-0.123,0.057-0.179,0.094c-1.534,1.012-3.061,2.023-4.587,3.036c-1.508,1-3.017,2-4.533,3L6.864,35.45l-1.735-1.735
                                      C4.434,33.021,3.4,32.813,2.493,33.19C1.586,33.566,1,34.443,1,35.425v23.532C1,61.938,2.55,63,4,63h7.171
                                      c0.801,0,1.555-0.312,2.122-0.879l8-8c0.053-0.053,0.1-0.111,0.14-0.175c0.785-1.25,0.756-2.964-0.068-3.987
                                      c-0.022-0.028-0.046-0.055-0.072-0.08l-2.875-2.875l2.993-2.96h25.172c3.118-0.011,6.12-0.876,8.679-2.501l6.026-3.794
                                      C62.36,37.075,63,35.921,63,34.661C63,33.366,62.333,32.194,61.214,31.527z M26,3h24v13H26V3z M33,18h10v4H33V18z M22,18h9v5
                                      c0,0.553,0.448,1,1,1h12c0.552,0,1-0.447,1-1v-5h9v15.549c-2.483,1.418-5.318,2.05-8.121,1.816C45.95,35.087,46,34.8,46,34.5
                                      c0-1.93-1.57-3.5-3.5-3.5H32.193l-4.991-1.997c-1.677-0.671-3.439-1.006-5.202-1.006V18z M19.789,52.797l-7.91,7.91
                                      C11.69,60.896,11.438,61,11.171,61H4c-0.902,0-1-1.429-1-2.043V35.425c0-0.243,0.162-0.347,0.258-0.387
                                      c0.042-0.018,0.102-0.035,0.17-0.035c0.088,0,0.189,0.029,0.286,0.126l16.117,16.116C20.051,51.563,20.074,52.268,19.789,52.797z
                                       M60.223,36.056l-6.03,3.797c-2.244,1.424-4.877,2.183-7.614,2.191H21c-0.263,0-0.516,0.104-0.703,0.289l-3.293,3.257l-8.649-8.649
                                      l0.093-0.046c0.036-0.018,0.07-0.038,0.103-0.06c1.534-1.012,3.061-2.023,4.587-3.036c1.496-0.991,2.993-1.983,4.496-2.976
                                      c2.851-1.113,5.98-1.101,8.825,0.037l5.17,2.068C31.747,32.976,31.873,33,32,33h10.5c0.827,0,1.5,0.673,1.5,1.5S43.327,36,42.5,36
                                      L32,35.999v2L42.5,38c0.819,0,1.564-0.295,2.161-0.768c3.628,0.548,7.371-0.177,10.571-2.075l3.27-1.948
                                      c0.535-0.287,1.166-0.275,1.687,0.036C60.705,33.552,61,34.068,61,34.661C61,35.229,60.71,35.75,60.223,36.056z" class="colorb3404a svgShape"></path>
                                </g>
                              </svg>   
                        </div> 
                    </div>
                    <div class="stat-value">
                        {ordersReadyToPick.length}
                    </div>
                </div>
                <div class="item-stat ">
                    <div class="stat-heading flex flex-row justify-between items-center">
                        <div class="stat-head-txt">
                            Completed Orders
                        </div>
                        <div class="svg">
                            <svg xmlns="http://www.w3.org/2000/svg" class="item-svg" enable-background="new 0 0 64 64" viewBox="0 0 64 64" id="completed">
                                <path d="M28.75,55.5a23.5,23.5,0,1,1,14-42.38,2,2,0,0,1-2.38,3.21A19.51,19.51,0,1,0,48.25,32,19.65,19.65,0,0,0,48,28.93a2,2,0,1,1,4-.62A23.85,23.85,0,0,1,52.25,32,23.52,23.52,0,0,1,28.75,55.5Z"></path>
                                <path d="M31.25,39.5a2,2,0,0,1-1.41-.59l-9.5-9.5a2,2,0,0,1,2.82-2.82l8.09,8.08L55.34,10.59a2,2,0,0,1,2.82,2.82l-25.5,25.5A2,2,0,0,1,31.25,39.5Z"></path>
                              </svg>
                        </div> 
                    </div>
                    <div class="stat-value">
                        {ordersCompleted.length}
                    </div>
                </div>

            </div>
        </div>
        <Separator/>
        <div class="order-table flex flex-col gap-2 pt-4">
            <div class="order-table-heading">
                Orders:
            </div>
            <Tabs.Root value={selectedCategory} class="w-full">
                        <Tabs.List class="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                                {#each categories as category (category.value)}
                    <Tabs.Trigger class="border" value={category.value} onclick={() => { selectedCategory = category.value }}>{category.name}</Tabs.Trigger>
                {/each}
              </Tabs.List>
            </Tabs.Root>
            <div class="search flex flex-row items-center">
                <svg class="search-svg" xmlns="http://www.w3.org/2000/svg" xml:space="preserve" viewBox="0 0 96 96" id="Search">
                    <switch>
                      <g fill="var(--primary)" class="color000000 svgShape">
                        <path d="M90.829 85.172 68.128 62.471A35.846 35.846 0 0 0 76 40C76 20.118 59.883 4 40 4 20.118 4 4 20.118 4 40s16.118 36 36 36c8.5 0 16.312-2.946 22.471-7.873l22.701 22.701A3.988 3.988 0 0 0 88 92a4 4 0 0 0 2.829-6.828zM40 68c-15.464 0-28-12.536-28-28s12.536-28 28-28c15.465 0 28 12.536 28 28S55.465 68 40 68z" fill="var(--primary)" class="color000000 svgShape"></path>
                      </g>
                    </switch>
                </svg>
                <input
                    type="text"
                    placeholder="Search using order id or pickup code..."
                    class="search-bar"
                    bind:value={searchQuery}
                />
            </div>
            <div class="table overflow-x-auto">
                <Table.Root class="bg-background rounded-lg">
                    <Table.Header>
                        <Table.Row>
                        <Table.Head class="w-22.5">Sr No</Table.Head>
                        <Table.Head class="w-22.5 text-center">Order Id</Table.Head>
                        <Table.Head class="w-41.25 text-center">Order Status</Table.Head>
                        <Table.Head class="w-46.25 text-center">Order Items</Table.Head>
                        <Table.Head class="w-36.25 text-center">No. of Items</Table.Head>
                        <Table.Head class="w-46.25 text-center">Date and Time</Table.Head>
                        <Table.Head class="w-28.75 text-center">Pickup Code</Table.Head>
                        <Table.Head class="w-46.25 text-center">User Mobile</Table.Head>
                        <Table.Head class="text-center">Amount</Table.Head>
                        <Table.Head class="w-31.25 text-center">Manage</Table.Head>
                        </Table.Row>
                    </Table.Header>
                    <Table.Body>

                        {#if !searchQuery}
                            {#each orders as order, i (i)}
                            <Table.Row>
                                <Table.Cell class="font-medium">{i+1}</Table.Cell>
                                <Table.Cell class="font-medium text-center">#{order.orderId}</Table.Cell>
                                <Table.Cell class="w-41.25">
                                    {#if order.orderStatus.toLowerCase() == "completed"}
                                    <Badge variant="outline" class="w-41.25 border-green-500">
                                        <span class="w-full text-center border-green-500 text-green-500">Completed</span>
                                    </Badge>
                                    {:else if order.orderStatus.toLowerCase()  == "pending"}
                                    <Badge variant="outline" class="w-41.25">
                                        <span class="w-full text-center">Order being prepared</span>
                                    </Badge>
                                    {:else if order.orderStatus.toLowerCase()  == "waiting"}
                                    <Badge variant="outline" class="w-41.25 border-yellow-500">
                                        <span class="w-full text-center text-yellow-500">Ready To Pick</span>
                                    </Badge>
                                    {:else if order.orderStatus.toLowerCase()  == "new"}
                                    <Badge variant="outline" class="w-41.25 border-blue-500">
                                        <span class="w-full text-center text-blue-500">New Order</span>
                                    </Badge>
                                    {:else}
                                    <Badge variant="outline" class="w-41.25 border-destructive">
                                        <span class="w-full text-center text-destructive">Failed</span>
                                    </Badge>
                                    {/if}
                                </Table.Cell>
                                <Table.Cell class="w-46.25 font-medium text-center">
                                    <span class="orderItemCol">
                                        {#each order.orderItems as item, itemIndex (`${item.name}-${itemIndex}`)}
                                            <span class="orderItemName">{item.name}</span> x <span>{item.quantity}</span><br>
                                        {/each}
                                    </span>
                                </Table.Cell>
                                <Table.Cell class="font-medium text-center">{order.orderItems.length}</Table.Cell>
                                <Table.Cell class="w-31.25 text-center">{formatDate(order.orderTime)}</Table.Cell>
                                <Table.Cell class="font-medium text-center">{order.pickupCode}</Table.Cell>
                                <Table.Cell class="font-medium text-center">{order.userMobile}</Table.Cell>
                                <Table.Cell class="text-right">{order.totalAmount}</Table.Cell>
                                <Table.Cell class="text-center w-31.25">
                                    {#if order.orderStatus.toLowerCase()  == "new"}
                                        <Button onclick={() => {newOrderToManage = {...order}, newOrderPanel === true ? newOrderPanel = false : newOrderPanel = true}} variant="ghost" class="w-31.25 flex gap-0 flex-row"><span class="font-medium text-primary underline">Manage Now</span>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right"><path d="m9 18 6-6-6-6"/></svg>
                                        </Button>
                                    {:else}
                                        <Button onclick={() => {orderToManage = {...order}, manageOrderPanel === true ? manageOrderPanel = false : manageOrderPanel = true}} variant="ghost" class="w-31.25 flex gap-0 flex-row"><span class="font-medium text-primary underline">Manage Now</span>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right"><path d="m9 18 6-6-6-6"/></svg>
                                        </Button>
                                    {/if}
                                </Table.Cell>
                            </Table.Row>
                            {/each}
                        {:else if searchQuery && filteredOrders.length > 0}
                            {#each filteredOrders as order, i (i)}
                                <Table.Row>
                                    <Table.Cell class="font-medium">{i+1}</Table.Cell>
                                    <Table.Cell class="font-medium text-center">#{order.orderId}</Table.Cell>
                                    <Table.Cell class="w-36.25">
                                        {#if order.orderStatus.toLowerCase()  == "completed"}
                                        <Badge variant="outline" class="w-36.25 border-green-500">
                                            <span class="w-full text-center border-green-500">Completed</span>
                                        </Badge>
                                        {:else if order.orderStatus.toLowerCase()  == "pending"}
                                        <Badge variant="outline" class="w-36.25">
                                            <span class="w-full text-center">Order being prepared</span>
                                        </Badge>
                                        {:else if order.orderStatus.toLowerCase()  == "waiting"}
                                        <Badge variant="outline" class="w-36.25 border-yellow-500">
                                            <span class="w-full text-center text-yellow-500">Ready To Pick</span>
                                        </Badge>
                                        {:else}
                                        <Badge variant="outline" class="w-36.25 border-destructive">
                                            <span class="w-full text-center text-destructive">{order.orderStatus}</span>
                                        </Badge>
                                        {/if}
                                    </Table.Cell>
                                    <Table.Cell class="w-46.25 font-medium text-center">
                                        <span class="orderItemCol">
                                            {#each order.orderItems as item, itemIndex (`${item.name}-${itemIndex}`)}
                                                <span class="orderItemName">{item.name}</span> x <span>{item.quantity}</span><br>
                                            {/each}
                                        </span>
                                    </Table.Cell>
                                    <Table.Cell class="font-medium text-center">{order.orderItems.length}</Table.Cell>
                                    <Table.Cell class="w-31.25 text-center">{formatDate(order.orderTime)}</Table.Cell>
                                    <Table.Cell class="font-medium text-center">{order.pickupCode}</Table.Cell>
                                    <Table.Cell class="font-medium text-center">{order.userMobile}</Table.Cell>
                                    <Table.Cell class="text-right">{order.totalAmount}</Table.Cell>
                                    <Table.Cell class="text-center w-31.25">
                                        <Button variant="ghost" class="w-31.25 flex gap-0 flex-row"><span class="font-medium text-primary underline">Manage Now</span>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right"><path d="m9 18 6-6-6-6"/></svg>
                                        </Button>
                                    </Table.Cell>
                                </Table.Row>
                            {/each}
                        {/if}
                    </Table.Body>
                    </Table.Root>
                    {#if searchQuery && filteredOrders.length == 0}
                        <div class="w-full text-center text-muted-foreground p-2 pt-4">
                            No order found for orderId "{searchQuery}"
                        </div>
                    {:else if orders.length == 0}
                        <div class="w-full text-center text-muted-foreground p-2 pt-4">
                            No orders found
                        </div>
                    {/if}
            </div>
        </div>
    </div>

    
    <Dialog.Root open={manageOrderPanel}>
        <Dialog.Content class="w-full max-w-125 rounded-lg">
          <Dialog.Header>
            <Dialog.Title class="text-[22px]">Manage Order #{orderToManage.orderId}<br>Status: {orderToManage.orderStatus.toLowerCase()  === "waiting" ? "Ready For Pickup" : orderToManage.orderStatus }</Dialog.Title>
            <Dialog.Description>
                Modify order here. Click update when you are done.
            </Dialog.Description>
          </Dialog.Header>
                <div class="pickup-details bg-background rounded-lg flex flex-col gap-2 p-2 border-2 ">
                    <div class="order-details-sec flex flex-row justify-between">
                        <div class="pickup-metric">
                            Order Id:
                        </div>
                        <div class="pickup-value">
                            #{orderToManage.orderId}
                        </div>
                    </div>
                    <div class="order-details-sec flex flex-row justify-between">
                        <div class="pickup-metric text-primary">
                            Pickup Code:
                        </div>
                        <div class="pickup-value text-primary">
                            {orderToManage.pickupCode}
                        </div>
                    </div>
                    <div class="order-details-sec flex flex-row justify-between">
                        <div class="pickup-metric">
                            User Phone Number:
                        </div>
                        <div class="pickup-value">
                            {orderToManage.userMobile}
                        </div>
                    </div>
                    <div class="order-details-sec flex flex-row justify-between">
                        <div class="pickup-metric">
                            Ordered At:
                        </div>
                        <div class="pickup-value">
                            {formatDate(orderToManage.orderTime)}
                        </div>
                    </div>
                </div>
                <div class="order-item-list flex flex-col gap-1 p-2 border-2 rounded-lg">
                    <div class="order-item flex flex-row justify-between">
                        <div class="order-item-name font-bold">
                            Order Items:
                        </div>
                    </div>
                    {#each orderToManage.orderItems as item, itemIndex (`${item.name}-${itemIndex}`)}
                        <div class="order-item flex flex-row justify-start gap-2 items-center">
                            <img src="{item.image}" class="item-img h-7.5 rounded-lg" alt="">
                            <div class="order-item-info flex flex-row justify-between w-full">
                                <div class="order-item-name">
                                    {item.name}
                                </div>
                                <div class="order-item-quantity">
                                    x{item.quantity}
                                </div>
                            </div>
                        </div>
                    {/each}
                </div>
                    <div class="additional-notes flex flex-col justify-between border-2 rounded-lg p-2 items-left">
                        <div class="additional-notes-metric">
                            Additional Notes:
                        </div>
                        <div class="additional-notes-value w-full text-left text-sm text-muted-foreground">
                            {orderToManage.additionalNotes}
                        </div>
                    </div>
            <div class="order-manage">
                <div class="order-manage-sec flex flex-row justify-between border-2 rounded-lg p-2 items-center">
                    <div class="order-manage-metric">
                        Change Order Status To:
                    </div>
                    <div class="order-manage-value">
                        <Select.Root type="single" name="store" bind:value={orderToManage.orderStatus}>
                            <Select.Trigger class="w-full relative left-[50%] translate-x-[-50%]">
                              {orderToManage.orderStatus}
                            </Select.Trigger>
                            <Select.Content>
                              <Select.Group>
                                <Select.GroupHeading>Stores</Select.GroupHeading>
                                  <Select.Item value="Pending" label= "Pending" />
                                  <Select.Item value="Waiting" label= "Ready for Pickup" />
                                  <Select.Item value="Completed" label= "Completed" />
                                  <Select.Item value="Cancelled" label="Cancelled" />
                              </Select.Group>
                            </Select.Content>
                          </Select.Root>
                    </div>
                </div>
            </div>
          <Dialog.Footer>
            <Button variant="outline" onclick={() => manageOrderPanel = false} type="submit">Cancel</Button>
            <Button type="submit" onclick={() => {manageOrderPanel = false, updateOrder()}}>Update</Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>

      
    <Dialog.Root open={newOrderPanel}>
        <Dialog.Content class="w-full max-w-125 rounded-lg">
          <Dialog.Header>
            <Dialog.Title class="text-[22px] ">Manage Order #{newOrderToManage.orderId}<br>Status: <span class="text-primary">New order</span> </Dialog.Title>
            <Dialog.Description>
                Accept the order by pressing accept.
            </Dialog.Description>
          </Dialog.Header>
                <div class="pickup-details bg-background rounded-lg flex flex-col gap-2 p-2 border-2 ">
                    <div class="order-details-sec flex flex-row justify-between">
                        <div class="pickup-metric">
                            Order Id:
                        </div>
                        <div class="pickup-value">
                            #{newOrderToManage.orderId}
                        </div>
                    </div>
                    <div class="order-details-sec flex flex-row justify-between">
                        <div class="pickup-metric text-primary">
                            Pickup Code:
                        </div>
                        <div class="pickup-value text-primary">
                            {newOrderToManage.pickupCode}
                        </div>
                    </div>
                    <div class="order-details-sec flex flex-row justify-between">
                        <div class="pickup-metric">
                            User Phone Number:
                        </div>
                        <div class="pickup-value">
                            {newOrderToManage.userMobile}
                        </div>
                    </div>
                    <div class="order-details-sec flex flex-row justify-between">
                        <div class="pickup-metric">
                            Ordered At:
                        </div>
                        <div class="pickup-value">
                            {formatDate(newOrderToManage.orderTime)}
                        </div>
                    </div>
                </div>
                <div class="order-item-list flex flex-col gap-1 p-2 border-2 rounded-lg">
                    <div class="order-item flex flex-row justify-between">
                        <div class="order-item-name font-bold">
                            Order Items:
                        </div>
                    </div>
                    {#each newOrderToManage.orderItems as item, itemIndex (`${item.name}-${itemIndex}`)}
                        <div class="order-item flex flex-row justify-start gap-2 items-center">
                            <img src="{item.image}" class="item-img h-7.5 rounded-lg" alt="">
                            <div class="order-item-info flex flex-row justify-between w-full">
                                <div class="order-item-name">
                                    {item.name}
                                </div>
                                <div class="order-item-quantity">
                                    x{item.quantity}
                                </div>
                            </div>
                        </div>
                    {/each}
                </div>
                    <div class="additional-notes flex flex-col justify-between border-2 rounded-lg p-2 items-left">
                        <div class="additional-notes-metric">
                            Additional Notes:
                        </div>
                        <div class="additional-notes-value w-full text-left text-sm text-muted-foreground">
                            {newOrderToManage.additionalNotes}
                        </div>
                    </div>
                <div class="order-manage">
                    <div class="order-manage-metric text-muted-foreground">
                        By pressing accept the order status will change to pending (Order being prepared). You can change the order status later by clicking on the manage now button.
                    </div>
                </div>
          <Dialog.Footer>
            <!-- <Button variant="outline" onclick={() => {newOrderToManage.orderStatus = 'Cancelled', newOrderPanel = false, acceptOrder()}} type="submit">Cancel Order</Button> -->
            <Button type="submit" onclick={() => {newOrderToManage.orderStatus = 'Pending', newOrderPanel = false, acceptOrder()}}>Accept Order</Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>


</main>

<style>

    .item-img {
        height: 30px;
        width: 30px;
        max-width: 30px;
        min-width: 30px;
    }

    .order-item-list{
        width: 100%;
        height: 100%;
        max-height: 150px;
        overflow: auto;
    }

    .additional-notes-value{
        width: 100%;
        height: 100%;
        max-height: 70px;
        overflow: auto;
    }
    .additional-notes-value::-webkit-scrollbar {
        width: 5px;
        height: 5px;
    }

    .additional-notes-value::-webkit-scrollbar-track {
        background-color: var(--background);
        border-radius: var(--radius);
    }

    .additional-notes-value::-webkit-scrollbar-thumb {
        background-color: var(--muted-foreground);
        border-radius: var(--radius);
    }

    .order-item-list::-webkit-scrollbar {
        width: 5px;
        height: 5px;
    }

    .order-item-list::-webkit-scrollbar-track {
        background-color: var(--background);
        border-radius: var(--radius);
    }

    .order-item-list::-webkit-scrollbar-thumb {
        background-color: var(--muted-foreground);
        border-radius: var(--radius);
    }

    .search{
        background-color: var(--accent);
        border: 2px solid var(--background);
        border-radius: var(--radius);
        width: 100%;
    }

    .search-bar{
        height: 40px;
        width: 100%;
        border-radius: var(--radius);
        background-color: var(--accent);
        padding-left: 20px;
        font-size: 16px;
        color: var(--foreground);
    }

    .search-bar::placeholder{
        color: var(--muted-foreground);
    }

    .search-bar:focus{
        outline: none;
        background-color: var(--background);
    }

    .search:has(.search-bar:focus) {
        background-color: var(--background);
        border: 2px solid var(--primary);
    }


    .search-svg{
        height: 35px;
        width: 35px;
        position: relative;
        left: 10px;
    }

    .orderItemCol{
        display: -webkit-box;
        -webkit-line-clamp: 2; /* Maximum 2 lines */
        line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: normal;
    }

    .orderItemName{
        max-width: 140px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .container{
        width: 100%;
        height: fit-content;
        position: relative;
        top: 10px;
    }

    .stat-heading,
    .order-table-heading{
        font-size: 24px;
        font-weight: 400;
    }

    .item-stat:hover{
        scale: 1.02;
    }

    .item-stat{
        transition: all 0.2s ease-in-out;
        width: 100%;
        padding-bottom: 1rem;
        padding-top: 0.5rem;
        background-color: var(--background);
        border-radius: var(--radius);
        height: 110px;
        padding-left: 1rem;
        padding-right: 1rem;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 0.25rem;
        border: 1px solid var(--primary);
    }
    .stat-value{
        width: 100%;
        font-size: 30px;
        font-weight: 500;
        color: var(--foreground);
    }

    @media only screen and (max-width: 1400px) {
        .stat-value{
            font-size: 25px;
        }
    }

    .stat-head-txt{
        font-size: 18px;
        font-weight: 400;
        color: var(--foreground);
        line-height: 100%;
    }

    .item-svg{
        height: 50px;
        width: 50px;
        color: var(--primary);
        fill: var(--primary);
        
    }

    .heading{
        font-size: 28px;
        font-weight: 400;
    }
</style>