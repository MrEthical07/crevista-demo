<script lang="ts">
    import Sidebar from '$lib/components/customer/sidebar.svelte';
	import { Button } from "$lib/components/ui/button/index";
    import { Label } from "$lib/components/ui/label/index";
    import { Textarea } from "$lib/components/ui/textarea/index";
	import { goto } from '$app/navigation';
	import { Input } from "$lib/components/ui/input/index";
	import { enhance } from '$app/forms';
    import { toast } from 'svelte-sonner';

    let { data } = $props();

    type CartItem = {
        name: string;
        price: number;
        category: string;
        storeId: number;
        description: string;
        image: string;
        itemId: number;
        cartValue: number;
    };

    type Store = {
        storeName: string;
        storeId: number;
        status: string;
    };
    
    let stores: Store[] = $derived(data.stores ?? []);
    let cartItems = $state<CartItem[]>([]);

    $effect(() => {
        cartItems = data.cart ?? [];
    });
    
    let user = $derived(data.user ?? null);

    let vpa = $state("")
    const amount = $derived(
        cartItems.reduce((total, item) => total + item.price * item.cartValue, 0)
    )

    const totalAmount = $derived(
        (cartItems.reduce((total, item) => total + item.price * item.cartValue, 0) * 1.02 + 3).toFixed(2)
    )

    const store = $derived(
        stores.find((f) => f.storeId === cartItems[0]?.storeId) ?? stores[0]
    )

    async function placeOrder(){
        await fetch(`/cart`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                cart: cartItems,
                notes: notes
            })
        }).then((res) => res.json()).catch(() => toast.error('Something went wrong. Please try again.'));
        goto("/customer/order/history");
    } 

    let notes = $state("")

    $effect(() => {
        if (!notes && data.cartNotes) {
            notes = data.cartNotes;
        }
    });
    let formError:any = $state('')
    let showPlaceOrder = $state(false)
    let formMsg:any = $state('Enter your UPI ID to complete the payment')
</script>



<main class="relative p-1 bg-primary/10">
    <div class=" flex flex-row justify-between w-full">
        <Sidebar color="var(--primary); top:7px" pageTitle="Order Details"/>
    </div>
    <div class="min-h-screen flex items-center justify-center p-4 bg-muted/30">
        <div class="w-full max-w-105 bg-white rounded-2xl shadow-lg p-5 space-y-5">

            <h2 class="text-xl font-semibold text-center">Place Order</h2>

            <div class="flex items-center gap-2 bg-muted px-3 py-2 rounded-lg text-sm">
            <span class="text-primary font-medium">Store:</span>
            <span class="truncate">{store.storeName}</span>
            </div>

            <div class="border rounded-lg p-3 space-y-2 text-sm">

            <div class="flex justify-between">
                <span class="text-gray-500">Order Amount</span>
                <span>₹ {amount}</span>
            </div>

            <div class="flex justify-between">
                <span class="text-gray-500">Charges (2%)</span>
                <span>₹ {(amount * 0.02).toFixed(2)}</span>
            </div>

            <div class="flex justify-between">
                <span class="text-gray-500">Platform Fees</span>
                <span>₹ 3</span>
            </div>

            <div class="border-t pt-2 flex justify-between font-semibold text-primary">
                <span>Total</span>
                <span>₹ {totalAmount}</span>
            </div>

            </div>

            <div class="border rounded-lg p-3 space-y-3">

            <div class="text-sm font-medium">Complete Payment</div>

            <div class="text-xs text-gray-500">
                {#if formError}
                <span class="text-red-500">{formError}</span>
                {:else}
                {formMsg}
                {/if}
            </div>

            <form
                method="POST"
                action="?/validate"
                class="space-y-3"
                use:enhance={({ formElement, formData, action, cancel }) => {
                    return async ({result}) => {
                        if (result.type === 'success') {
                        showPlaceOrder = true;
                        formError = '';
                        formMsg = 'UPI verified. Complete payment.';
                        } else if (result.type === 'failure') {
                        formError = result.data?.message;
                        } else if (result.type === 'redirect') {
                        window.location.href = result.location;
                        }
                    };
                }}
            >

                <input
                name="vpa"
                placeholder="Enter UPI ID"
                bind:value={vpa}
                required
                disabled={showPlaceOrder}
                class="w-full border rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />

                {#if !showPlaceOrder}
                <button
                    type="submit"
                    class="w-full border border-primary text-primary py-2 rounded-lg text-sm"
                >
                    Validate UPI ID
                </button>
                {:else}
                <button
                    type="button"
                    onclick={() => {
                    showPlaceOrder = false;
                    formMsg = 'Enter your UPI ID to complete the payment';
                    vpa = '';
                    }}
                    class="w-full text-sm text-primary"
                >
                    Edit UPI ID
                </button>
                {/if}

            </form>

            </div>

            <div class="border rounded-lg p-3 space-y-2 text-sm">

            <div>
                <div class="text-gray-500">Pickup Location</div>
                <div class="font-medium">{store.storeName}</div>
            </div>

            <div class="border-t pt-2">
                <div class="text-gray-500">Recipient</div>
                <div class="font-medium">{user?.name}, {user?.mobNum}</div>
            </div>

            </div>

            <div class="space-y-2">
            <label for="cart-notes" class="text-sm text-gray-500">Additional Notes</label>
            <textarea
                id="cart-notes"
                class="w-full border rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Your notes here"
                bind:value={notes}
            ></textarea>
            <p class="text-xs text-gray-400">
                Your notes will be shared with the store.
            </p>
            </div>

            <div class="text-xs text-gray-400 space-y-2">
            <p>
                By completing payment, you agree to our
                <a href="/" class="text-primary">Terms</a> and
                <a href="/" class="text-primary">Privacy Policy</a>.
            </p>
            <p>
                Cancellation is not available. Payment is non-refundable.
            </p>
            </div>

            {#if showPlaceOrder}
            <form
                method="POST"
                action="?/placeOrder"
                class="w-full"
                use:enhance={({ formElement, formData, action, cancel }) => {
                formData.append('notes', notes);
                return async ({result}) => {
                    if (result.type === 'success') {
                    toast.success('Payment successful');
                    } else if (result.type === 'failure') {
                        const msg =
                            typeof result.data?.message === 'string'
                                ? result.data.message
                                : 'Payment failed';

                        toast.error(msg);
                    } else if (result.type === 'redirect') {
                    window.location.href = result.location;
                    }
                };
                }}
            >
                <button
                type="submit"
                class="w-full bg-primary text-white py-3 rounded-lg flex justify-between items-center px-4"
                >
                <span class="font-medium">₹ {totalAmount}</span>
                <span>Complete Payment →</span>
                </button>
            </form>
            {/if}

        </div>
    </div>
</main>
