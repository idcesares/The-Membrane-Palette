// Manual offline masters. Each frame is a function of score time, independent of machine speed.
import { chromium } from "playwright";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL(".", import.meta.url));
const out = join(dir, "../../brand/motion");
const tmp = await mkdtemp(join(tmpdir(), "membrane-"));
const ffmpeg = (...args) => execFileSync("ffmpeg", ["-loglevel", "error", "-y", ...args]);
const fps = 30;
const browser = await chromium.launch();
try {
  execFileSync("python3", [join(dir, "weather.py")], { cwd: tmp });
  for (const [study, name, seconds, still, size] of [
    ["arc", "Arco", 14, 4, "540:960"],
    ["pause", "Pausa", 8, 1.5, "720:720"],
  ]) {
    const page = await browser.newPage();
    await page.goto(new URL(study + ".html", import.meta.url).href);
    await page.evaluate(async () => {
      for (const font of ['550 57px Fraunces', 'italic 450 57px Fraunces', '740 175px "Instrument Sans"']) {
        if (!(await document.fonts.load(font, "você vê?")).length) throw Error(font);
      }
      await document.fonts.ready;
    });
    const prefix = join(tmp, study);
    for (let i = 0; i < seconds * fps; i++) {
      const data = await page.evaluate(time => window.render(time), i / fps);
      await writeFile(prefix + i + ".jpg", Buffer.from(data, "base64"));
    }
    await page.close();
    const audio = study === "arc" ? ["-i", join(tmp, "weather.wav"), "-c:a", "aac", "-b:a", "192k"] : ["-an"];
    const movie = join(out, "Membrane-" + name + ".mp4");
    ffmpeg("-framerate", fps, "-i", prefix + "%d.jpg", ...audio,
      "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-pix_fmt", "yuv420p", "-movflags", "+faststart", movie);
    ffmpeg("-ss", still, "-i", movie, "-frames:v", "1", "-vf", "scale=" + size, "-q:v", "2", join(out, study + ".jpg"));
  }
} finally {
  await browser.close();
  await rm(tmp, { recursive: true, force: true });
}
