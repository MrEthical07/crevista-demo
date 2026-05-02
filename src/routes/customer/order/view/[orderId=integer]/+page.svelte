<script lang="ts">
    import Sidebar from '$lib/components/customer/sidebar.svelte';
    import { Badge } from "$lib/components/ui/badge/index";
    import { Button, buttonVariants } from "$lib/components/ui/button";
    import { createOrderShareLink, subscribeDemoStateEvents } from '$lib/demo/store';
    import { toast } from 'svelte-sonner';
    import { invalidateAll } from '$app/navigation';

    let { data } = $props();
    type Order = {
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
        transactionId: string | null;
        notes: string | null;
        items: { name: string; quantity: number; price: number; imgLink: string }[];
        store: { storeId: number; storeName: string};  
    };

    let order: Order = $derived((data.order as Order) ?? ({} as Order));

    $effect(() => {
        const unsubscribe = subscribeDemoStateEvents((event) => {
            if (event.type === 'ORDER_STATUS_UPDATED' && event.payload?.orderId === order.orderId) {
                invalidateAll().then(() => {
                    const status = event.payload?.status as string;
                    if (status === 'READY') {
                        toast.success('Order ready for pickup! Visit the store and tell the unique pickup code to receive your order.');
                    } else {
                        toast.info(`Order status updated to ${status}`);
                    }
                });
            }
        });
        return unsubscribe;
    });
    
    function formatDate(isoString: string): string {
        const date = new Date(isoString);

        const day = date.getDate().toString().padStart(2, '0'); // Ensures two-digit day
        const month = date.toLocaleString('en-US', { month: 'long' }); // Full month name
        const year = date.getFullYear();

        let hours = date.getHours();
        const minutes = date.getMinutes().toString().padStart(2, '0'); // Ensures two-digit minutes
        const amPm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12 || 12; // Convert 24-hour to 12-hour format

        return `${day} ${month}, ${year} at ${hours}:${minutes} ${amPm}`;
    }

    async function copyToClipboard(text: string): Promise<boolean> {
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(text);
                return true;
            }

            const tempInput = document.createElement('textarea');
            tempInput.value = text;
            tempInput.setAttribute('readonly', '');
            tempInput.style.position = 'absolute';
            tempInput.style.left = '-9999px';
            document.body.appendChild(tempInput);
            tempInput.select();
            const copied = document.execCommand('copy');
            document.body.removeChild(tempInput);
            return copied;
        } catch {
            return false;
        }
    }

    async function shareOrder() {
        const result = createOrderShareLink(order.orderId, window.location.origin);
        if (!result.ok || !result.link) {
            toast.error(result.message ?? 'Failed to create share link.');
            return;
        }

        const copied = await copyToClipboard(result.link);
        if (!copied) {
            toast.error('Unable to copy automatically. Please copy from your address bar.');
            window.open(result.link, '_blank');
            return;
        }

        toast.success('Share link copied. You can now send it to someone.');
    }

</script>

<main class="relative p-1 bg-primary/10">
    <div class=" flex flex-row justify-between w-full">
        <Sidebar color="var(--primary); top:7px" pageTitle="Order Details"/>
    </div>
    <div class="min-h-screen flex items-center justify-center p-4 bg-muted/30">
        <div class="w-full max-w-105 bg-white rounded-2xl shadow-lg p-5 space-y-5">

            <div class="flex justify-center">
            {#if order.status.toLowerCase() === "completed"}
                <div class="bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-medium">
                Order Completed
                </div>
            {:else}
                <div class="bg-yellow-100 text-yellow-700 px-4 py-1.5 rounded-full text-sm font-medium">
                {order.status}
                </div>
            {/if}
            </div>

            <div>
                <h2 class="text-xl font-semibold w-full text-center">Order Details</h2>
            </div>

            <div class="grid grid-cols-2 gap-y-2 text-sm px-2">
                <div>
                    <div class="text-gray-500">Order Id</div>
                    <div class="font-medium">#{order.orderId}</div>
                </div>

                <div>
                    <div class="text-gray-500">Pickup Code</div>
                    <div class="font-semibold text-primary">{order.pickupCode}</div>
                </div>

                <div>
                    <div class="text-gray-500">User Phone</div>
                    <div>{order.mobNum}</div>
                </div>

                <div>
                    <div class="text-gray-500">Order Date</div>
                    <div>{formatDate(order.createdAt)}</div>
                </div>

                <div class="col-span-2">
                    <div class="text-gray-500">Store</div>
                    <div>{order.store.storeName}</div>
                </div>
            </div>

            <div class="border rounded-lg p-3 space-y-3">

                {#each order.items as item}
                    <div class="flex items-center gap-3">

                    <img
                        src={item.imgLink}
                        alt={item.name}
                        class="w-12 h-12 rounded-md object-cover"
                    />

                    <div class="flex justify-between w-full text-sm">
                        <span class="truncate max-w-[65%]">
                        {item.name} × {item.quantity}
                        </span>
                        <span>₹ {item.price}</span>
                    </div>

                    </div>
                {/each}

                <div class="border-t pt-2 space-y-1 text-sm">

                    <div class="flex justify-between">
                    <span class="text-gray-500">Order Amount</span>
                    <span>₹ {order.amount}</span>
                    </div>

                    <div class="flex justify-between">
                    <span class="text-gray-500">Charges (2%)</span>
                    <span>₹ {order.charges}</span>
                    </div>

                    <div class="flex justify-between">
                    <span class="text-gray-500">Platform Fees</span>
                    <span>₹ 3</span>
                    </div>

                </div>

                <div class="border-t pt-2 flex justify-between font-semibold text-primary">
                    <span>Total Amount</span>
                    <span>₹ {order.totalAmount}</span>
                </div>

            </div>

            <div class="space-y-1 text-sm px-2">

                <div class="flex justify-between">
                    <span class="text-gray-500">Payment Amount</span>
                    <span>₹ {order.totalAmount}</span>
                </div>

                <div class="flex justify-between">
                    <span class="text-gray-500">Payment Method</span>
                    <span>{order.payMethod}</span>
                </div>

                <div class="flex justify-between">
                    <span class="text-gray-500">Transaction Id</span>
                    <span class="truncate max-w-[60%] text-right">
                    {order.transactionId}
                    </span>
                </div>

                <div class="flex justify-between">
                    <span class="text-gray-500">Payment Status</span>
                    <span class="text-primary font-medium">
                    {order.payStatus}
                    </span>
                </div>
            </div>

            <div class="space-y-2 px-2">
                <div class="text-sm text-gray-500">Additional Notes</div>
                <div class=" rounded-lg p-3 text-sm min-h-15 bg-primary/10 border">
                    {#if order.notes && order.notes !== "None"}
                    {order.notes}
                    {:else}
                    No additional notes
                    {/if}
                </div>
            </div>

            <div class="flex gap-3">

            <button
                class="flex-1 bg-primary text-white py-2 rounded-lg"
                onclick={shareOrder}
            >
                Share
            </button>

            <a
                href={`/customer/receipt/view/${order.orderId}`}
                class="flex-1 border border-primary text-primary py-2 rounded-lg text-center"
            >
                View Receipt
            </a>

            </div>

        </div>

        </div>
</main>
