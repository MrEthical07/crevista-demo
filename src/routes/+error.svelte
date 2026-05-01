<script lang="ts">
	import { goto } from '$app/navigation';
    import { page } from '$app/state';
    import { Button } from '$lib/components/ui/button';
</script>

<main class="w-full h-full bg-background flex flex-col items-center gap-10 pt-4">
    <div class="text-content">
        <div class="heading lg:text-[90px] text-[50px] text-primary w-full text-center md:text-[70px] sm:text-[50px]">
            {#if page.status === 404}
                Oops! This page got lost.
            {:else if page.error?.code === 403}
                Access Denied.
            {:else if page.error?.code === 401}
                You need to sign in first.
            {:else if page.error?.code === 500}
                Something went wrong on our end.
            {/if}
        </div>
        <div class="subline text-[24px] text-muted-foreground w-full text-center">
            {#if page.status === 404}
                The page you are looking for does not exist or has been moved.
            {:else if page.error?.code === 403}
                You do not have permission to view this page.
            {:else if page.error?.code === 401}
                This page is only accessible for authorized users.
            {:else if page.error?.code === 500 || page.status === 500}
                Please try again later. If the error persists, contact support@crevista.demo.
            {/if}
        </div>
    </div>
    <div class="cta">
        {#if page.error?.code === 401}
            <Button variant="outline" onclick={() => { goto('/customer/auth/login') }} class="border-primary text-[22px] text-primary border-2" >Open Login</Button>
        {:else}
            <Button variant="outline" onclick={() => { goto('/') }} class="border-primary text-[22px] text-primary border-2" >Back To Portal Selector</Button>
        {/if}
        </div>
    <div class="svg pt-4">
        {#if page.status === 404}
            <img src="/404.svg" alt="404 error">
        {:else if page.error?.code === 403}
            <img src="/403.svg" alt="403 error">
        {:else if page.error?.code === 401}
            <img src="/401.svg" alt="403 error">
        {:else if page.error?.code === 500 || page.status === 500}
            <img src="/500.svg" alt="500 error">
        {/if}
    </div>
    <div class="footer p-4 flex flex-col gap-2">
        <div class="foot mb-8 mt-8">
            CREVISTA
        </div>
    </div>
</main>

<style>
    .footer{
        z-index: 10;
        background-image: url('/nnnoise.svg');
        width: 100%;
    }
    .foot{
        border-top: 2px solid var(--border);
        border-bottom: 2px solid var(--border);
        font-size: 60px;
        font-weight: 200;
        line-height: 120%;
        width: 100%;
        text-align: center;
        padding: 5px;
        position: relative;
        color: var(--muted);
    }
    .svg img {
        height: 45vh;
        max-height: 500px;
    }
</style>