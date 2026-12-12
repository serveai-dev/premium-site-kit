---
name: premium-build
description: P4 and P5 of the premium site kit. Builds the landing page one section at a time with the ScrollCraft and frontend-design skills - each section goes build, QA, architect review, fix, then next - and finishes with full QA and a scroll showcase video (Playwright frames + ffmpeg). Use when the user pastes P4 or P5, says "build the site", "next section", "final QA" or "make the showcase video".
---

# Premium build (P4 → P5)

Inputs: `REFERENCE.md`, `BRIEF.md`, `assets/images/`. Rules: `CLAUDE.md` (never copy the reference, one section at a time, architect gate).

**Who runs what:** the main session orchestrates. Subagents can't call each other, so the main session sends each builder's result to `qa-tester`, then QA + result to `architect`, then the FIX list back to the builder.

**Build dir:** `site/builds/<name>/`, where `<name>` is the product slug written in BRIEF.md (`Build dir:` line). Everything served lives inside it.

## 0. Plan (once)

1. Ask the `architect` agent for the **build plan**: stack decision, design tokens, file layout, and the section list from BRIEF.md with an owner per section:
   - `section-builder-pro` → layered hero, pinned/scrubbed scroll, horizontal timelines, canvas/frame sequences
   - `section-builder` → text blocks, tables, forms, footer, nav
2. Stack default: plain HTML/CSS/JS, no build step. GSAP + ScrollTrigger (+ SplitText) and Lenis, pinned versions (jsDelivr or vendored). Fonts from `fonts/` via `@font-face`. Expose Lenis as `window.lenis`. `prefers-reduced-motion` = no pin/scrub, simple fades.
3. Use ScrollCraft (`/nateherk-design:scroll-craft`) for its method (brief → grammar → score → build → verify) and its engine. Its workspace is `site/` (see `.scrollcraft.json`), so the page lives in `site/builds/<name>/`. Give it our PNGs from `assets/images/` as the user's own assets; do **not** use its kie.ai generator. Use Anthropic's `frontend-design` skill for type, palette and layout judgment. If either plugin is missing, run `site-setup` first.
4. Builder 1 creates the **shell first** in the build dir: `index.html`, `tokens.css` (colours, type scale, spacing, easing), `main.js` (Lenis + ScrollTrigger setup), nav, empty `<section id="...">` per planned section. Architect reviews the shell before section 1.
5. **Assets into the build dir** (the site is served from it, so root `assets/` and `fonts/` would 404). Relative paths only. Redo after any new image:
   ```bash
   B=site/builds/<name>; mkdir -p $B/img $B/fonts && cp -r fonts/. $B/fonts/
   find assets/images -type f \( -name '*.png' -o -name '*.jpg' -o -name '*.webp' \) | while read -r f; do
     r="${f#assets/images/}"; o="$B/img/${r%.*}.webp"; mkdir -p "$(dirname "$o")"
     ffmpeg -v error -y -i "$f" -vf "scale='min(2400,iw)':-2" -c:v libwebp -quality 82 "$o"
   done
   ```
   WebP keeps transparency. Aim ≤ 600 KB per image; use `srcset` with a 1200px copy for big images.

## 1. Section loop (repeat for every section, in page order)

```
build  → builder agent edits ONLY its section (+ its own CSS/JS block)
qa     → qa-tester: desktop 1440×900 + mobile 390×844 screenshots of that section,
         console errors, scroll through it (no dead scroll / jank / overlap), contrast
review → architect: compares to REFERENCE.md feel + BRIEF.md, checks "never copy" rule
         → PASS  or  FIX list
fix    → same builder fixes the FIX list → qa → review again (max 3 rounds, then ask the user)
next   → only after PASS
```

Tell the user one line per section: `✓ 03 Ethos — PASS (2 rounds)`.

Section rules:
- Fresh copy written for the product. Demo values get the note `Demo value — update in REFERENCE.md` (small mono text).
- Images from the build dir's `img/` (made from `assets/images/` + the user's own photos). `loading="lazy"` below the fold, explicit width/height, `alt` text.
- Animate `transform`/`opacity` only. Refresh ScrollTrigger after images load. No layout shift.
- Mobile is not a shrunk desktop: pinned/horizontal sections get a simpler mobile version when needed.

## 2. Final QA (P5)

1. `qa-tester` full pass: every section desktop + mobile, full-page screenshots, console clean, scroll top → bottom smooth, links/form work (front-end only), basics (image sizes, font loading).
2. `architect` final sign-off against REFERENCE.md + BRIEF.md + CLAUDE.md rules (no copied text/images/fonts, no secrets, demo values listed).
3. Showcase video (needs `npm i -D playwright` from P0 and ffmpeg):
   ```bash
   node .claude/skills/premium-build/scripts/showcase.mjs --dir site/builds/<name> --seconds 20
   node .claude/skills/premium-build/scripts/showcase.mjs --dir site/builds/<name> --seconds 20 --mobile
   ```
   Output: `showcase/showcase.mp4` (1920×1080) and `showcase/showcase-mobile.mp4` (1080×1920). The script scrolls with `window.lenis` when present, so scrubbed animations render frame by frame.
4. Tell the user: where the site is, how to open it (`npx serve site/builds/<name>`), the two video paths, and the demo values still to update.
