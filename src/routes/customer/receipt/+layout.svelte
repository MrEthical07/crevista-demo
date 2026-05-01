<script lang="ts">
	let { children } = $props();
</script>

<div class="min-h-screen flex flex-col items-center bg-muted/30 w-full overflow-x-hidden">

	<div class="w-full">
		{@render children()}
	</div>

	<div class="w-full flex flex-col items-center gap-4 py-4 text-center bg-primary/10 border-t">
		<div class="text-sm sm:text-base text-primary font-medium">
			Order from Anywhere, Pick Up When Ready!
		</div>
		<div class="flex items-center text-sm text-gray-600">
			<a href="/customer/order/new" class="hover:text-primary transition">Home</a>
			<span class="mx-2 text-gray-400">|</span>
			<a href="/customer/order/new" class="hover:text-primary transition">Order</a>
			<span class="mx-2 text-gray-400">|</span>
			<a href="/customer/order/history" class="hover:text-primary transition">Past Orders</a>
			<span class="mx-2 text-gray-400">|</span>
			<a href="/customer/receipt/history" class="hover:text-primary transition">Receipts</a>
			<span class="mx-2 text-gray-400">|</span>
			<a href="/console/login" target="_blank" rel="noopener noreferrer" class="hover:text-primary transition">
			Switch to Console
			</a>
		</div>
		<div class="w-full max-w-125 border-t border-gray-200"></div>
		<div class="text-xl text-gray-500">
			Crevista
		</div>
	</div>
</div>