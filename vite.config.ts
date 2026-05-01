import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
	plugins: [tailwindcss(), sveltekit()],
	server: {
		host: false, // Allows external access
		port: 5174, // Change this if needed
		allowedHosts: ['.ngrok-free.app'] // Allows all ngrok subdomains
	}
});
