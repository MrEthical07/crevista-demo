<script lang="ts">
    import * as Sidebar from "$lib/components/ui/sidebar/index.js";
    import Separator from "$lib/components/ui/separator/separator.svelte";
	import type { ComponentProps } from "svelte";
    import { onMount } from "svelte";
	import { page } from "$app/state";
    import { getConsoleAuth } from '$lib/demo/store';
    import { ShoppingCart, Home } from "@lucide/svelte";

    const pageUrl = $derived(page.url.pathname);
    const pageUrlSplit = $derived(pageUrl.split('/'));
    const pageName = $derived(pageUrlSplit[pageUrlSplit.length - 1]);
    const currentStoreId = $derived((() => {
        const fromPath = Number(page.params.storeId ?? '0');
        if (!Number.isNaN(fromPath) && fromPath > 0) {
            return fromPath;
        }
        return getConsoleAuth()?.storeId ?? 1;
    })());
    
    


    let theme = $state('light');
    onMount(() => {
        theme = localStorage.theme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'light' : 'light');
        document.documentElement.classList.toggle('dark', theme === 'dark');
    });

    const toggleTheme = () => {
        theme = theme === 'light' ? 'dark' : 'light';
        document.documentElement.classList.toggle('dark', theme === 'dark');
        localStorage.setItem('theme', theme);
    };

    let { ref = $bindable(null), ...restProps }: ComponentProps<typeof Sidebar.Root> = $props();
</script>

<Sidebar.Root {...restProps} bind:ref collapsible="none" class="h-screen p-2 border-primary bg-background sticky top-0">
	<Sidebar.Header>
		<div class="header-sidebar">
            CREVISTA 
        </div>
	</Sidebar.Header>
	<Sidebar.Content>
        <Separator />
			<Sidebar.Group>
				<Sidebar.GroupLabel>MAIN</Sidebar.GroupLabel>
				<Sidebar.GroupContent>
					<Sidebar.Menu>
							<Sidebar.MenuItem>
								<Sidebar.MenuButton>
									{#snippet child({ props })}
                                        <a href={`/console/store/${currentStoreId}/dashboard`} {...props} class="text-md flex gap-3 items-center hover:bg-sidebar-accent rounded p-2 {pageName === 'dashboard'? " text-primary border-primary border" : ""}">
                                            <Home fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>
                                            <span>
                                                Dashboard
                                            </span>
                                        </a>
									{/snippet}
								</Sidebar.MenuButton>
								<Sidebar.MenuButton>
									{#snippet child({ props })}
                                        <a href={`/console/store/${currentStoreId}/manageorders`} {...props} class="text-md flex gap-3 items-center hover:bg-sidebar-accent rounded p-2 {pageName === 'manageorders'? " text-primary border-primary border" : ""}">
                                            <ShoppingCart fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>
                                            <span>
                                                Manage Orders
                                            </span>
                                        </a>
									{/snippet}
								</Sidebar.MenuButton>
								<Sidebar.MenuButton>
									{#snippet child({ props })}
                                        <a href={`/console/store/${currentStoreId}/managemenu`} {...props} class="text-md flex gap-3 items-center hover:bg-sidebar-accent rounded p-2 {pageName === 'managemenu'? " text-primary border-primary border" : ""}">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="h-6 w-5"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 8h10"/><path d="M7 12h10"/><path d="M7 16h10"/></svg>
                                            <span>
                                                Manage Menu
                                            </span>
                                        </a>
									{/snippet}
								</Sidebar.MenuButton>
								<Sidebar.MenuButton>
									{#snippet child({ props })}
                                        <a href={`/console/store/${currentStoreId}/analytics`} {...props} class="text-md flex gap-3 items-center hover:bg-sidebar-accent rounded p-2 {pageName === 'analytics'? " text-primary border-primary border" : ""}">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="h-6 w-5"><path d="M12 16v5"/><path d="M16 14v7"/><path d="M20 10v11"/><path d="m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15"/><path d="M4 18v3"/><path d="M8 14v7"/></svg>
                                            <span>
                                                Analytics
                                            </span>
                                        </a>
									{/snippet}
								</Sidebar.MenuButton>
							</Sidebar.MenuItem>
					</Sidebar.Menu>
				</Sidebar.GroupContent>
			</Sidebar.Group>
            <Separator/>
			<Sidebar.Group>
				<Sidebar.GroupLabel>SETTING</Sidebar.GroupLabel>
				<Sidebar.GroupContent>
					<Sidebar.Menu>
							<Sidebar.MenuItem class="space-y-1">
								<Sidebar.MenuButton>
									{#snippet child({ props })}
                                        <a href={`/console/store/${currentStoreId}/settings`} {...props} class="text-md flex gap-3 items-center hover:bg-sidebar-accent rounded p-2 {pageName === 'settings'? " text-primary border-primary border" : ""}">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-settings"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
                                            <span>
                                                Setting
                                            </span>
                                        </a>
									{/snippet}
								</Sidebar.MenuButton>
                                <Sidebar.MenuButton>
                                    {#snippet child({ props })}
                                        <a href="/customer/order/new" {...props} class="text-md flex gap-3 items-center hover:bg-sidebar-accent rounded p-2">
                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="h-6 w-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>
                                            <span>
                                                Switch to Customer
                                            </span>
                                        </a>
                                    {/snippet}
                                </Sidebar.MenuButton>
								<Sidebar.MenuButton>
									{#snippet child({ props })}
										<button
                                            onclick={() => toggleTheme()}
                                            class="p-2 rounded-md border transition-colors duration-300 hover:bg-gray-200 dark:hover:bg-zinc-700 bg-background dark:border-zinc-900 w-full text-md flex gap-3 items-center"
                                            aria-label="Toggle Theme"
                                        >
                                            {#if theme === "light"}
                                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
                                            {:else}  
                                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-moon"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
                                            {/if}
                                            <span>
                                                Light Mode
                                            </span>
                                        </button>
									{/snippet}
								</Sidebar.MenuButton>
							</Sidebar.MenuItem>
					</Sidebar.Menu>
				</Sidebar.GroupContent>
			</Sidebar.Group>
	</Sidebar.Content>
</Sidebar.Root>

<style>
    .header-sidebar{
        display: flex;
        justify-content: center;
        align-items: center;
        font-size: 40px;
        font-weight: 300;
        padding: 1rem;
        color: var(--primary);
    }
</style>