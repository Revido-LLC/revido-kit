import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { readdirSync } from "node:fs";
const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const vitestRequire = createRequire(require.resolve("vitest/package.json"));
const { createServer } = await import(vitestRequire.resolve("vite"));
const pnpmStore = resolve(here, "../node_modules/.pnpm");
const postcssPackage = readdirSync(pnpmStore).find((name) => name.startsWith("@tailwindcss+postcss@"));
if (!postcssPackage) throw new Error("Playwright fixture requires @tailwindcss/postcss");
const tailwind = createRequire(resolve(pnpmStore, postcssPackage, "node_modules/@tailwindcss/postcss/package.json"))("@tailwindcss/postcss");
const server = await createServer({
  configFile: false,
  root: resolve(here, "fixture"),
  esbuild: { jsx: "automatic" },
  css: { postcss: { plugins: [tailwind()] } },
  server: { host: "127.0.0.1", port: Number(process.env.HEEDBOX_E2E_PORT ?? 4327), strictPort: true, fs: { allow: [resolve(here, "../../..")] } },
});
await server.listen();
console.log("Isolated Kit chat fixture ready");
