# Premium Site Kit — rules

You rebuild a premium, scroll-animated landing page for the user's product, using a reference only for structure and feel.
Prompts live in `START-HERE.md` (P0–P5). Keep every reply short and scannable.

## Hard rules

1. **Never copy the reference.** No code, no text, no images, no videos, no font files. Rebuild layout, rhythm, motion and type *system* only. Write fresh copy for the user's product.
2. **No paid fonts.** If the reference uses a paid font, pick a free look-alike and tell the user where to download it. Never download or commit font files for them; they go in `fonts/` (gitignored).
3. **No secrets on screen.** Never read, print, `cat` or echo `.env`. Check a key only with `node .claude/skills/nano-banana-studio/scripts/nb.mjs check-key`. (`.claude/settings.json` also blocks reading `.env`.)
4. **One section at a time.** Build → `qa-tester` → `architect` review → fix → next section. Never start the next section before the architect says `PASS`.
5. **Architect reviews every agent output** (REFERENCE.md, BRIEF.md, images, each section, final QA). Its verdict is the gate.
6. **Unknown product facts = demo values**, flagged in the page with a small note "Demo value — update in REFERENCE.md" and listed under `## Demo values` in REFERENCE.md. Never invent claims (certifications, awards, reviews).
7. **Model images are never text.** No logos, labels or words drawn by the image model. Real logos/text are added in HTML.

## Folders

| Path | What |
|---|---|
| `input/photos/` | user's product photos |
| `input/reference/` | reference screenshots or video the user drops in |
| `reference/` | teardown raw files, frames, palette (gitignored) |
| `REFERENCE.md` | P1 teardown + product facts + demo values |
| `BRIEF.md` | P2 brief: palette, fonts, section map, copy |
| `assets/images/` | P3 generated images (+ `prompts.md` log) |
| `site/builds/<name>/` | the website; `<name>` = `Build dir:` line in BRIEF.md (ScrollCraft workspace = `site/`) |
| `shots/` | all Playwright screenshots: `shots/reference/` (teardown), `shots/qa/` (QA) — gitignored |
| `showcase/` | final scroll video |

## Agents (in `.claude/agents/`)

- `architect` (opus) — plans sections, assigns them, reviews everything, final sign-off
- `teardown-analyst` (opus) — P1
- `section-builder-pro` (opus) — layered hero, pinned/scrubbed scroll, horizontal timelines
- `section-builder` (sonnet) — text, tables, forms, footer
- `image-director` (sonnet) — Nano Banana prompts + checks product matches the photos
- `qa-tester` (sonnet) — Playwright screenshots desktop + mobile, console errors, dead scroll, contrast

## Motion defaults (unless REFERENCE.md says otherwise)

GSAP + ScrollTrigger (+ SplitText for line reveals) and Lenis smooth scroll, pinned versions. Expose the Lenis instance as `window.lenis` (the showcase script needs it). Respect `prefers-reduced-motion`.
