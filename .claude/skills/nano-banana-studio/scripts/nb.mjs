#!/usr/bin/env node
// Nano Banana 3 via the Gemini Interactions API. No dependencies. Never prints the key.
import { readFileSync, writeFileSync, appendFileSync, mkdirSync } from 'node:fs';
import { dirname, extname, basename } from 'node:path';
import assert from 'node:assert/strict';

function loadEnv() {
  try {
    for (const line of readFileSync('.env', 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([\w.]+)\s*=\s*(.*?)\s*$/);
      if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
    }
  } catch { /* no .env: use the environment */ }
}
loadEnv();

const API = 'https://generativelanguage.googleapis.com/v1beta';
const DEFAULT_MODEL = process.env.NANO_BANANA_MODEL || 'gemini-nano-banana-3';
const LOG = 'assets/images/prompts.md';
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
const EXT = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp', 'image/svg+xml': '.svg' };
const NO_TEXT = 'No text, no letters, no logos, no watermarks drawn in the image.';
const CUTOUT = 'Isolated subject on a transparent background. Keep the subject fully opaque with clean, crisp edges, no halo, no fringe, no drop shadow.';

const USAGE = `usage: node nb.mjs <command> [options]
  check-key                                   is GEMINI_API_KEY set? (never prints it)
  models [--all]                              list image models (find the Nano Banana 3 id)
  shot    --prompt "..." --out f.png [--ref photo.jpg ...] [--aspect 16:9] [--size 2K] [--bg auto|opaque|transparent]
  cutout  --prompt "..." --out f.png [--ref photo.jpg ...] [--aspect 1:1] [--size 2K]
  layers  --ref scene.png --out dir/name.png [--count 4] [--prompt "back to front: sky, wall, product, glass"]
  upscale --ref f.png --out f-4k.png [--size 4K]
  self-test                                   offline check of the request builder
  any command: [--model id] [--task name]     (NANO_BANANA_MODEL in .env also sets the model)
  The output format follows the --out extension (.png .jpg .webp). Transparent needs .png.`;

export function parseArgs(argv) {
  const [cmd, ...rest] = argv;
  const o = { cmd, ref: [] };
  for (let i = 0; i < rest.length; i++) {
    if (!rest[i].startsWith('--')) continue;
    const k = rest[i].slice(2);
    const v = rest[i + 1] !== undefined && !rest[i + 1].startsWith('--') ? rest[++i] : true;
    if (k === 'ref') o.ref.push(v); else o[k] = v;
  }
  return o;
}

const fail = (msg) => { console.error(msg); process.exit(1); };

function imagePart(path) {
  const mime = MIME[extname(path).toLowerCase()] ?? fail(`unsupported image type: ${path} (use png, jpg, webp)`);
  return { type: 'image', mime_type: mime, data: readFileSync(path).toString('base64') };
}

export function buildBody(o, readImage = imagePart) {
  let text = o.prompt === true ? '' : (o.prompt ?? '');
  const rf = { type: 'image' };
  let task = o.task;
  if (o.cmd === 'cutout') { text = `${text} ${CUTOUT}`; o.bg = 'transparent'; }
  if (o.cmd === 'layers') text = `Decompose this image into ${o.count ?? 4} separate full-canvas PNG layers, back to front, each layer transparent except its own element. ${text}`;
  if (o.cmd === 'upscale') { task ??= 'upscale'; text = ''; o.size ??= '4K'; delete o.aspect; }
  if (text) text = `${text.trim()} ${NO_TEXT}`;
  if (o.aspect) rf.aspect_ratio = o.aspect;
  if (o.size) rf.image_size = o.size;
  if (o.bg && o.bg !== true) rf.background = o.bg;
  const outMime = typeof o.out === 'string' ? MIME[extname(o.out).toLowerCase()] : undefined;
  if (o.cmd === 'layers' || rf.background === 'transparent') rf.mime_type = 'image/png';
  else if (outMime) rf.mime_type = outMime;
  const input = o.ref.map(readImage);
  if (text) input.push({ type: 'text', text });
  const body = { model: o.model || DEFAULT_MODEL, input, response_format: rf };
  if (task) body.generation_config = { image_config: { task } };
  return body;
}

export function extractImages(json) {
  return (json.steps ?? [])
    .filter((s) => s.type === 'model_output')
    .flatMap((s) => s.content ?? [])
    .filter((c) => c.type === 'image' && c.data);
}

export function outputPaths(out, cmd, images) {
  const base = out.slice(0, out.length - extname(out).length);
  return images.map((img, i) => {
    const ext = EXT[img.mime_type] || extname(out) || '.png';
    if (cmd === 'layers') return `${base}-${i + 1}${ext}`;
    return i === 0 ? out : `${base}-${i + 1}${ext}`;
  });
}

function apiKey() {
  return process.env.GEMINI_API_KEY || fail('GEMINI_API_KEY is missing. Put it in .env (never paste it in chat).');
}

async function call(path, init = {}) {
  const res = await fetch(`${API}/${path}`, {
    ...init,
    headers: { 'x-goog-api-key': apiKey(), 'Content-Type': 'application/json', 'Api-Revision': '2026-05-20' },
    signal: AbortSignal.timeout(300_000),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) fail(`API ${res.status}: ${json.error?.message ?? res.statusText}`);
  return json;
}

async function models(all) {
  const json = await call('models?pageSize=1000');
  for (const m of json.models ?? []) {
    if (all || /image|banana/i.test(`${m.name} ${m.displayName}`)) console.log(`${m.name.replace('models/', '')}  —  ${m.displayName ?? ''}`);
  }
}

function validate(o) {
  if (typeof o.out !== 'string') fail('--out <file> is required');
  if (o.ref.some((r) => typeof r !== 'string')) fail('--ref needs a file path');
  if (['shot', 'cutout'].includes(o.cmd) && typeof o.prompt !== 'string') fail('--prompt "..." is required');
  if (['layers', 'upscale'].includes(o.cmd) && !o.ref.length) fail('--ref <image> is required');
  const ext = extname(o.out).toLowerCase();
  if (!MIME[ext]) fail('--out must end in .png, .jpg or .webp');
  if ((o.cmd === 'cutout' || o.cmd === 'layers' || o.bg === 'transparent') && ext !== '.png') fail('transparent output needs a .png --out');
}

async function generate(o) {
  validate(o);
  const body = buildBody(o);
  const imgs = extractImages(await call('interactions', { method: 'POST', body: JSON.stringify(body) }));
  if (!imgs.length) fail('No image returned (blocked or refused). Rephrase the prompt and retry.');
  mkdirSync(dirname(o.out), { recursive: true });
  const files = outputPaths(o.out, o.cmd, imgs);
  imgs.forEach((img, i) => { writeFileSync(files[i], Buffer.from(img.data, 'base64')); console.log(`saved ${files[i]}`); });
  if (o.cmd !== 'layers' && imgs.length > 1) console.log(`note: ${imgs.length} images returned; the first is ${o.out}`);
  const text = body.input.find((p) => p.type === 'text')?.text ?? '(no text)';
  mkdirSync(dirname(LOG), { recursive: true });
  appendFileSync(LOG, `- **${files.map((f) => basename(f)).join(', ')}** · ${o.cmd} · ${body.model} · ${o.size ?? 'default'} · bg ${o.bg ?? 'auto'} · refs: ${o.ref.join(', ') || 'none'}\n  ${text}\n`);
}

function selfTest() {
  const fake = (p) => ({ type: 'image', mime_type: 'image/png', data: p });
  const o = parseArgs(['cutout', '--prompt', 'a watch', '--ref', 'a.jpg', '--ref', 'b.png', '--size', '2K', '--out', 'x/c.png']);
  assert.deepEqual(o.ref, ['a.jpg', 'b.png']);
  const b = buildBody(o, fake);
  assert.equal(b.response_format.background, 'transparent');
  assert.equal(b.response_format.mime_type, 'image/png');
  assert.equal(b.input.length, 3);
  assert.match(b.input[2].text, /transparent background.*No text/);
  assert.equal(buildBody(parseArgs(['shot', '--prompt', 'p', '--out', 'h.jpg']), fake).response_format.mime_type, 'image/jpeg');
  const u = buildBody(parseArgs(['upscale', '--ref', 'x.png', '--aspect', '1:1', '--out', 'u.png']), fake);
  assert.equal(u.generation_config.image_config.task, 'upscale');
  assert.equal(u.response_format.aspect_ratio, undefined);
  assert.equal(u.response_format.image_size, '4K');
  assert.equal(u.input.length, 1);
  const imgs = extractImages({ steps: [{ type: 'thought' }, { type: 'model_output', content: [{ type: 'text', text: 'hi' }, { type: 'image', mime_type: 'image/png', data: 'AA==' }] }] });
  assert.equal(imgs.length, 1);
  const two = [{ mime_type: 'image/png' }, { mime_type: 'image/png' }];
  assert.deepEqual(outputPaths('a/hero.png', 'shot', two), ['a/hero.png', 'a/hero-2.png']);
  assert.deepEqual(outputPaths('a/hero.png', 'layers', two), ['a/hero-1.png', 'a/hero-2.png']);
  console.log('self-test ok');
}

const o = parseArgs(process.argv.slice(2));
switch (o.cmd) {
  case 'check-key': console.log(process.env.GEMINI_API_KEY ? 'GEMINI_API_KEY: set' : 'GEMINI_API_KEY: MISSING'); break;
  case 'models': await models(o.all); break;
  case 'shot': case 'cutout': case 'layers': case 'upscale': await generate(o); break;
  case 'self-test': selfTest(); break;
  default: console.log(USAGE);
}
