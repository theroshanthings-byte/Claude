// Minimal service worker: enables "Add to Home Screen" install; network-first, no caching of clinic data.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
