// Local preview without the Wix runtime: npx astro build --config astro.local.mjs, then serve .local/
import { defineConfig } from "astro/config";
export default defineConfig({ output: "static", outDir: ".local", site: "https://example.test", build: { inlineStylesheets: "always", format: "file" } });
