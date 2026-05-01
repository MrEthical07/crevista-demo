<script lang="ts">
    import { Button } from "$lib/components/ui/button/index.js";
    import * as Card from "$lib/components/ui/card/index.js";
    import * as Select from "$lib/components/ui/select/index.js";
    import { Input } from "$lib/components/ui/input/index.js";
    import { Label } from "$lib/components/ui/label/index.js";
    import { onMount } from 'svelte';
    import { getStores, setConsoleAuth } from '$lib/demo/store';
    import { goto } from '$app/navigation';
    import { page } from '$app/state';
    import { toast } from 'svelte-sonner';

    const CUSTOMER_SELECTED_STORE_KEY = 'crevista-demo-selected-store-v1';
    const DEMO_PASSWORD = 'demo';
    
        type Store = {
         value: string;
         label: string;
         storeId: number;
        };

        const stores : Store[] = getStores().map((store) => ({
        value: `crevista-${store.storeId}`,
		label: `${store.storeName} (${store.address})`,
		storeId: store.storeId
	}));
    

    let store = $state("");
    const storeLabel = $derived(
        stores.find((f) => f.value === store)?.label ?? "Select a store"
    );

    let password = $state(DEMO_PASSWORD);

    function preferredStoreFromQuery(): string | null {
        const rawStoreId = Number(page.url.searchParams.get('storeId') ?? '');
        if (!Number.isNaN(rawStoreId) && rawStoreId > 0) {
            const matched = stores.find((entry) => entry.storeId === rawStoreId);
            if (matched) {
                return matched.value;
            }
        }

        const rawStoreName = page.url.searchParams.get('storeName')?.trim() ?? '';
        if (rawStoreName.length > 0) {
            const matched = stores.find((entry) => entry.label.includes(rawStoreName) || entry.value === rawStoreName);
            if (matched) {
                return matched.value;
            }
        }

        return null;
    }

    function preferredStoreFromStorage(): string | null {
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
                    return byId.value;
                }
            }
            const storeName = parsed.storeName;
            if (typeof storeName === 'string' && storeName.length > 0) {
                const byName = stores.find((entry) => entry.label.includes(storeName));
                if (byName) {
                    return byName.value;
                }
            }
        } catch {
            return null;
        }

        return null;
    }

    onMount(() => {
        const preferredStore = preferredStoreFromQuery() ?? preferredStoreFromStorage() ?? stores[0]?.value ?? '';
        if (preferredStore) {
            store = preferredStore;
        }
    });

    function loginToStore() {
        const selectedStore = stores.find((entry) => entry.value === store);
        if (!selectedStore) {
            toast.error('Please select a Pune branch.');
            return;
        }
        if (password.trim() !== DEMO_PASSWORD) {
            toast.error('Wrong password. Use "demo".');
            return;
        }

        if (typeof window !== 'undefined') {
            localStorage.setItem(
                CUSTOMER_SELECTED_STORE_KEY,
                JSON.stringify({ storeId: selectedStore.storeId, storeName: selectedStore.label })
            );
        }

        setConsoleAuth({
            storeId: selectedStore.storeId,
            storeName: selectedStore.label,
            loggedInAt: new Date().toISOString()
        });
        toast.success(`Logged into ${selectedStore.label}`);
        goto(`/console/store/${selectedStore.storeId}/dashboard`);
    }
</script>

<main class="login-shell">
    <div class="bg">
        <svg xmlns="http://www.w3.org/2000/svg" version="1.1" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 800 450" opacity="1"><defs><filter id="bbblurry-filter" x="-100%" y="-100%" width="400%" height="400%" filterUnits="objectBoundingBox" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
            <feGaussianBlur stdDeviation="130" x="0%" y="0%" width="100%" height="100%" in="SourceGraphic" edgeMode="none" result="blur"></feGaussianBlur></filter></defs><g filter="url(#bbblurry-filter)"><ellipse rx="208.5" ry="154" cx="693.643400117574" cy="37.86324517918325" fill="hsla(114, 100%, 50%, 1.00)"></ellipse><ellipse rx="208.5" ry="154" cx="60.572738466036526" cy="401.80127097582874" fill="hsla(111, 100%, 50%, 1.00)"></ellipse><ellipse rx="208.5" ry="154" cx="134.33919926600424" cy="41.20600746655407" fill="hsla(139, 100%, 50%, 1.00)"></ellipse><ellipse rx="208.5" ry="154" cx="709.9407269215064" cy="376.29028392200615" fill="hsla(149, 100%, 50%, 1.00)"></ellipse><ellipse rx="208.5" ry="154" cx="471.1291431677313" cy="22.824756146927456" fill="hsla(111, 72%, 64%, 0.63)"></ellipse><ellipse rx="208.5" ry="154" cx="350.7893301167338" cy="364.6224312962123" fill="hsla(149, 100%, 50%, 1.00)"></ellipse></g></svg>
        </div>
   <Card.Root class="w-full max-w-97.5 rounded-xl border shadow-2xl backdrop-blur-[2px]">
    <Card.Header>
       <Card.Title>Crevista Console Login</Card.Title>
         <Card.Description>Select a branch and enter the Crevista demo password.</Card.Description>
    </Card.Header>
    <Card.Content>
    <form onsubmit={(event) => { event.preventDefault(); loginToStore(); }}>
      <div class="grid w-full items-center gap-4">
       <div class="flex flex-col space-y-1.5">
        <Label for="store">Store</Label>
        <Select.Root type="single" bind:value={store}>
            <Select.Trigger id="store" class="max-w-85 overflow-hidden">
             <span class="block w-full truncate text-left">{storeLabel}</span>
         </Select.Trigger>
         <Select.Content>
          {#each stores as store (store.value)}
              <Select.Item value={store.value} label={store.label}>
                <span class="block max-w-85 truncate">{store.label}</span>
              </Select.Item>
          {/each}
         </Select.Content>
        </Select.Root>
       </div>
       <div class="flex flex-col space-y-1.5  max-w-85" >
        <Label for="password">Password</Label>
          <Input id="password" type="text" placeholder="demo" bind:value={password} />
       </div>
      </div>
     </form>
    </Card.Content>
    <Card.Footer class="flex justify-between w-full">
    <Button class="w-full" onclick={loginToStore}>Login</Button>
    </Card.Footer>
   </Card.Root>

</main>


<style>
.login-shell {
    min-height: 100dvh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    position: relative;
    overflow: hidden;
}

.bg{
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    z-index: -1;
}
</style>
