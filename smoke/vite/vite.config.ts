import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/** `--mode map` and `--mode no-map` build the page of that name on its own, so each bundle can be searched. */
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  ...(mode === "map" || mode === "no-map" ? { base: `/${mode}/`, build: { outDir: `dist/${mode}`, rollupOptions: { input: `${mode}.html` } } } : {}),
}));
