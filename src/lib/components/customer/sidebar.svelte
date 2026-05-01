<script>
    import { Button } from "$lib/components/ui/button/index.ts";
    let isSidebarOpen = $state(false);
    let { color, pageTitle } = $props();
    function toggleSidebar() {
        isSidebarOpen = !isSidebarOpen;
    }

    function closeSidebar() {
        isSidebarOpen = false;
    }

    
    import { page } from '$app/state';
	const user = page.data.user;
</script>

<div>
    <button class="menu-icon flex flex-row justify-center " aria-label="Open-Menu" style="color:{color}" onclick={toggleSidebar}>
        <svg xmlns="http://www.w3.org/2000/svg" width="35" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-menu"><line x1="4" x2="22" y1="13" y2="13"/><line x1="4" x2="22" y1="6" y2="6"/><line x1="4" x2="22" y1="20" y2="20"/></svg>
    </button>
    <div class="sidebar {isSidebarOpen ? 'open' : ''}">
        <button aria-label="Close-Menu" class="close-btn" onclick={closeSidebar}>
            <svg xmlns="http://www.w3.org/2000/svg" width="35" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
        <div class="sidebar-main flex flex-col gap-5">
            <div class="Top-side">
                <div class="header">
                    CREVISTA
                </div>
                <div class="link-list flex flex-col gap-2 bg-background">
                    <Button variant="link">
                        <svg xmlns="http://www.w3.org/2000/svg" class="link-icon {pageTitle === 'Menu' ? 'active' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
                        <a href="/customer/order/new" class="link-text {pageTitle === 'Menu' ? 'active' : ''}">Home</a>            
                    </Button>
                    <Button variant="link">
                        <svg xmlns="http://www.w3.org/2000/svg" class="link-icon {pageTitle === 'Order' ? 'active' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
                        <a href="/customer/order/new" class="link-text {pageTitle === 'Order' ? 'active' : ''}" >Order</a>            
                    </Button>
                    <Button variant="link">
                        <svg xmlns="http://www.w3.org/2000/svg" class="link-icon {pageTitle === 'Past Orders' ? 'active' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>
                        <a href="/customer/order/history" class="link-text {pageTitle === 'Past Orders' ? 'active' : ''}">Past Orders</a>            
                    </Button>
                    <Button variant="link">
                        <svg xmlns="http://www.w3.org/2000/svg"  class="link-icon {pageTitle === 'Receipts' ? 'active' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" ><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M14 8H8"/><path d="M16 12H8"/><path d="M13 16H8"/></svg>
                        <a href="/customer/receipt/history" class="link-text {pageTitle === 'Receipts' ? 'active' : ''}">Receipts</a>            
                    </Button>
                    <Button variant="link">
                        <svg xmlns="http://www.w3.org/2000/svg" class="link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>
                        <a href="/console/login" target="_blank" rel="noopener noreferrer" class="link-text">Switch to Console</a>
                    </Button>
                </div>
            </div>
            <div class="footer">
                {#if user}
                <div class="profile-card flex flex-row justify-between items-center bg-background p-2">
                    <div class="number">{user.mobNum}</div>
                    <form method="POST" action="/customer/auth/logout" class="logout-form">
                        <Button type="submit" variant="outline" size="sm">Logout</Button>
                    </form>
                </div>
                {:else}
                <a href="/customer/auth/login" class="profile-card flex flex-row gap-1 justify-between align-center bg-background p-3">
                    <div>
                        Login Now
                    </div>
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-log-in"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" x2="3" y1="12" y2="12"/></svg>
                </a>
                {/if}
            </div>
        </div>
        
    </div>
</div>




<style>

    .link-list{
        border-radius: var(--radius);
        padding-top: 10px;
        padding-bottom: 10px;
        margin-top: 20px;
        position: relative;
    }

    .number{
        color: var(--foreground);
        font-size: 14px;
        font-weight: 500;
    }

    .logout-form{
        margin: 0;
    }

    .profile-card{
        border-radius: var(--radius);
        position: relative;
        top: 80%;
    }

    .link-text{
        font-size: 18px;
        color: var(--foreground);
        width: 100%;
        text-align: left;
        font-weight: 400;
    }

    .link-text.active{
        color: var(--primary);
    }

    .link-icon{
        width: 24px;
        height: 24px;
        color: var(--foreground);
        stroke: var(--foreground);
        font-weight: 300;
    }

    .link-icon.active{
        color: var(--primary);
        stroke: var(--primary);
    }

    .menu-icon {
        width: 30px;
        cursor: pointer;
        position: relative;;
        top: 2px;
        left: 2px;
        z-index: 2;
    }

    .sidebar-main{
        height: fit-content;
    }

    .sidebar {
        position: absolute;
        top: 0;
        left: 0;
        height: 100%;
        overflow: hidden;
        width: 270px;
        background-color: #333;
        color: var(--primary);
        transform: translateX(-100%);
        opacity: 0;
        transition: all 0.3s ease;
        padding: 20px;
        z-index: 1001;
        background-color: hsl(138, 76%, 97%);
        border-right: 2px solid var(--primary);
    }

    .sidebar.open {
        opacity: 1;
        transform: translateX(0);
    }

    .header{
        font-size: 45px;
        border-bottom: 2px solid var(--primary);
        border-top: 2px solid var(--primary);
        text-align: center;
        font-weight: 300;
    }

    .close-btn {
        cursor: pointer;
        font-size: 24px;
        margin-bottom: 20px;
        color: var(--primary);
    }

    
</style>
