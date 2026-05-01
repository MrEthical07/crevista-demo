<script lang="ts">
    import { Button, buttonVariants } from "$lib/components/ui/button";
    import * as Drawer from "$lib/components/ui/drawer/index.js";
	import Sidebar from '$lib/components/customer/sidebar.svelte';
    import * as Dialog from "$lib/components/ui/dialog/index";
    import Fuse from "fuse.js";
    import * as Select from "$lib/components/ui/select/index";
	import { goto } from "$app/navigation";
    import { toast } from 'svelte-sonner';
    import { Plus, Minus } from "@lucide/svelte";

    const CUSTOMER_SELECTED_STORE_KEY = 'crevista-demo-selected-store-v1';

    type MenuItem = {
        itemId: number;
        name: string;
        price: number;
        calories: number | null;
        image: string;
        description: string;
        category: string;
        storeId: number;
        ingredients: string;
    };

    type Store = {
        storeName: string;
        storeId: number;
        status: string;
    };

    let { data } = $props();
    let stores: Store[] = $derived(data.stores || []);
    let completeMenu: MenuItem[] = $derived(data.completeMenu || []);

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

    type Category = {
        name: string;
        value: string;
    };

    const fallbackStore: Store = {
        storeName: 'Select a Store',
        storeId: 0,
        status: 'Closed'
    };

    const emptyMenuItem: MenuItem = {
        itemId: 0,
        name: '',
        price: 0,
        calories: null,
        image: '',
        description: '',
        category: '',
        storeId: 0,
        ingredients: ''
    };

    let storeDialog = $state(false);
    let selectedStoreName = $state('');
    let allStoresClosed = $derived(stores.every((store) => store.status.toLowerCase() !== "open"));

    function readStoredStoreName(): string | null {
        if (typeof window === 'undefined') {
            return null;
        }

        try {
            const raw = localStorage.getItem(CUSTOMER_SELECTED_STORE_KEY);
            if (!raw) {
                return null;
            }
            const parsed = JSON.parse(raw) as { storeId?: number; storeName?: string };

            if (typeof parsed.storeId === 'number') {
                const byId = stores.find((entry) => entry.storeId === parsed.storeId);
                if (byId) {
                    return byId.storeName;
                }
            }

            if (typeof parsed.storeName === 'string' && parsed.storeName.length > 0) {
                const byName = stores.find((entry) => entry.storeName === parsed.storeName);
                if (byName) {
                    return byName.storeName;
                }
            }
        } catch {
            return null;
        }

        return null;
    }

    function persistSelectedStore(): void {
        if (typeof window === 'undefined') {
            return;
        }

        const matched = stores.find((entry) => entry.storeName === selectedStoreName);
        if (!matched) {
            return;
        }

        localStorage.setItem(
            CUSTOMER_SELECTED_STORE_KEY,
            JSON.stringify({ storeId: matched.storeId, storeName: matched.storeName })
        );
    }

    $effect(() => {
        if (!stores.length) {
            return;
        }
        if (!stores.some((store) => store.storeName === selectedStoreName)) {
            selectedStoreName = readStoredStoreName() ?? stores[0].storeName;
        }
    });

    $effect(() => {
        if (!stores.length || !selectedStoreName) {
            return;
        }
        persistSelectedStore();
    });
    
    const triggerStore = $derived(
        stores.find((f) => f.storeName === selectedStoreName)?.storeName ?? stores[0]?.storeName ?? 'Select a Store'
    );
    const selectedStore : Store = $derived(
        stores.find((f) => f.storeName === selectedStoreName) ?? stores[0] ?? fallbackStore
    );
    let currentStoreStatus = $derived(selectedStore.status);
    let selectedCategory = $state("all");
    let storeMenu = $derived.by(() => completeMenu.filter((item) => item.storeId === selectedStore.storeId));
    let categories: Category[] = $derived.by(() => {
        let uniqueCategories = Array.from(new Set(storeMenu.map(item => item.category)));
        return [
            { name: "All", value: "all" },
            ...uniqueCategories.map(category => ({ name: category, value: category }))
        ];
    });

    let searchQuery = $state("");
    const fuse = $derived(new Fuse<MenuItem>(storeMenu, {
        keys: ["name", "description", "category"],
        threshold: 0.3,
        includeScore: false,
        ignoreLocation: true,
    }));

    let menu = $derived.by(() =>  
         searchQuery ? fuse.search(searchQuery).map(result => result.item) : 
         (selectedCategory === "all") ? storeMenu : 
         storeMenu.filter(item => item.category === selectedCategory)
    );

    let cartItems = $state<CartItem[]>([]);
    function selectStore() {
        if(cartItems.length > 0 && selectedStore.storeId !== cartItems[0].storeId) {
            toast.warning('Changing branch clears current cart items.');
            cartItems = [];
        }
        if(cartItems.length > 0 && selectedStore.status.toLowerCase() !== "open") {
            toast.error('Selected branch is currently closed.');
            cartItems = [];
        }

        if(selectedStore.status.toLowerCase() !== "open" && !allStoresClosed) {
            toast.error('Selected branch is closed, please choose another Pune branch.');
        }

        console.log(cartItems);
        persistSelectedStore();
        storeDialog = false;
    }

    let itemDrawer = $state(false);
    let drawerItem = $state<MenuItem>(emptyMenuItem);

    $effect(() => {
        if (!drawerItem.itemId && completeMenu.length) {
            drawerItem = completeMenu[0];
        }
    });

    function addToCart(item: MenuItem) {
        const cartItem = cartItems.find(cart => cart.itemId === item.itemId);
        const itemStore = stores.find(store => store.storeId === item.storeId);
        if(itemStore?.status.toLowerCase() !== 'open') {
            toast.error('Branch is closed and not accepting orders.');
            cartItems = []
        }

        if (cartItem) {
            cartItem.cartValue++;
        } else {
            cartItems = [...cartItems, { ...item, cartValue: 1, price: item.price }];
        }
    }

    function removeFromCart(item: MenuItem) {
        const cartItem = cartItems.find(cart => cart.itemId === item.itemId);

        if (cartItem) {
            cartItem.cartValue--;
            if (cartItem.cartValue <= 0) {
                cartItems = cartItems.filter(cart => cart.itemId !== item.itemId);
            }
        }
    }

    async function updateCart(){
        await fetch('/customer/order/new/cart', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                cart: cartItems
            })
        })
            .then(async (res) => {
                const payload = await res.json();
                if (!res.ok) {
                    throw new Error(payload?.message ?? 'Failed to update cart.');
                }
                return payload;
            })
            .then(() => {
                goto('/customer/order/cart');
            })
            .catch((err) => {
                toast.error('Something went wrong while updating cart.');
                console.log(err);
            });
    } 

</script>

<main class="relative flex flex-col gap-4">
    
    <div class="hero-sec flex flex-col gap-4 p-2 pb-3">
        <div class="top-wrapper flex flex-row items-center justify-between">
                <Sidebar color="var(--background)" pageTitle="Order"/>
                <div class="location-wrapper flex flex-row items-center gap-1 justify-left">
                    <svg class="location-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" id="Location">
                        <path d="M24 4c-7.73 0-14 6.27-14 14 0 10.5 14 26 14 26s14-15.5 14-26c0-7.73-6.27-14-14-14zm0 19c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z" fill="#f9fafb" class="color000000 svgShape"></path>
                        <path fill="none" d="M0 0h48v48H0z"></path>
                    </svg>
                    <div class="store-sec-wrapper flex flex-col gap-0 justify-left">
                        <div class="store">
                            Store
                        </div>
                        <button aria-label="open-store" onclick={() => storeDialog === true ? storeDialog = false : storeDialog = true} class="store-details-wrapper flex flex-row items-center gap-1 justify-left" >
                            <div class="store-name">
                                {selectedStoreName}
                            </div>
                            <div>
                                <svg class="store-drop-down-svg" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" id="Down">
                                    <path fill="#f9fafb" d="M5.305 8.306a1.046 1.046 0 0 0 0 1.478l5.904 5.91c.228.228.536.33.834.302.27 0 .539-.101.744-.306l5.907-5.907a1.044 1.044 0 1 0-1.477-1.477l-5.22 5.22-5.216-5.22a1.043 1.043 0 0 0-1.476 0Z" class="color000000 svgShape"></path>
                                </svg>
                            </div>
                        </button>
                    </div>
                </div>
                <button onclick={updateCart} class="cart-svg-wrapper flex flex-row items-center justify-center">
                    <svg class="cart-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 35 35" id="Cart">
                        <path d="M27.47,23.93H14.92A5.09,5.09,0,0,1,10,20L8,11.87a5.11,5.11,0,0,1,5-6.32h16.5a5.11,5.11,0,0,1,5,6.32l-2,8.15A5.1,5.1,0,0,1,27.47,23.93ZM12.94,8.05a2.62,2.62,0,0,0-2.54,3.23l2,8.15a2.6,2.6,0,0,0,2.54,2H27.47a2.6,2.6,0,0,0,2.54-2l2-8.15a2.61,2.61,0,0,0-2.54-3.23Z" fill="var(--primary)" class="color000000 svgShape"></path>
                        <path d="M9.46 14a1.25 1.25 0 0 1-1.21-1L6.46 5.23A3.21 3.21 0 0 0 3.32 2.75H1.69a1.25 1.25 0 0 1 0-2.5H3.32A5.71 5.71 0 0 1 8.9 4.66l1.78 7.77a1.24 1.24 0 0 1-.93 1.5A1.43 1.43 0 0 1 9.46 14zM15.11 34.75a4 4 0 1 1 4-4A4 4 0 0 1 15.11 34.75zm0-5.54a1.52 1.52 0 1 0 1.52 1.52A1.52 1.52 0 0 0 15.11 29.21zM28.93 34.75a4 4 0 1 1 4-4A4 4 0 0 1 28.93 34.75zm0-5.54a1.52 1.52 0 1 0 1.53 1.52A1.52 1.52 0 0 0 28.93 29.21z" fill="var(--primary)" class="color000000 svgShape"></path>
                        <path d="M28.93,29.21H12.27a3.89,3.89,0,1,1,0-7.78h2.65a1.25,1.25,0,1,1,0,2.5H12.27a1.39,1.39,0,1,0,0,2.78H28.93a1.25,1.25,0,0,1,0,2.5Z" fill="var(--primary)" class="color000000 svgShape"></path>
                    </svg>
                    <span class="absolute top-0.75 right-0.75 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {cartItems.reduce((total, item) => total + item.cartValue, 0)}
                    </span>
                </button>
        </div>
        <div class="welcome-text">
            {#if selectedStore.status.toLowerCase() !== 'open'}
                Store is closed, Please change the store to order
            {:else}
                Hello, <br> Good Evening
            {/if}
        </div>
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
                placeholder="Search..."
                class="search-bar"
                bind:value={searchQuery}
            />
        </div>
    </div>
    <div class="flex flex-col items-center px-4 lg:px-8">
        <div class="flex gap-2 p-2 py-4 overflow-x-auto flex-wrap">
            {#each categories as category (category.value)}
            <button
                class="px-4 py-1 rounded-full text-sm whitespace-nowrap border transition
                {selectedCategory === category.value
                ? 'bg-primary text-white border-primary'
                : 'bg-gray-100 text-gray-600 border-gray-200'}"
                onclick={() => selectedCategory = category.value}
            >
                {category.name}
            </button>
            {/each}
        </div>

        <!-- GRID -->
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 p-2 pt-0">

            {#each menu as item (item.itemId)}
            <div class="bg-white rounded-xl border overflow-hidden flex flex-col p-1 sm:p-3">

                <!-- IMAGE (FIXED SIZE, NO BS) -->
                <div class="w-full aspect-4/3 overflow-hidden">
                <img
                    src={item.image}
                    alt={item.name}
                    class="w-full h-full object-cover rounded-md"
                />
                </div>

                <!-- CONTENT -->
                <div class="py-3 px-2 pb-0 flex flex-col gap-2 flex-1">

                    <!-- TITLE -->
                    <div class="text-xl font-medium text-gray-800 line-clamp-1">
                        {item.name}
                    </div>

                    <!-- BOTTOM ROW -->
                    <div class="flex items-center justify-center sm:justify-between mt-auto flex-wrap gap-2">

                        <!-- PRICE -->
                        <div class="text-lg font-semibold text-primary">
                        ₹ {item.price}
                        </div>

                        <!-- ACTION -->
                        {#if cartItems.find(cart => cart.itemId === item.itemId)}

                        <div class="flex items-center border rounded-lg overflow-hidden min-w-20">
                            <Button
                                class="px-3 py-1 text-lg border-none"
                                variant="outline"
                                onclick={() => removeFromCart(item)}
                                >
                                <Minus />
                            </Button>

                            <span class="px-4 border-l">
                                {cartItems.find(cart => cart.itemId === item.itemId)?.cartValue}
                            </span>

                            <Button
                                class="px-3 py-1 text-lg border-none shadow-none"
                                onclick={() => addToCart(item)}
                                >
                                <Plus />
                            </Button>
                        </div>

                        {:else}
                            <Button
                                onclick={() => {
                                    itemDrawer = true;
                                    drawerItem = item;
                                }}
                            >
                                Add
                            </Button>
                        {/if}

                    </div>
                </div>

            </div>
            {/each}
        </div>

        <!-- EMPTY STATES -->
        <div class="text-center text-sm text-gray-500 p-4">
            {#if menu.length === 0 && selectedCategory !== "all" && searchQuery.length === 0}
            No items found for "{selectedCategory}"
            {/if}
            {#if menu.length === 0 && selectedCategory === "all" && searchQuery.length === 0}
            No items available
            {/if}
            {#if menu.length === 0 && searchQuery.length > 0}
            No results for "{searchQuery}"
            {/if}
        </div>

    </div>

    {#if cartItems.length > 0}
        <div class="rounded h-15 w-full fixed bottom-2.5 z-10 p-2.5 flex flex-col items-center justify-center">
            <button onclick={updateCart} class="cart-header p-2 bg-primary text-white rounded w-full font-medium border border-white text-lg">
                    Proceed To Cart (Rs. {cartItems.reduce((total, item) => total + item.price * item.cartValue, 0)})
            </button>
        </div>
    {/if}

    <Dialog.Root bind:open={itemDrawer}>
        <Dialog.Content class="sm:max-w-xl max-w-md w-full rounded-2xl overflow-hidden p-0">
            {#if drawerItem}
            <div class="flex flex-col md:flex-row">

                <!-- IMAGE -->
                <div class="md:w-1/2 w-full">
                    <img
                        src={drawerItem.image}
                        alt={drawerItem.name}
                        class="w-full object-cover md:h-full h-60"
                    />
                </div>

                <!-- CONTENT -->
                <div class="md:w-1/2 w-full p-5 flex flex-col justify-between">

                <!-- TOP INFO -->
                    <div class="space-y-4">
                        <div>
                        <h2 class="text-2xl font-semibold">
                            {drawerItem.name}
                        </h2>
                        <p class="text-sm text-gray-500">
                            {drawerItem.description}
                        </p>
                        </div>

                        <div>
                        <p class="font-medium">Nutrition Values:</p>
                        <p class="text-sm text-gray-600">
                            Calories: {drawerItem.calories}
                        </p>
                        </div>

                        <div>
                        <p class="font-medium">Ingredients:</p>
                        <p class="text-sm text-gray-600">
                            Wheat Bread, Potatoes, Butter, Curd
                        </p>
                        </div>

                        <div class="text-lg font-semibold">
                        Price: Rs. {drawerItem.price}
                        </div>
                    </div>

                    <!-- ACTIONS -->
                    <div class="mt-5">
                        {#if currentStoreStatus.toLowerCase() === "open"}

                        {#if cartItems.find(cart => cart.itemId === drawerItem.itemId)}
                            <div class="flex items-center gap-3">
                                <!-- QUANTITY CONTROL -->
                                <div class="flex items-center border rounded-lg overflow-hidden min-w-20">
                                    <Button
                                        class="px-3 py-1 text-lg border-none"
                                        variant="outline"
                                        onclick={() => removeFromCart(drawerItem)}
                                        >
                                    <Minus />
                                    </Button>

                                    <span class="px-4 border-l">
                                    {cartItems.find(cart => cart.itemId === drawerItem.itemId)?.cartValue}
                                    </span>

                                    <Button
                                        class="px-3 py-1 text-lg border-none shadow-none"
                                        onclick={() => addToCart(drawerItem)}
                                    >
                                    <Plus />
                                    </Button>
                                </div>

                                <Button
                                    class="flex-1 bg-green-500 text-white py-2 rounded-lg w-full"
                                    onclick={() => addToCart(drawerItem)}
                                >
                                    Add at Rs {drawerItem.price}
                                </Button>
                            </div>

                        {:else}
                            <Button
                            class="w-full bg-green-500 text-white py-2 rounded-lg"
                            onclick={() => addToCart(drawerItem)}
                            >
                            Add at Rs {drawerItem.price}
                            </Button>
                        {/if}

                        {:else}
                        <div class="text-center text-gray-500">
                            Store Closed
                        </div>
                        {/if}
                    </div>

                </div>
            </div>
            {/if}
        </Dialog.Content>
    </Dialog.Root>

    <Dialog.Root open={storeDialog}>
        <Dialog.Content class="max-w-115 rounded-lg">
            <Dialog.Header>
                <Dialog.Title>Select Store</Dialog.Title>
                {#if allStoresClosed}
                    <Dialog.Description>
                        All stores are closed. Please come back later
                    </Dialog.Description>
                {:else}
                <Dialog.Description>
                Select the store you want to order from.
                </Dialog.Description>
                {/if}
            </Dialog.Header>
            {#if !allStoresClosed}
                <Select.Root type="single" name="store" bind:value={selectedStoreName}>
                    <Select.Trigger class="w-full relative left-[50%] translate-x-[-50%]">
                    {triggerStore}
                    </Select.Trigger>
                    <Select.Content>
                    <Select.Group>
                        <Select.GroupHeading>Stores</Select.GroupHeading>
                        {#each stores as store (store.storeId)}
                        <Select.Item value={store.storeName} label="{store.storeName} ({store.status})" disabled={store.status.toLowerCase() !== "open"} />
                        {/each}
                    </Select.Group>
                    </Select.Content>
                </Select.Root>
                {/if}
            <Dialog.Footer>
                <Button type="submit" onclick={selectStore}>{allStoresClosed ? "Okay" : "Done"}</Button>
            </Dialog.Footer>
        </Dialog.Content>
    </Dialog.Root>


</main>

<style>


    .hero-sec{
        z-index: 10;
        background-color: var(--primary);
    }

    .search{
        background-color: var(--background);
        border-radius: 45px;
        width: 100%;
    }

    .search-bar{
        height: 40px;
        width: 100%;
        border-radius: 45px;
        background-color: var(--background);
        border: none;
        padding-left: 20px;
        font-size: 16px;
        color: var(--foreground);
    }

    .search-bar::placeholder{
        color: var(--muted-foreground);
    }

    .search-bar:focus{
        outline: none;
    }

    .search-svg{
        height: 20px;
        width: 20px;
        position: relative;
        left: 10px;
    }

    .welcome-text{
        font-size: clamp(1.9rem, 4vw, 3rem);
        font-weight: 300;
        line-height: 130.4%;
        color: var(--background);
    }
    .cart-svg-wrapper{
        background-color: var(--background);
        width: 43px;
        height: 43px;
        border-radius: 45px;
    }

    .cart-svg{
        height: 25px;
        width: 24px;
        position: relative;
        left: -0.5px;
    }

    .location-svg{
        height: 35px;
        width: 39px;
        position: relative;
        left: -5px;
        top: 1px;
    }

    .store-sec-wrapper{
        position: relative;
        left: -10px;
    }

    .store{
        font-size: 14px;
        color: var(--background);
    }

    .store-drop-down-svg{
        height: 22px;
        width: 22px;
    }

    .store-name{
        font-size: 16px;
        max-width: 220px;
        text-wrap: nowrap;
        text-overflow: ellipsis;
        overflow: hidden;
        color: var(--background);
    }

    .hero-sec{
        width: 100%;
    }

    main{
        width: 100%;
        display: block;
        background-color: var(--muted);
        height: fit-content;
    }

    @media (min-width: 1024px) {
        .hero-sec {
            padding: 14px 18px 18px 18px;
        }
    }
</style>

