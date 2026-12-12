#!/usr/bin/env node
// Scroll showcase video: serve the site, scroll it frame by frame with Playwright, stitch with ffmpeg.
import { createServer } from 'node:http';
import { readFile, mkdir, rm } from 'node:fs/promises';
import { join, extname, normalize, resolve, dirname, sep } from 'node:path';
import { spawnSync } from 'node:child_process';

const USAGE = `usage: node showcase.mjs --dir site/builds/<name> [--out showcase/showcase.mp4]
  [--seconds 20] [--fps 30] [--hold 1] [--mobile]     or  --url http://localhost:5173`;

const args = {};
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  if (!argv[i].startsWith('--')) continue;
  args[argv[i].slice(2)] = argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[++i] : true;
}
const fail = (m) => { console.error(m); process.exit(1); };
if (!args.dir && !args.url) fail(USAGE);

const fps = Number(args.fps ?? 30);
const total = Math.round(Number(args.seconds ?? 20) * fps);
const hold = Math.round(Number(args.hold ?? 1) * fps);
const out = args.out ?? `showcase/showcase${args.mobile ? '-mobile' : ''}.mp4`;
const framesDir = join('showcase', 'frames', args.mobile ? 'mobile' : 'desktop');

const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp4': 'video/mp4', '.webm': 'video/webm',
};

let server;
let url = args.url;
if (!url) {
  const root = resolve(args.dir);
  server = createServer(async (req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = join(root, normalize(p));
    if (file !== root && !file.startsWith(root + sep)) { res.writeHead(403); return res.end(); }
    try {
      const body = await readFile(file);
      res.writeHead(200, { 'Content-Type': TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream' });
      res.end(body);
    } catch { res.writeHead(404); res.end(); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  url = `http://127.0.0.1:${server.address().port}/`;
}

const { chromium } = await import('playwright')
  .catch(() => fail('Playwright missing. Run: npm i -D playwright && npx playwright install chromium'));

const browser = await chromium.launch();
const context = await browser.newContext(args.mobile
  ? { viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }
  : { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
const page = await context.newPage();
await page.goto(url, { waitUntil: 'networkidle' });
await page.evaluate(async () => {
  document.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
  await Promise.all([...document.images].map((img) => img.complete || new Promise((r) => { img.onload = img.onerror = r; })));
  await document.fonts.ready;
});
await page.waitForTimeout(1500);

await rm(framesDir, { recursive: true, force: true });
await mkdir(framesDir, { recursive: true });
const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
const span = Math.max(1, total - 2 * hold);

for (let i = 0; i < total; i++) {
  const t = Math.min(1, Math.max(0, (i - hold) / span));
  const y = max * (0.5 - Math.cos(Math.PI * t) / 2);
  await page.evaluate((y) => {
    if (window.lenis) window.lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo({ top: y, behavior: 'instant' });
    return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  }, y);
  await page.screenshot({ path: join(framesDir, `${String(i).padStart(5, '0')}.png`) });
  if (i % fps === 0) process.stdout.write(`frame ${i}/${total}\r`);
}

await browser.close();
server?.close();

await mkdir(dirname(out), { recursive: true });
const ff = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', join(framesDir, '%05d.png'),
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', out], { stdio: 'inherit' });
if (ff.error || ff.status !== 0) fail('ffmpeg failed. Is ffmpeg installed and on PATH?');
console.log(`\nsaved ${out}`);
