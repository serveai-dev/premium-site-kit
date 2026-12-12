---
name: site-teardown
description: P1 of the premium site kit. Tears down a reference website URL, screenshot or screen-recording video into REFERENCE.md - fonts, colour tokens, easing curves, animation and scroll libraries (GSAP, ScrollTrigger, SplitText, Lenis...), every section top to bottom, which media are video, plus Playwright screenshots per section. Use when the user pastes P1, gives a reference link/image/video, or asks "how was this site built".
---

# Site teardown (P1)

**Main session orchestrates:** delegate the work to the `teardown-analyst` agent, then the main session sends `REFERENCE.md` to the `architect` agent for review, and any FIX list back to the analyst. Loop until `PASS`.

**Rebuild, never copy:** record *how* it is built and *how it feels*. Don't paste the reference's copy (max a few words to name a section), don't save its images/fonts into the project, don't commit anything from `reference/` (gitignored).

## Input types

### A. URL

1. **Screenshots** (Playwright MCP): `browser_resize` 1440×900 → `browser_navigate` → dismiss cookie banner (decline non-essential) → scroll slowly to the end (lazy content), back to top. Take one screenshot per section + one full-page, passing filenames like `reference/desktop/NN-section.png` (Playwright MCP saves them under `shots/`, so they land in `shots/reference/desktop/`). Repeat at 390×844 as `reference/mobile/NN-section.png`. Reveal-on-scroll content needs a scroll *to* it before the shot.
2. **Raw files** for grepping:
   ```bash
   mkdir -p reference/raw && curl -sL "<URL>" -o reference/raw/page.html
   grep -oE '(src|href)="[^"]+\.(js|css)[^"]*"' reference/raw/page.html
   ```
   Download each JS/CSS bundle into `reference/raw/` (resolve relative URLs). Also list loaded files via `browser_network_requests`.
3. **Libraries** — grep the bundles (case-insensitive) and note version strings when present:
   `gsap|ScrollTrigger|SplitText|ScrollSmoother|Flip|lenis|locomotive|swiper|splide|embla|three|webgl|ogl|pixi|lottie|rive|barba|swup|framer-motion|motion\.dev|anime\.js|nuxt|next|astro|webflow|shopify|storyblok`
4. **Live values** — `browser_evaluate`:
   - fonts: `[...document.fonts].map(f=>f.family+' '+f.weight)` + `getComputedStyle` of h1, h2, body, small labels (family, size, weight, letter-spacing, line-height, text-transform)
   - colours: background/colour of body, sections, buttons, accents; all `--*` custom properties on `:root`
   - media: `document.querySelectorAll('video, iframe[src*="vimeo"], iframe[src*="youtube"], canvas, lottie-player')` → which section, autoplay/loop, poster
   - easing: grep CSS/JS for `cubic-bezier(` and GSAP ease names (`power2.out`, `expo.inOut`…); count the most used
5. **Motion per section** — scroll through and note: pinned? scrubbed? parallax layers? text split by line/word/char? horizontal track? counters? hover states? page loader? cursor effects?

### B. Image (screenshot / design)

Read it. Extract palette: `mkdir -p reference && ffmpeg -y -i <img> -vf "palettegen=max_colors=8" reference/palette.png` then read `reference/palette.png` and write hexes (verify by eye). Guess the font category + 2 free look-alikes. Map sections top→bottom. Motion = "unknown, propose".

### C. Video (screen recording)

```bash
mkdir -p reference/frames && ffmpeg -y -i <video> -vf "fps=1,scale=1280:-1" reference/frames/%04d.png
```

Read the frames in order (use `fps=2` for fast sections). Describe each section and its motion (what moves, direction, pinned or not, speed feel). Palette as in B.

## REFERENCE.md template

```markdown
# Reference — <site name>
Source: <url / file> · Studied <date> · Rule: rebuild structure + feel, never copy.

## Stack
framework · animation libs (+version) · smooth scroll · CMS · evidence (file + match)

## Motion system
main easing (cubic-bezier) · durations · reveal style · pin/scrub sections · reduced-motion?

## Type
| Role | Reference font | Paid? | Free look-alike (user downloads) | size / weight / tracking |

## Colour tokens
| Token | Reference hex | Role |

## Sections (top → bottom)
| # | Section | Layout | Motion | Media (image / VIDEO / canvas) | Complexity (pro/simple) |

## Media to replace
every video/animation → what still image or layered PNG will stand in

## Screenshots
shots/reference/desktop/…, shots/reference/mobile/…

## Product facts
(filled in P2)

## Demo values
(unknown specs used on the page — update these)
```

Complexity tag decides the builder later: `pro` = layered hero, pinned/scrubbed scroll, horizontal timelines, canvas; `simple` = text, tables, forms, footer.

## Done

REFERENCE.md written, architect `PASS`, then tell the user in 3 lines: stack found, sections count, "→ paste P2 with your product photos".
