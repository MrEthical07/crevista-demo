<script lang="ts">
    import Sidebar from '$lib/components/customer/sidebar.svelte';

    type Receipt = {
        receiptId: string;
        orderId: number;
        createdAt: string;
        amount: number;
        payStatus: string;
        payMethod: string;
        mobNum: string;
        pickupCode: number;
        transactionId: string;
        order: {
            orderId: number;
            status: string;
            mobNum: string;
            amount: number;
            charges: number;
            payMethod: string;
            payStatus: string;
            createdAt: string;
            pickupCode: number;
            notes: string;
            items: {
                name: string;
                quantity: number;
                price: number;
                imgLink: string;
            }[];
            store: {
                storeId: number;
                storeName: string;
            };
        };
    };

    let { data } = $props();

    let receipt: Receipt = $derived(data.receipt);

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
</script>

<main class="relative p-1 bg-primary/10">
    <div class="flex flex-row justify-between w-full">
        <Sidebar color="var(--primary); top:7px" pageTitle="Receipt Details"/>
    </div>
    <div class="min-h-screen flex items-center justify-center p-4 bg-muted/30">
        <div class="w-full max-w-105 bg-white rounded-2xl shadow-lg p-5 space-y-5">
            <!-- STATUS -->
            <div class="flex justify-center">
            {#if receipt.payStatus.toLowerCase() === "completed"}
                <div class="flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-medium">
                ✓ Payment Completed
                </div>
            {:else if receipt.payStatus.toLowerCase() === "pending"}
                <div class="flex items-center gap-2 bg-yellow-100 text-yellow-700 px-4 py-1.5 rounded-full text-sm font-medium">
                ⏳ Payment Pending
                </div>
            {:else}
                <div class="flex items-center gap-2 bg-red-100 text-red-600 px-4 py-1.5 rounded-full text-sm font-medium">
                ✕ Payment {receipt.payStatus}
                </div>
            {/if}
            </div>

            <!-- TITLE -->
            <div class="text-center">
                <h2 class="text-2xl font-semibold">Receipt</h2>
                <p class="text-xs text-muted-foreground">#{receipt.receiptId}</p>
            </div>

            <!-- ORDER INFO -->
            <div class="space-y-2">
                <div class="text-xs font-semibold text-primary bg-primary/10 px-3 py-1 rounded">
                    ORDER DETAILS
                </div>

                
                <div class="space-y-2 px-3">
                    <div class="text-sm flex justify-between">
                        <span>Order ID</span>
                        <span>#{receipt.orderId}</span>
                    </div>

                    <div class="text-sm flex justify-between font-medium text-primary">
                        <span>Pickup Code</span>
                        <span>{receipt.pickupCode}</span>
                    </div>

                    <div class="text-sm flex justify-between">
                        <span>Phone</span>
                        <span>{receipt.mobNum}</span>
                    </div>

                    <div class="text-sm flex justify-between">
                        <span>Date</span>
                        <span>{formatDate(receipt.createdAt)}</span>
                    </div>

                    <div class="text-sm flex justify-between">
                        <span>Store</span>
                        <span class="text-right">{receipt.order.store.storeName}</span>
                    </div>
                </div>
            </div>

            <!-- ITEMS -->
            <div class="space-y-3">
                <div class="text-xs font-semibold text-primary bg-primary/10 px-3 py-1 rounded">
                    ORDER ITEMS
                </div>
                <div class="space-y-3 px-3">
                    <div class="space-y-2">
                        {#each receipt.order.items as item (`${item.name}-${item.quantity}-${item.price}`)}
                        <div class="flex justify-between text-sm">
                            <span class="truncate max-w-[70%]">
                            {item.name} × {item.quantity}
                            </span>
                            <span>₹{item.price}</span>
                        </div>
                        {/each}
                    </div>

                    <div class="border-t pt-2 space-y-1 text-sm">
                        <div class="flex justify-between">
                        <span>Order Amount</span>
                        <span>₹{receipt.order.amount}</span>
                        </div>

                        <div class="flex justify-between">
                        <span>Charges (2%)</span>
                        <span>₹{receipt.order.charges}</span>
                        </div>

                        <div class="flex justify-between">
                        <span>Platform Fees</span>
                        <span>₹3</span>
                        </div>
                    </div>

                    <div class="border-t pt-2 flex justify-between font-semibold text-primary">
                        <span>Total</span>
                        <span>₹{receipt.amount}</span>
                    </div>
                </div>
            </div>

            <!-- PAYMENT -->
            <div class="space-y-2">
            <div class="text-xs font-semibold text-primary bg-primary/10 px-3 py-1 rounded">
                PAYMENT SUMMARY
            </div>

                <div class="space-y-2 px-3">
                    <div class="text-sm flex justify-between">
                        <span>Payment Amount</span>
                        <span>₹{receipt.amount}</span>
                    </div>
                    <div class="text-sm flex justify-between">
                        <span>Method</span>
                        <span>{receipt.payMethod}</span>
                    </div>

                    <div class="text-sm flex justify-between">
                        <span>Transaction</span>
                        <span class="truncate max-w-[60%] text-right">
                        {receipt.transactionId}
                        </span>
                    </div>

                    <div class="text-sm flex justify-between">
                        <span>Status</span>
                        <span class="font-medium">
                        {receipt.payStatus}
                        </span>
                    </div>
                </div>
            </div>

            <!-- CTA -->
            <a
            href={`/customer/order/view/${receipt.orderId}`}
            class="block w-full text-center bg-primary text-white py-2 rounded-lg font-medium"
            >
            View Order
            </a>

        </div>
        </div>
</main>
