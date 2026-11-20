// Rasterise watercolour SVG layers to transparent PNGs in assets/art/.
// Usage: node art/build.mjs [sceneName ...]   (no args = all scenes)
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { readdirSync, mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "..", "assets", "art");
const svgDir = join(here, "out-svg");
mkdirSync(outDir, { recursive: true });
mkdirSync(svgDir, { recursive: true });

const want = process.argv.slice(2);
const files = readdirSync(join(here, "scenes")).filter((f) => f.endsWith(".mjs") && (!want.length || want.includes(f.replace(".mjs", ""))));

const browser = await chromium.launch();
for (const f of files) {
  const mod = await import(pathToFileURL(join(here, "scenes", f)).href);
  const layers = mod.default();
  for (const L of layers) {
    const page = await browser.newPage({ deviceScaleFactor: L.dpr || 1 });
    writeFileSync(join(svgDir, L.file + ".svg"), L.svg);
    await page.setViewportSize({ width: L.w, height: L.h });
    await page.setContent(`<!doctype html><html><body style="margin:0;background:transparent">${L.svg}</body></html>`);
    await page.waitForTimeout(50);
    const t = Date.now();
    await page.screenshot({ path: join(outDir, L.file + (L.jpg ? ".jpg" : ".png")), omitBackground: !L.jpg, type: L.jpg ? "jpeg" : "png", quality: L.jpg ? 90 : undefined, clip: { x: 0, y: 0, width: L.w, height: L.h } });
    console.log(`${L.file}  ${L.w}x${L.h}@${L.dpr || 1}  ${Date.now() - t}ms`);
    await page.close();
  }
}
await browser.close();
