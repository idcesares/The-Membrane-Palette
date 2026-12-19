// Export the same artboards readers inspect in the live references.
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const study = process.argv.includes("--art-direction");
const output = path.join(root, "brand", study ? "art-direction" : "social");
const feed = [1080, 1350];
const story = [1080, 1920];
const cover = [1584, 396];
const artboards = study ? {
  diary: feed, pair: feed, challenge: feed,
  look: story, lower: story, ask: story,
  begin: feed, sun: feed, rain: feed, finish: feed,
  chorus: [1080, 1080], rest: [1080, 1080],
  signed: cover, unsigned: cover,
} : {
  "social-profile": [1080, 1080],
  "social-story-draw": story,
  "social-story-translate": story,
  "social-story-compare": story,
  "social-feed": feed,
};

await mkdir(output, { recursive: true });
const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 2200 }, colorScheme: "light" });
  const source = pathToFileURL(path.join(root, "examples", study ? "art-direction.html" : "social-kit.html"));
  await page.goto(source.href);
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (const image of document.images) image.loading = "eager";
    await Promise.all([...document.images].map(image => image.decode()));
  });

  for (const [id, [width, height]] of Object.entries(artboards)) {
    const artwork = page.locator(`#${id}`);
    const exportLayout = await page.addStyleTag({
      content: `body { visibility: hidden; } #${id} { visibility: visible; position: fixed; inset: 0 auto auto 0; inline-size: ${width}px; max-inline-size: none; }`,
    });
    const box = await artwork.boundingBox();
    if (box?.width !== width || box.height !== height) {
      throw new Error(`${id} must render at ${width} × ${height}. Got ${box?.width} × ${box?.height}.`);
    }
    const photo = study && ["diary", "pair", "look", "lower"].includes(id);
    const bytes = await artwork.screenshot({
      animations: "disabled",
      ...(photo ? { type: "jpeg", quality: 92 } : { type: "png" }),
    });
    if (!photo && (bytes.readUInt32BE(16) !== width || bytes.readUInt32BE(20) !== height)) {
      throw new Error(`Captured PNG does not match the dimensions of ${id}`);
    }
    await writeFile(path.join(output, `${id}.${photo ? "jpg" : "png"}`), bytes);
    await exportLayout.evaluate(style => style.remove());
    console.log(`✓ ${id}: ${width} × ${height}`);
  }

  if (study) {
    // Keep the shared vector definitions. No bleed, crop marks or printer profile in this proof.
    await page.evaluate(() => {
      document.body.replaceChildren(document.querySelector(".plates"), document.querySelector("#front"), document.querySelector("#back"));
      document.title = "Cartão de visita · Prova sem sangria";
    });
    await page.addStyleTag({ content: `
      @page { size: 90mm 48mm; margin: 0; }
      body { margin: 0; print-color-adjust: exact; }
      .card-face { width: 90mm; height: 48mm; outline: none; }
      #front { break-after: page; }
    ` });
    await page.pdf({ path: path.join(output, "card-proof.pdf"), preferCSSPageSize: true, printBackground: true });
  }
} finally {
  await browser.close();
}
