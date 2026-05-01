<script lang="ts">
    import Sidebar from '$lib/components/customer/sidebar.svelte';
    import { Label } from "$lib/components/ui/label/index";
    import { Textarea } from "$lib/components/ui/textarea/index";
	import { goto } from '$app/navigation';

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
    
    let stores: Store[] = data.stores || [];
    let cartItems = $state(data.cart || []);
    
    let user = data.user || null;

    let notes = $state("")
    const amount = $derived(
        cartItems.reduce((total, item) => total + item.price * item.cartValue, 0)
    )

    const totalAmount = $derived(
        (cartItems.reduce((total, item) => total + item.price * item.cartValue, 0) * 1.02 + 3).toFixed(2)
    )

    const store = $derived(
        stores.find((f) => f.storeId === cartItems[0]?.storeId) ?? stores[0]
    )

    function addToCart(item: CartItem) {
        const cartItem = cartItems.find(cart => cart.itemId === item.itemId);

        if (cartItem) {
            cartItem.cartValue++;
        } else {
            cartItems = [...cartItems, { ...item, cartValue: 1, price: item.price }];
        }
    }

    function removeFromCart(item: CartItem) {
        const cartItem = cartItems.find(cart => cart.itemId === item.itemId);

        if (cartItem) {
            cartItem.cartValue--;
            if (cartItem.cartValue <= 0) {
                cartItems = cartItems.filter(cart => cart.itemId !== item.itemId);
            }
        }
    }

    async function updateCart(){
        goto("/customer/order/place");
    } 
</script>


<back-body class="back-body green-300">
    <main class="relative p-4 flex flex-col gap-4 " style="width: 100%; max-width: 500px; ">
        <div class="topbar flex flex-row justify-between w-full">
            <Sidebar color="var(--primary); top:7px" pageTitle="Cart"/>
            <div class="page-title">Cart Details</div>
        </div>
        <div class="store-name flex p-2 align-center rounded-lg ">
            <svg class="location-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" id="Location">
                <path d="M24 4c-7.73 0-14 6.27-14 14 0 10.5 14 26 14 26s14-15.5 14-26c0-7.73-6.27-14-14-14zm0 19c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z" fill="var(--primary)" class="color000000 svgShape"></path>
                <path fill="none" d="M0 0h48v48H0z"></path>
            </svg>
            <div class="store-name-value">
                Store: {store.storeName}
            </div> 
        </div>

        <div class="order-items p-2 bg-background rounded-lg flex flex-col gap-2">
            {#each cartItems as item}
                <div class="item flex flex-row gap-2 items-center">
                    <div class="item-img">
                        <img src="{item.image}" alt="{item.name}">
                    </div>
                    <div class="name-control flex flex-row w-full justify-between">
                        <div class="item-info flex flex-col">
                            <div class="item-name">{item.name}</div>
                            <div class="item-price flex flex-row items-center">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" id="Currency" class="rupee-icon">
                                    <path fill-rule="evenodd" d="M167.964 1084.357v1l1.026.01c.934.01 1.408.443 1.578.992h-2.604v1h2.604c-.171.548-.646.99-1.578.99h-1.026v1.008h.266l3.08 3.002.699-.715-2.41-2.355c1.095-.223 1.798-1.034 1.992-1.93h1.373v-1h-1.373c-.078-.36-.244-.7-.479-1h1.852v-1h-5z" font-family="sans-serif" font-weight="400" overflow="visible" style="line-height:normal;text-indent:0;text-align:start;text-decoration-line:none;text-decoration-style:solid;text-transform:none;block-progression:tb;white-space:normal;isolation:auto;mix-blend-mode:normal;solid-opacity:1" transform="translate(-162.964 -1080.357)" fill="var(--primary)" class="color000000 svgShape"></path>
                                </svg>
                                <div class="price">{item.price}</div>
                            </div>
                        </div>
                        <div class="card-quantity-control flex ">
                            <button class="card-quantity-button " onclick={() => removeFromCart(item)}>-</button>
                            <span class="quantity-text">{cartItems.find(cart => cart.itemId === item.itemId)?.cartValue}</span>
                            <button class="card-quantity-button add bg-primary text-white rounded-md" onclick={() => addToCart(item)}>+</button>
                        </div>
                    </div>
                </div>
            {:else}
                <div class="item flex flex-row justify-around w-full p-2 items-center">
                    No Items in Cart
                </div>
            {/each}
            <div class="add-items">
                <a href="/customer/order/new" class="add-item-button text-white rounded-lg p-1">Add Items</a>
            </div>
        </div>

        <div class="order-amount bg-background rounded-lg flex flex-col gap-2 p-2">
            <div class="header-text p-1 text-lg" style="font-weight: 600;">Bill Details</div>
            <div class="amount-sec">
                <div class="amount-list flex flex-row justify-between">
                    <div class="amount-title text-muted-foreground">
                        Order Amount: 
                    </div>
                    <div class="amount-value">
                        ₹ {amount}
                    </div>
                </div>
                <div class="amount-list flex flex-row justify-between">
                    <div class="amount-title text-muted-foreground">
                        Charges (2%): 
                    </div>
                    <div class="amount-value">
                        ₹ {(amount * 0.02).toFixed(2)}
                    </div>
                </div>
                <div class="amount-list flex flex-row justify-between">
                    <div class="amount-title text-muted-foreground">
                        Platform Fees: 
                    </div>
                    <div class="amount-value">
                        ₹ 3
                    </div>
                </div>
            </div>
            <div class="amount-sec-final">
                <div class="amount-list flex flex-row justify-between">
                    <div class="amount-title text-primary">
                        Total Amount: 
                    </div>
                    <div class="amount-value text-primary">
                        ₹ {totalAmount}
                    </div>
                </div>
            </div>
        </div>

        <div class="order-details-sec bg-background rounded-lg flex flex-col gap-2 p-2">
            <div class="order-details-sec flex flex-col">
                <div class="pickup-metric">
                    Pickup Location: 
                </div>
                <div class="pickup-value">
                    {store.storeName}
                </div>
            </div>
            <div class="order-details-sec flex flex-col border-t-2 pt-1">
                <div class="pickup-metric">
                    Recepient Details:
                </div>
                <div class="pickup-value">
                    {user?.name}, {user?.mobNum}
                </div>
            </div>
        </div>

        <div class="notes-sec bg-background rounded-lg flex flex-col gap-2 p-2">
            <div class="grid w-full gap-1.5">
                <Label for="message-2" class="text-md font-medium text-muted-foreground">Additional Notes</Label>
                <Textarea placeholder="Your notes here" id="message-2" bind:value={notes}/>
                <p class="text-muted-foreground text-sm">
                Your notes will be shared with the store.
                </p>
            </div>
        </div>

        <div class="disclaimer rounded-lg flex flex-col gap-2 p-2">
            <p class="text-muted-foreground text-sm">
                By clicking "Place Order" you agree to our <a class="text-primary" href="/customer/order/new">Terms & Conditions</a> and <a class="text-primary" href="/customer/order/new">Privacy Policy</a>
            </p>
            <div class="text-muted-foreground text-lg">
                CANCELLATION POLICY
                <p class="text-muted-foreground text-sm">Order cancellation is not available. The amount paid is non-refundable after the order is placed.</p>
            </div>

        </div>
        {#if cartItems.length > 0}
        <div class="cta-section">
            <button onclick={updateCart} class="cart-header p-3 bg-primary rounded-lg flex flex-row justify-between">
                    <div class="amount flex flex-row">
                        Total: 
                        <div class="amount-val flex flex-row">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" id="Currency" class="rupee-icon-cta">
                                <path fill-rule="evenodd" d="M167.964 1084.357v1l1.026.01c.934.01 1.408.443 1.578.992h-2.604v1h2.604c-.171.548-.646.99-1.578.99h-1.026v1.008h.266l3.08 3.002.699-.715-2.41-2.355c1.095-.223 1.798-1.034 1.992-1.93h1.373v-1h-1.373c-.078-.36-.244-.7-.479-1h1.852v-1h-5z" font-family="sans-serif" font-weight="400" overflow="visible" style="line-height:normal;text-indent:0;text-align:start;text-decoration-line:none;text-decoration-style:solid;text-transform:none;block-progression:tb;white-space:normal;isolation:auto;mix-blend-mode:normal;solid-opacity:1" transform="translate(-162.964 -1080.357)" fill="var(--background)" class="color000000 svgShape"></path>
                            </svg>
                            {totalAmount}
                        </div>
                    </div>
                    <div class="place-order flex flex-row items-center">
                        Place Order
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right"><path d="m9 18 6-6-6-6"/></svg>
                    </div>
            </button>
        </div>
        {:else}
            <div class="cta-section">
                <div class="cart-header bg-primary rounded-lg flex flex-col items-center">
                    <div class="none-in-cart w-full flex flex-col">
                        No items in cart
                        <div class="notice">
                            <p class="text-border text-sm">
                                Click "Add Items" to add items
                            </p>
                        </div> 
                    </div>
                </div>
            </div>
        {/if}

    </main>
</back-body>

<style>
    .back-body{
        background-color: var(--back-body);
		width: 100%;
		height: fit-content;
		display: flex;
		align-items: center;
		justify-content: center;
    }
    .none-in-cart{
        display: flex;
        justify-content: center;
        align-items: center;
        width: 320px;
        height: 60px;
    }
    .cta-section{
        border-radius: var(--radius);
        height: 50px;
        width: 100%;
        position: sticky;
        bottom: 10px;
        z-index: 10;
        padding: 10px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
    }

    .cart-header{
        background-image: url('/images/nnnoise.svg');
        border: 2px solid var(--border);
        color: var(--background);
        border-radius: 10px;
        font-size: 18px;
        font-weight: 500;
        display: flex;
        justify-content: space-between;
        width: 100%;
    }
    .amount{
        color: var(--background);
        justify-content: space-around;
        font-weight: 500;
    }

    .amount-val{
        position: relative;
        left: -5px;
        align-items: center;
        color: var(--background);
        top: -1px;
    }

    .rupee-icon-cta{
        height:30px;
        width: 30px;
        position: relative;
        right: -5px;
    }

    .pickup-metric{
        color: var(--muted-foreground);
    }

    .pickup-value{
        color: var(--foreground);
        font-weight: 600;
    }

    .add-item-button{
        color: var(--primary);
        font-size: 18px;
        font-weight: 500;
    }
    .amount-sec-final{
        color: var(--foreground);
        font-size: 18px;
        border-top: 2px solid var(--border);
        padding: 5px;
        width: 100%;
    }

    .amount-sec{
        color: var(--foreground);
        border-top: 2px solid var(--border);
        font-size: 16px;
        padding: 5px;
        width: 100%;
    }
    .quantity-text{
        color: var(--primary);
        font-size: 18px;
        position: relative;
        top: 2px;
        font-weight: 600;
        width: 30px;
        text-align: center;
    }
    .card-quantity-button{
        width: 30px;
        height: 30px;
        border-right: 2px solid var(--primary);
        font-size: 16px;
        border-top-left-radius: 0px;
        border-bottom-left-radius: 0px;
    }

    .card-quantity-button.add{
        border-right: none;
        position: relative;
        left: 1px;
    }

    .card-quantity-control{
        width: 90px;
        height: fit-content;
        border: 2px solid var(--primary);
        border-radius: var(--radius);
        justify-content: space-between;
    }

    .rupee-icon{
        height: 25px;
        width: 25px;
    }

    .price{
        position: relative;
        left: -5px;
        color: var(--primary);
    }

    .item-price{
        position: relative;
        top: 0px;
        left: -5px;
        height: fit-content;
    }

    .item-img{
        position: relative;
        height: 55px;
        min-width: 55px;
        max-width: 55px;
        border-radius: var(--radius);
    }
    .item-img > img {
        border-radius: var(--radius);
        height: 100%;
        width: 100%;
    }
    .item-info{
        width: 190px;
        height: 55px;
    }
    .item{
        color: var(--foreground);
        font-size: 16px;
        width: 100%;
    }

    .item-name{
        width: 100%;
        position: relative;
        text-align: left;
        text-wrap: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        font-size: 16px;
    }


    .location-svg{
        height: 25px;
        width: 29px;
        position: relative;
        top: 1px;
        left: 1px;
    }

    .store-name{
        background-color: var(--muted);
        color: var(--primary);
        font-size: 18px;
        position: relative;
        justify-content: space-evenly;
    }

    .store-name-value{
        position: relative;
        left: -4px;
        width: 300px;
        text-wrap: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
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

    main{
        background-color: var(--secondary);
    }

</style>

