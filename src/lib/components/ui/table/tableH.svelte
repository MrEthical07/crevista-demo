<script lang="ts">
	import type { HTMLTableAttributes } from "svelte/elements";
	import type { WithElementRef } from "bits-ui";
	import { cn } from "$lib/utils.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		height, 
		...restProps
	}: {height: string} & WithElementRef<HTMLTableAttributes> = $props();


</script>

<div class={cn("relative w-full rounded-lg overflow-auto", className)} style="height: {height};">
	<table bind:this={ref} class={cn("w-full caption-bottom text-sm", className)} {...restProps}>
		{@render children?.()}
	</table>
</div>

<style>
	.relative::-webkit-scrollbar {
    width: 4px;
}

.relative::-webkit-scrollbar-thumb {
    background-color: rgba(0, 0, 0, 0.3); /* Adjust color as needed */
    border-radius: 4px;
}

.relative::-webkit-scrollbar-track {
    background: transparent;
}
</style>