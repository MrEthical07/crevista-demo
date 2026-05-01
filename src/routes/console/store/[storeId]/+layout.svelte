<script lang="ts">
    import * as Sidebar from "$lib/components/ui/sidebar/index.js";
    import AppSidebar from "$lib/components/sidebar/app-sidebar.svelte";
    
    let { children } = $props();

    let sidebarState = $state(true);
   </script>
    
   <Sidebar.Provider open={sidebarState}>
    <AppSidebar />
    <main>
     {@render children?.()}
    </main>
   </Sidebar.Provider>

   <style>
    main {
        width: 100%;
        height: 100%;
    }
   </style>