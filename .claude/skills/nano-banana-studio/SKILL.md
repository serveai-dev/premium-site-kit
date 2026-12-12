---
name: nano-banana-studio
description: P3 of the premium site kit. Makes studio-grade product images with Nano Banana 3 through the Gemini API using the kit's own Node script (no MCP) - hero shots from the user's photos with camera, lens and lighting language, product consistency via reference images, transparent PNG cutouts with clean edges, layer splits for parallax, and upscaling. Use when the user pastes P3, asks for product shots, cutouts, parallax layers, or to replace reference videos with images.
---

# Nano Banana studio (P3)

**Main session orchestrates** (subagents can't call each other):
1. `image-director` → shot list only → `architect` review.
2. `image-director` → generate + product check → `architect` review. Loop until `PASS`.

Script: `node .claude/skills/nano-banana-studio/scripts/nb.mjs <command>` (run from the project root; it reads `.env` itself and **never prints the key**). Output goes to `assets/images/`; every call is logged in `assets/images/prompts.md`.

## 0. Before the first image

```bash
node .claude/skills/nano-banana-studio/scripts/nb.mjs check-key
node .claude/skills/nano-banana-studio/scripts/nb.mjs models
```

Pick the Nano Banana 3 id from the list (default `gemini-nano-banana-3`). Different id → pass `--model <id>` or set `NANO_BANANA_MODEL` in `.env`.

## 1. Plan the shot list

From BRIEF.md + REFERENCE.md "Media to replace": one row per image → file name, section, aspect, size, type (shot / cutout / layers), which photos as `--ref`. Show it to the architect before spending credits.

## 2. Commands

| Need | Command |
|---|---|
| Studio shot | `nb.mjs shot --ref input/photos/front.jpg --ref input/photos/side.jpg --prompt "..." --aspect 16:9 --size 2K --out assets/images/hero.png` |
| Transparent cutout | `nb.mjs cutout --ref input/photos/front.jpg --prompt "the product from the reference photos, three-quarter front view" --size 2K --out assets/images/product-cutout.png` |
| Parallax layers | `nb.mjs layers --ref assets/images/hero.png --count 4 --prompt "back to front: backdrop, light haze, product, foreground reflection" --out assets/images/hero-layers/hero.png` → `hero-1.png … hero-4.png` |
| Upscale | `nb.mjs upscale --ref assets/images/hero.png --size 4K --out assets/images/hero-4k.png` |

API rules (Nano Banana 3): up to 14 reference images; sizes `1K 2K 4K 8K`; transparent output is PNG only; upscale takes images only (no text, no aspect); 8K needs a 2K input. Calls can take minutes (timeout 300 s). All outputs carry an invisible SynthID watermark. If a call returns `API 400`, read the message, check the current docs (https://ai.google.dev/gemini-api/docs/image-generation) and adjust flags; `--task <name>` passes a task straight through.

## 3. Prompt recipe (studio language)

Write prompts as blocks, in this order:

1. **Subject** — "the exact <product> from the reference images" + what must stay identical (shape, colour, materials, proportions, details). Never describe a different product.
2. **Camera** — lens/aperture + angle: "100mm macro lens, f/8, eye-level three-quarter view", "35mm, low angle, slight tilt".
3. **Light** — name it: "large softbox from upper left, black flag on the right, thin rim light, controlled specular highlights".
4. **Set** — backdrop + surface: "seamless paper in <brand colour hex>, soft gradient falloff, faint contact shadow".
5. **Output** — framing + empty space for the headline ("product in right third, left two-thirds empty"), mood words from BRIEF.md.

The script always appends: no text, no letters, no logos, no watermarks. Brand names/logos are added later in HTML.

Video stand-ins: a reference hero film becomes a **layered still** (layers → parallax) or 3–6 stills of the same scene (crossfade on scroll).

## 4. Cutouts that stay clean

- Describe only the subject; the script adds the transparency line. Never write "white background" or "checkerboard".
- View the PNG over a dark and a light colour: no white fringe, no halo, subject fully opaque, glass see-through only where real.
- Halo? Re-run `cutout` with `--ref <bad-cutout.png>` and prompt "refine only the outer edge, keep the silhouette and highlights identical".

## 5. Product check (every image)

Compare side by side with `input/photos/`: shape, colour, materials, proportions, small details (buttons, stitching, engravings). Any drift → reject, add the missing detail to the prompt, add more `--ref` angles, re-run. Max 3 tries per image, then report to the architect.

## Done

Shot list complete, all images pass the product check, architect `PASS`. Tell the user: count of images + "→ paste P4".
