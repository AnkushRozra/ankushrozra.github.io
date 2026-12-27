// Redraws world/miniature.webp (the loading screen) from the 3D world. Run it after changing how the island looks.
// Needs the local preview running, Playwright, Edge and ffmpeg:  node scripts/miniature.mjs <folder with node_modules/playwright>
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const { chromium } = createRequire(join(process.argv[2], "x.js"))("playwright");
const N = 36, dir = mkdtempSync(join(tmpdir(), "mini-"));
const browser = await chromium.launch({ channel: "msedge", args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.route("**/world/world.js*", async (r) => {
  const js = (await (await r.fetch()).text()).replace("antialias: true", "antialias: true, alpha: true, preserveDrawingBuffer: true")
    .replace("const wait = (ms)", `window.shoot = (angle) => {
      gl.setAnimationLoop(null); opening = 1; spin = spinTo = angle; frame(performance.now()); frame(performance.now());
      const sky = scene.background; scene.background = null; gl.setClearColor(0, 0); gl.setPixelRatio(1); gl.setSize(1320, 1080, false);
      cam.clearViewOffset(); Object.assign(cam, { left: -22, right: 22, top: 18, bottom: -18 }); cam.updateProjectionMatrix(); gl.render(scene, cam); scene.background = sky;
      return canvas.toDataURL("image/png");
    };\nconst wait = (ms)`);
  await r.fulfill({ body: js, contentType: "text/javascript" });
});
await page.goto("http://127.0.0.1:8460/");
await page.waitForTimeout(4500);
for (let i = 0; i < N; i++) writeFileSync(join(dir, `${i}.png`), Buffer.from((await page.evaluate((a) => shoot(a), (i / N) * Math.PI * 2)).split(",")[1], "base64"));
await browser.close();
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", join(dir, "%d.png"), "-vf", `scale=330:270:flags=lanczos,format=rgba,lutrgb=a=if(lt(val\\,20)\\,0\\,val),tile=1x${N}`, "-frames:v", "1", "-c:v", "libwebp", "-pix_fmt", "yuva420p", "-quality", "62", "-compression_level", "6", "world/miniature.webp"]);
rmSync(dir, { recursive: true });
