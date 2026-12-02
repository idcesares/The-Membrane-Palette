// Export the same artboards readers inspect in the live social reference.
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = path.join(root, "brand", "social");
const artboards = {
  "social-profile": 1080,
  "social-story-draw": 1920,
  "social-story-translate": 1920,
  "social-story-compare": 1920,
  "social-feed": 1350,
};

await mkdir(output, { recursive: true });
const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 2200 }, colorScheme: "light" });
  const source = pathToFileURL(path.join(root, "examples", "social-kit.html"));
  await page.goto(source.href);
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (const image of document.images) image.loading = "eager";
    await Promise.all([...document.images].map(image => image.decode()));
  });

  for (const [id, height] of Object.entries(artboards)) {
    const artwork = page.locator(`#${id}`);
    const exportLayout = await page.addStyleTag({
      content: `body { visibility: hidden; } #${id} { visibility: visible; position: fixed; inset: 0 auto auto 0; inline-size: 1080px; max-inline-size: none; }`,
    });
    const box = await artwork.boundingBox();
    if (box?.width !== 1080 || box.height !== height) {
      throw new Error(`${id} must render at 1080 × ${height}. Got ${box?.width} × ${box?.height}.`);
    }
    const png = await artwork.screenshot({ animations: "disabled" });
    if (png.readUInt32BE(16) !== 1080 || png.readUInt32BE(20) !== height) {
      throw new Error(`Captured PNG does not match the dimensions of ${id}`);
    }
    await writeFile(path.join(output, `${id}.png`), png);
    await exportLayout.evaluate(style => style.remove());
    console.log(`✓ ${id}: 1080 × ${height}`);
  }
} finally {
  await browser.close();
}
