// @ts-check
// Every page is finished HTML at build time; the booking form talks to Wix from the browser.
import { writeFile } from "node:fs/promises";
import { defineConfig } from "astro/config";

const site = "https://headless-fyhqntmlgbr-eagaloid-1408.wix-site-host.com"; // change when the clinic's domain is connected

/** Writes sitemap.xml from the pages Astro built. */
const sitemap = {
  name: "sitemap",
  hooks: {
    "astro:build:done": async ({ dir, pages }) => {
      const urls = pages.map(p => "/" + p.pathname.replace(/\/$/, "")).filter(p => p !== "/404").sort();
      await writeFile(new URL("sitemap.xml", dir), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${site}${u}</loc></url>`).join("\n")}\n</urlset>\n`);
    },
  },
};

export default defineConfig({
  output: "static",
  site,
  integrations: [sitemap],
  build: { inlineStylesheets: "always", format: "directory" },
});
