import adapter from "@sveltejs/adapter-node";
import { sveltekit } from "@sveltejs/kit/vite";
import { svelteDevtools } from "@sveltejs/vite-devtools-svelte";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import wasm from "vite-plugin-wasm";

export default defineConfig({
	plugins: [
		svelteDevtools(),
		wasm(),
		tailwindcss(),
		sveltekit({
			preprocess: vitePreprocess(),

			adapter: adapter(),

			csrf: {
				trustedOrigins: ["https://www.gurkz.me", "https://gurkz.me"]
			},

			experimental: {
				remoteFunctions: true
			},

			compilerOptions: {
				experimental: {
					async: true
				}
			},

			paths: {
				origin: "https://www.gurkz.me"
			}
		})
	],
	build: {},
	devtools: { apply: "serve", clientAuth: true }
});
