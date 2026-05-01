<script lang="ts">
    import Sidebar from '$lib/components/customer/sidebar.svelte';
    import { Badge } from "$lib/components/ui/badge/index";
    import * as Select from "$lib/components/ui/select/index.js";

    let { data } = $props();

    let value = $state('No Sort');
    const values = [
        { value: "price-asc", label: "Price: Low to High", criteria: "price" },
        { value: "price-desc", label: "Price: High to Low", criteria: "price" },
        { value: "newest-first", label: "Date: Newest First", criteria: "date" },
        { value: "oldest-first", label: "Date: Oldest First", criteria: "date" },
        { value: "cancelled", label: "Order: Cancelled", criteria: "status" },
        { value: "completed", label: "Order: Completed", criteria: "status" },
        { value: "pending", label: "Order: Pending", criteria: "status" },
    ];

    type Order = {
        orderId: number;
        items: number;
        itemList: { name: string; quantity: number }[];
        date: string;
        amount: number;
        status: string;
    };

    let allOrders: Order[] = $derived(data.orders || []);

    function formatDate(isoString: string): string {
        const date = new Date(isoString);

        // Extracting individual date components
        const day = date.getDate().toString().padStart(2, '0'); // Ensures two-digit day
        const month = date.toLocaleString('en-US', { month: 'long' }); // Full month name
        const year = date.getFullYear();

        // Extracting and formatting time
        let hours = date.getHours();
        const minutes = date.getMinutes().toString().padStart(2, '0'); // Ensures two-digit minutes
        const amPm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12 || 12; // Convert 24-hour to 12-hour format

        return `${day} ${month}, ${year} at ${hours}:${minutes} ${amPm}`;
    }

    const triggerContent = $derived(
        values.find((f) => f.value === value)?.label ?? "Sort By"
    );

    let orders: Order[] = $derived.by(() => {
        if (value === "No Sort") {
            return allOrders;
        }else if (value === "cancelled" || value === "completed" || value === "pending") {
            return allOrders.filter((order) => order.status.toLowerCase() === value);
        }else{
            return [...allOrders].sort((a, b) => {
                switch (value) {
                    case "price-asc":
                        return a.amount - b.amount;
                    case "price-desc":
                        return b.amount - a.amount;
                    case "newest-first":
                        return new Date(b.date).getTime() - new Date(a.date).getTime();
                    case "oldest-first":
                        return new Date(a.date).getTime() - new Date(b.date).getTime();
                    default:
                        return 0; // No sorting change
                }
            });
        }
    });


</script>


<main class="relative p-1 bg-primary/5">
    <div class="topbar flex flex-row justify-between w-full">
        <Sidebar color="var(--primary); top:7px" pageTitle="Past Orders"/>
        <div class="page-title">Order History</div>
    </div>
    <div class="content p-2 flex flex-col gap-2">
        <div class="banner">
            Total Orders: {orders.length}
        </div>
        <div class="sort-button">
            <Select.Root type="single" name="Sort" bind:value>
                <Select.Trigger class="w-45 bg-background">{triggerContent}</Select.Trigger>
                <Select.Content>
                    <Select.Group>
                        <Select.GroupHeading>Sort By</Select.GroupHeading>
                        {#each values as value}
                            <Select.Item value={value.value}>{value.label}</Select.Item>
                        {/each}
                    </Select.Group>
                </Select.Content>
              </Select.Root>
        </div>
        <div class="card-container flex flex-col gap-2">
            {#if orders.length == 0}
                <div class="no-order w-full h-75 flex flex-col items-center justify-center text-[32px]">
                    No orders found
                </div>
            {:else}
                {#each orders as order}
                    <a href="/customer/order/view/{order.orderId}" class="card flex flex-col gap-1 p-2 bg-background rounded-md">   
                        <div class="orderId">
                            Order Id: #{order.orderId}
                        </div>    
                        <div class="card-info-top flex flex-col items-left justify-between">
                            <div class="misc">
                                Items: {order.items} | {
                                    order.itemList.map((item) => {
                                        return `${item.name} x ${item.quantity}`
                                    })
                                }
                            </div>
                            <div class="misc">
                                Order placed on: {formatDate(order.date)}
                            </div>
                        </div>

                        <div class="card-info-bottom flex flex-row items-center justify-between w-full">
                            <div class="price-container flex flex-row items-center">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" id="Currency" class="rupee-icon">
                                    <path fill-rule="evenodd" d="M167.964 1084.357v1l1.026.01c.934.01 1.408.443 1.578.992h-2.604v1h2.604c-.171.548-.646.99-1.578.99h-1.026v1.008h.266l3.08 3.002.699-.715-2.41-2.355c1.095-.223 1.798-1.034 1.992-1.93h1.373v-1h-1.373c-.078-.36-.244-.7-.479-1h1.852v-1h-5z" font-family="sans-serif" font-weight="400" overflow="visible" style="line-height:normal;text-indent:0;text-align:start;text-decoration-line:none;text-decoration-style:solid;text-transform:none;block-progression:tb;white-space:normal;isolation:auto;mix-blend-mode:normal;solid-opacity:1" transform="translate(-162.964 -1080.357)" fill="var(--primary)" class="color000000 svgShape"></path>
                                </svg>
                                <div class="price">{order.amount}</div>
                            </div>
                            {#if order.status.toLowerCase() == "pending" || order.status.toLowerCase() == "waiting"}
                                <Badge variant="ghost">Pending</Badge>
                            {:else if order.status.toLowerCase() == "placed"}
                                <Badge variant="outline">Placed</Badge>
                            {:else if order.status.toLowerCase() == "cancelled"}
                                <Badge variant="destructive">Cancelled</Badge>
                            {:else if order.status.toLowerCase() == "completed"}
                                <Badge>Delivered</Badge>
                            {/if}
                        </div>
                    </a>
                {/each}
            {/if}
        </div>
    </div>
</main>

<style>

    .orderId{
        font-size: 20px;
        text-wrap: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .card{
        width: 100%;
        height: fit-content;
        border: 2px solid var(--border);
    }

    .card:hover{
        border: 2px solid var(--primary);
    }

    .misc{
        font-size: 14px;
        color: var(--muted-foreground);
        line-height: 130%;
        font-weight: 400;
        text-wrap: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    main{
        height: fit-content;
        min-height: 100vh;
        width: 100%;
    }

    .banner{
        background-image: url('/images/food-icons-random.svg');
        background-color: var(--primary);
        width: 100%;
        height: 100px;
        border-radius: var(--radius);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        font-size: 25px;
        font-weight: 400;
        padding: 10px;
        color: var(--background);
    }

    .page-title{
        font-size: 30px;
        font-weight: 500;
        line-height: 120%;
        width: 100%;
        text-align: center;
        padding: 5px;
        left: -10px;
        position: relative;
        color: var(--primary);
    }


    .price-container{
        width: fit-content;
        height: fit-content;
    }

    .price{
        font-size: 20px;
        position: relative;
        left: -20px;
        font-weight: 500;
        line-height: 130.4%;
        color: var(--primary);
    }

    .rupee-icon{
        width: 45px;
        height: 35px;
        left: -10px;
        position: relative;
    }


</style>

