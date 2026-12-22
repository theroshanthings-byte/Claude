// @ts-check
import cacheWix from "@wix/astro-wix-hosting-adapter/cache";
import { defineConfig } from "astro/config";
import wix from "@wix/astro";
import wixPages from "@wix/astro-pages";
import wixHostingAdapter from "@wix/astro-wix-hosting-adapter";

export default defineConfig({
  output: "server",
  cache: { provider: cacheWix() },
  routeRules: { "/": { maxAge: 3600 }, "/[...path]": { maxAge: 3600 } },
  integrations: [wix({ htmlEmbeds: { skipStaticSeoTagsOnItemPages: true } }), wixPages()],
  security: { checkOrigin: false },
  adapter: wixHostingAdapter(),
  build: { inlineStylesheets: "always" },
});
