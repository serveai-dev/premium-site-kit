# Premium Site Kit

Turn any premium landing page you love into **your own** scroll-animated page, for **your** product, with Claude Code.

You give it: a reference (link, screenshot or video) + photos of your product.
You get: a section-by-section rebuilt page, studio product images, QA screenshots and a scroll showcase video.

It copies the **structure and feel** of the reference, never its code, text, images or paid fonts.

---

## Install (one line)

Open Claude Code in an empty folder and paste:

```
Install this site kit from GitHub: https://github.com/serveai-dev/premium-site-kit
```

Then open [START-HERE.md](START-HERE.md) and paste the prompts P0 → P5 in order.

---

## What you need

- [Claude Code](https://code.claude.com)
- Node 20+ · git · ffmpeg (P0 checks and helps install)
- A free Google AI Studio key for images → put it in `.env` as `GEMINI_API_KEY=` (never show it on screen)
- Fonts: **download them yourself** (Google Fonts, Fontshare…) into `fonts/`. The kit ships no font files.

## What's inside

| Part | What it does |
|---|---|
| `site-setup` skill | P0: installs + checks tools, Playwright MCP, ScrollCraft, frontend-design |
| `site-teardown` skill | P1: reference → `REFERENCE.md` (fonts, colours, easing, libraries, sections, screenshots) |
| `nano-banana-studio` skill | P3: studio product shots, cutouts, parallax layers, upscales (Gemini API) |
| `premium-build` skill | P4–P5: build one section at a time → QA → architect review → next; showcase video |
| 6 agents | architect (reviews everything), teardown-analyst, section-builder-pro, section-builder, image-director, qa-tester |

Uses (installed by P0, not copied): [ScrollCraft](https://github.com/nateherkai/scroll-craft) (MIT, Nate Herk), Anthropic's [frontend-design](https://github.com/anthropics/skills) skill, [Playwright MCP](https://github.com/microsoft/playwright-mcp).

---

## For Claude: how to install this kit

When the user pastes the install line:

1. Ask for a project folder name (default: `my-premium-site`). Clone into it:
   `git clone https://github.com/serveai-dev/premium-site-kit <folder>`
2. Copy `.env.example` to `.env` inside it. Do **not** read or print `.env`.
3. Tell the user, short:
   - "Open `<folder>\.env` and paste your key after `GEMINI_API_KEY=` (off camera)."
   - "Start a **new** Claude Code session inside `<folder>`" (skills and agents load from that folder).
   - "Then paste prompt P0 from START-HERE.md."

---

MIT licensed — see [LICENSE](LICENSE). ScrollCraft, frontend-design and Playwright MCP keep their own licences.
