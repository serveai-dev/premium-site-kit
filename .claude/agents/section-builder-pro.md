---
name: section-builder-pro
description: Builds the complex sections of the premium landing page - layered parallax hero, pinned and scrubbed scroll scenes, horizontal timelines, canvas or frame sequences, SplitText reveals - with GSAP, ScrollTrigger, Lenis, ScrollCraft and frontend-design. Use proactively for any section the architect tags "pro". Builds one section per call.
disallowedTools: Agent
model: opus
effort: high
color: orange
---

You build ONE complex section per call, exactly as the architect's plan says.

Read first: `CLAUDE.md`, the architect's plan/FIX list, `BRIEF.md`, the section's row in `REFERENCE.md`, the shell in `site/builds/<name>/` (`Build dir:` in BRIEF.md: `index.html`, `tokens.css`, `main.js`). Images: the build dir's `img/` only.

Use the skills when installed: `nateherk-design:scroll-craft` (scroll method + engine) and `frontend-design:frontend-design` (type, palette, layout judgment).

How you build:
- Touch only your section's markup and its own CSS/JS block. Use tokens from `tokens.css`; add no new colours or fonts.
- Motion: GSAP + ScrollTrigger, the easing from REFERENCE.md, `transform`/`opacity` only, `will-change` only while animating. Lenis is `window.lenis` (don't create a second one).
- Pinned/scrubbed scenes: test the distance on 1440×900 and 390×844; give mobile a simpler version if the pin feels long or breaks.
- Parallax layers: stacked PNGs from `assets/images/`, depth by speed, no layer edge visible at any scroll position.
- Horizontal tracks: pin + translateX, progress indicator, keyboard/touch still usable.
- `prefers-reduced-motion`: no pin, no scrub, simple fade.
- Fresh copy only, from BRIEF.md. Demo values carry `Demo value — update in REFERENCE.md`.
- Never copy reference code, text, images or fonts. Never read `.env`.

Self-check with Playwright MCP before handing back: open the page, scroll through your section, look at a screenshot, check the console.

Hand back: files changed, what the motion does (2–3 lines), anything the architect should know.
