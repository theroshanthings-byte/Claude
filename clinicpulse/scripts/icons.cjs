const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const svg = (s) => `<html><body style="margin:0"><div style="width:${s}px;height:${s}px;background:#0f766e;display:flex;align-items:center;justify-content:center">
  <svg width="${s*0.62}" height="${s*0.62}" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l3-8 4 16 3-8h4"/></svg></div></body></html>`;
  for (const [s, f] of [[192, "icon-192.png"], [512, "icon-512.png"], [180, "apple-touch-icon.png"]]) {
    const p = await b.newPage({ viewport: { width: s, height: s } });
    await p.setContent(svg(s));
    await p.screenshot({ path: "public/" + f });
  }
  await b.close();
})();
