<script lang="ts">
    import Sidebar from '$lib/components/customer/sidebar.svelte';
	import { goto } from '$app/navigation';
    import { Plus, Minus } from "@lucide/svelte";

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

    let notes = $state("")

    $effect(() => {
        if (!notes && data.cartNotes) {
            notes = data.cartNotes;
        }
    });
    const amount = $derived(
        cartItems.reduce((total, item) => total + item.price * item.cartValue, 0)
    )

    const totalAmount = $derived(
        (cartItems.reduce((total, item) => total + item.price * item.cartValue, 0) * 1.02 + 3).toFixed(2)
    )

    const store = $derived(
        stores.find((f) => f.storeId === cartItems[0]?.storeId) ?? stores[0]
    )

    async function persistCart(nextCart: CartItem[], nextNotes = notes) {
        try {
            const response = await fetch('/customer/order/cart/cart', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    cart: nextCart,
                    notes: nextNotes
                })
            });
            const payload = await response.json();
            if (!response.ok) {
                throw new Error(payload?.message ?? 'Failed to update cart.');
            }
            cartItems = payload.cart ?? nextCart;
            if (typeof payload?.notes === 'string') {
                notes = payload.notes;
            }
        } catch (err) {
            console.log(err);
        }
    }

    function addToCart(item: CartItem) {
        const cartItem = cartItems.find(cart => cart.itemId === item.itemId);

        if (cartItem) {
            cartItem.cartValue++;
        } else {
            cartItems = [...cartItems, { ...item, cartValue: 1, price: item.price }];
        }

        void persistCart(cartItems);
    }

    function removeFromCart(item: CartItem) {
        const cartItem = cartItems.find(cart => cart.itemId === item.itemId);

        if (cartItem) {
            cartItem.cartValue--;
            if (cartItem.cartValue <= 0) {
                cartItems = cartItems.filter(cart => cart.itemId !== item.itemId);
            }
        }

        void persistCart(cartItems);
    }

    async function updateCart(){
        await persistCart(cartItems);
        goto("/customer/order/place");
    } 
</script>


<main class="relative p-1 bg-primary/10">
    <div class=" flex flex-row justify-between w-full">
        <Sidebar color="var(--primary); top:7px" pageTitle="Order Details"/>
    </div>
    <div class="min-h-screen flex items-center justify-center p-4 bg-muted/30">
        <div class="w-full max-w-105 bg-white rounded-2xl shadow-lg p-5 space-y-5">

            <h2 class="text-xl font-semibold text-center">Cart</h2>

            <div class="flex items-center gap-2 bg-muted px-3 py-2 rounded-lg text-sm w-full justify-center">
                <span class="text-primary font-medium">Store:</span>
                <span class="truncate">{store.storeName}</span>
            </div>

            <div class="border rounded-lg space-y-3 p-3">

            {#each cartItems as item (item.itemId)}
                <div class="flex items-center gap-3">
                <img
                    src={item.image}
                    alt={item.name}
                    class="w-14 h-14 rounded-md object-cover"
                />

                <div class="flex flex-col flex-1 min-w-0">
                    <span class="text-sm font-medium truncate">
                    {item.name}
                    </span>
                    <span class="text-sm text-primary font-semibold">
                    ₹ {item.price}
                    </span>
                </div>

                <div class="flex items-center border border-primary rounded-lg overflow-hidden">

                    <button
                    class="px-1.5 py-1 text-sm border-r"
                    onclick={() => removeFromCart(item)}
                    >
                    <Minus class="w-3 h-3" />
                    </button>

                    <span class="px-2.5 text-sm font-medium text-primary">
                    {item.cartValue}
                    </span>

                    <button
                    class="px-1.5 py-1 text-sm bg-primary text-white"
                    onclick={() => addToCart(item)}
                    >
                    <Plus class="w-4 h-4" />
                    </button>

                </div>

                </div>
            {:else}
                <div class="p-4 py-0 text-center text-sm text-gray-500">
                No items in cart
                </div>
            {/each}

            </div>

            <a
            href="/customer/order/new"
            class="block text-center text-sm text-primary font-medium"
            >
            + Add more items
            </a>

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
            <label class="text-sm text-gray-500" for="cart-notes">Additional Notes</label>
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
                By placing this order, you agree to our
                <a href="/" class="text-primary">Terms</a> and
                <a href="/" class="text-primary">Privacy Policy</a>.
            </p>
            <p>
                Cancellation is not available. Payment is non-refundable.
            </p>
            </div>

            {#if cartItems.length > 0}
            <button
                onclick={updateCart}
                class="w-full bg-primary text-white py-3 rounded-lg flex justify-between items-center px-4"
            >
                <span class="font-medium">₹ {totalAmount}</span>
                <span class="flex items-center gap-1">
                Place Order →
                </span>
            </button>
            {:else}
            <div class="text-center text-sm text-gray-500">
                Add items to continue
            </div>
            {/if}

        </div>
    </div>
</main>


