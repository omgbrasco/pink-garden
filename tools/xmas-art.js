// Rebuilds assets/*-xmas.webp from tools/xmas-art.html. Needs a static server on the repo root and Playwright:
//   python3 -m http.server 8765 &   then   node tools/xmas-art.js
const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  p.on("pageerror", e => { console.error(e); process.exitCode = 1; });
  await p.goto((process.env.DUMPLING_URL || "http://localhost:8765") + "/tools/xmas-art.html");
  const art = await p.evaluate("build()");
  for (const k in art) {
    const buf = Buffer.from(art[k].split(",")[1], "base64");
    fs.writeFileSync(path.join(__dirname, "..", "assets", k + ".webp"), buf);
    console.log(k, Math.round(buf.length / 1024) + " KB");
  }
  await b.close();
})();
