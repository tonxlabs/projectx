// Renders the hero tunnel (tunnel.html) to looping MP4s in public/videos/hero/.
// Usage: node scripts/hero-tunnel/render.mjs   (needs Playwright's Chromium and ffmpeg)
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "../../public/videos/hero");
const FPS = 24;
const SECONDS = 24; // one full loop: see PERIOD in tunnel.html

const variants = [
  { name: "tunnel-desktop-light", theme: "light", layout: "desktop", width: 1600, height: 900 },
  { name: "tunnel-desktop-dark", theme: "dark", layout: "desktop", width: 1600, height: 900 },
  { name: "tunnel-phone-light", theme: "light", layout: "phone", width: 540, height: 960 },
  { name: "tunnel-phone-dark", theme: "dark", layout: "phone", width: 540, height: 960 },
];
const only = process.argv[2];

mkdirSync(out, { recursive: true });
const browser = await chromium.launch(
  process.env.PLAYWRIGHT_CHROMIUM_PATH
    ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH }
    : {},
);
await Promise.all(
  variants
    .filter((v) => !only || v.name === only)
    .map(async (v) => {
      const frames = join(here, ".frames", v.name);
      rmSync(frames, { recursive: true, force: true });
      mkdirSync(frames, { recursive: true });
      const page = await browser.newPage({ viewport: { width: v.width, height: v.height } });
      const url = pathToFileURL(join(here, "tunnel.html"));
      url.search = `theme=${v.theme}&layout=${v.layout}`;
      await page.goto(url.href);
      await page.evaluate(() => window.ready);
      // The first frames after the page loads can come out without the clips painted,
      // so render a second of throwaway frames first (they wrap round from the loop end).
      const total = FPS * SECONDS;
      for (let i = -FPS; i < total; i++) {
        await page.evaluate((t) => window.seek(t), ((i + total) % total) / FPS);
        const shot = await page.screenshot();
        if (i >= 0) writeFileSync(join(frames, `${String(i).padStart(4, "0")}.png`), shot);
      }
      await page.close();
      const enc = (args, file) =>
        execFileSync("ffmpeg", [
          "-v",
          "error",
          "-y",
          "-framerate",
          String(FPS),
          "-i",
          join(frames, "%04d.png"),
          ...args,
          join(out, file),
        ]);
      enc(
        [
          "-c:v",
          "libx264",
          "-preset",
          "slow",
          "-crf",
          "27",
          "-pix_fmt",
          "yuv420p",
          "-movflags",
          "+faststart",
          "-g",
          String(FPS * 2),
        ],
        `${v.name}.mp4`,
      );
      execFileSync("ffmpeg", [
        "-v",
        "error",
        "-y",
        "-i",
        join(frames, "0000.png"),
        "-quality",
        "70",
        join(out, `${v.name}.webp`),
      ]);
      rmSync(frames, { recursive: true, force: true });
      console.log("rendered", v.name);
    }),
);
await browser.close();
