<script>
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	
	onMount(() => {
		goto('/dashboard');
	});
</script>

<div class="flex items-center justify-center min-h-screen">
	<div class="text-center">
		<h1 class="text-3xl font-bold mb-4">Metrics Dashboard</h1>
		<p class="text-gray-600 dark:text-gray-400">Redirecting to dashboard...</p>
	</div>
</div>

