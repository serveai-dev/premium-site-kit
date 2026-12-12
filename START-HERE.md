# START HERE — copy-paste prompts

Paste one prompt at a time, in order. Wait until it's done before the next.
Replace every `[PLACEHOLDER]`. Keep your API key off screen.

---

## P0 — Install

```
Run the site-setup skill. Install and check everything this kit needs. Show me one short table of what is ready and what I must do.
```

> If it asks you to type `/plugin …` lines or restart Claude Code, do that, then paste P0 again.
> **After P0:** put your product photos in `input/photos/` (5–20 photos, all angles, good light). A reference image or video goes in `input/reference/`.

---

## P1 — Teardown the reference

```
Run the site-teardown skill on this reference: [REFERENCE LINK, or a file in input/reference/ for an IMAGE or VIDEO]

Write REFERENCE.md: fonts (flag paid ones + free look-alikes), colour tokens, easing, animation and scroll libraries, every section top to bottom, which media are video, screenshots per section. Rebuild-only: never copy its text, code, images or fonts. Get the architect's PASS, then give me a 3-line summary.
```

---

## P2 — Brief with my product

```
My product: [PRODUCT NAME]
What it is: [ONE-LINE DESCRIPTION]
Details I know: [SPECS, MATERIALS, PRICE, STORY, CONTACT — anything]
Brand colours / logo: [HEXES or "take them from the photos"]
Fonts: [FONT NAMES I DOWNLOADED into fonts/, or "suggest free ones"]
Photos: input/photos/

Read REFERENCE.md and look at every photo. Write BRIEF.md: product, audience, tone, palette (from my brand/photos), fonts, the section map from REFERENCE.md adapted to my product, and fresh copy for each section.
Unknown specs: use realistic demo values, mark each one on the page as "Demo value — update in REFERENCE.md" and list them in REFERENCE.md under "Demo values". Never invent awards, reviews or certifications.
Add my product facts to REFERENCE.md. Architect reviews. Show me the brief and the demo-values list. Don't build yet.
```

---

## P3 — Images

```
Run the nano-banana-studio skill. Make the shot list from BRIEF.md and REFERENCE.md (replace every reference video with stills or parallax layers). Studio-grade shots from my photos, transparent cutouts where the design needs them, parallax layers for the hero, upscale the hero. The product must match my photos exactly. No text or logos inside images. Architect reviews every image. Show me the final list.
```

---

## P4 — Build, one section at a time

```
Run the premium-build skill. Architect plans the sections and assigns builders. Build the shell first, then one section at a time: build → qa → architect review → fix → next. Use ScrollCraft and frontend-design. Give me one line per finished section.
```

> To pause: "stop after this section". To continue later: "continue premium-build from the next section".

---

## P5 — Final QA + showcase video

```
Run the final QA from the premium-build skill: full desktop + mobile pass, console clean, smooth scroll, architect final sign-off. Then make the scroll showcase videos (desktop + mobile). Tell me where the site and the videos are, and which demo values I still need to update.
```
