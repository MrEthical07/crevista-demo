<script lang="ts">
    import { page } from '$app/state';
    import { goto } from '$app/navigation';
    import { onMount } from 'svelte';
    import { Button } from '$lib/components/ui/button/index.js';
    import Separator from '$lib/components/ui/separator/separator.svelte';
    import { toast } from 'svelte-sonner';
    import {
        clearConsoleAuth,
        getConsoleAuth,
        getStoreById,
        setConsoleAuth,
        subscribeDemoStateEvents,
        updateStoreStatus
    } from '$lib/demo/store';

    const storeId = $derived(Number(page.params.storeId ?? '1'));
    let storeName = $state('');
    let address = $state('');
    let status = $state<'open' | 'closed'>('open');

    const refresh = () => {
        const branch = getStoreById(storeId);
        if (!branch) {
            storeName = `Crevista Store ${storeId}`;
            address = 'Pune';
            status = 'closed';
            return;
        }
        storeName = branch.storeName;
        address = branch.address;
        status = branch.status;
    };

    function setStatus(nextStatus: 'open' | 'closed') {
        const updated = updateStoreStatus(storeId, nextStatus);
        if (!updated) {
            toast.error('Unable to update branch status.');
            return;
        }
        status = updated.status;
        toast.success(`${updated.storeName} is now ${updated.status}.`);
    }

    function logout() {
        clearConsoleAuth();
        goto('/console/login');
    }

    onMount(() => {
        refresh();
        const auth = getConsoleAuth();
        if (auth?.storeId !== storeId) {
            setConsoleAuth({
                storeId,
                storeName,
                loggedInAt: auth?.loggedInAt ?? new Date().toISOString()
            });
        }
        const unsub = subscribeDemoStateEvents((event) => {
            if (event.type === 'STORE_STATUS_UPDATED' || event.type === 'STATE_RESET') {
                refresh();
            }
        });
        return () => {
            unsub();
        };
    });
</script>

<main class="bg-background min-h-screen">
    <header class="flex h-16 shrink-0 items-center gap-2 px-4">
        <h1 class="heading">Settings</h1>
    </header>

    <div class="wrapper">
        <section class="panel">
            <h2 class="text-lg">Branch Profile</h2>
            <Separator class="my-2 h-[2px] bg-primary" />
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div>
                    <div class="label">Branch Name</div>
                    <div class="value">{storeName}</div>
                </div>
                <div>
                    <div class="label">Location</div>
                    <div class="value">{address}</div>
                </div>
                <div>
                    <div class="label">Current Status</div>
                    <div class="value capitalize">{status}</div>
                </div>
                <div>
                    <div class="label">Portal Mode</div>
                    <div class="value">Frontend-only demo</div>
                </div>
            </div>
        </section>

        <section class="panel">
            <h2 class="text-lg">Branch Controls</h2>
            <Separator class="my-2 h-[2px] bg-primary" />
            <div class="flex flex-wrap gap-2">
                <Button onclick={() => setStatus('open')}>Mark Open</Button>
                <Button variant="secondary" onclick={() => setStatus('closed')}>Mark Closed</Button>
                <Button variant="destructive" onclick={logout}>Logout</Button>
            </div>
            <p class="text-xs text-muted-foreground mt-3">
                Demo note: status updates instantly sync across customer and console portals in this browser.
            </p>
        </section>
    </div>
</main>

<style>
    .heading {
        font-size: 28px;
        font-weight: 400;
    }

    .wrapper {
        padding: 1rem;
        display: grid;
        gap: 1rem;
    }

    .panel {
        border: 1px solid var(--primary);
        border-radius: 10px;
        padding: 0.9rem;
        background: var(--background);
    }

    .label {
        font-size: 0.8rem;
        color: var(--muted-foreground);
    }

    .value {
        font-size: 1rem;
        font-weight: 500;
    }
</style>
