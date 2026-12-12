---
name: site-setup
description: P0 of the premium site kit. Installs and verifies everything the kit needs (Node 20+, git, ffmpeg, Playwright + Chromium, Playwright MCP, ScrollCraft plugin, Anthropic frontend-design plugin) and checks .env has GEMINI_API_KEY without printing it. Use when the user pastes P0, says "set up the kit", "install the tools", or a later step fails because a tool is missing.
---

# Site setup (P0)

Goal: every check green. Show the user one short table at the end. Fix what you can; ask before installing anything system-wide.

**Never read, print, `cat` or echo `.env`.**

## 1. Check tools

Run each, record version or MISSING:

```bash
node -v          # need v20+ (Playwright MCP requires 20; 22 LTS recommended)
git --version
ffmpeg -version  # first line only
```

If missing, give the user the one install command for their OS and wait:

| Tool | Windows | macOS |
|---|---|---|
| Node | `winget install OpenJS.NodeJS.LTS` | `brew install node` |
| git | `winget install Git.Git` | `xcode-select --install` |
| ffmpeg | `winget install Gyan.FFmpeg` | `brew install ffmpeg` |

After a winget install the user must open a new terminal / restart Claude Code so PATH updates.

## 2. Project folders + Playwright

```bash
mkdir -p input/photos input/reference assets/images site shots showcase fonts
[ -f package.json ] || npm init -y > /dev/null
npm i -D playwright
npx playwright install chromium
```

## 3. Playwright MCP

The project `.mcp.json` already defines the `playwright` server. Check it is connected:

```bash
claude mcp list
```

- `playwright … ✓ Connected` → done.
- Not listed / not approved → tell the user: "Restart Claude Code in this folder and approve the `playwright` MCP server when asked." (Reset choices: `claude mcp reset-project-choices`.)
- Windows and it says failed / "Connection closed" → add a local override, then restart:
  `claude mcp add -s local playwright -- cmd /c npx -y @playwright/mcp@latest --output-dir shots`

**Smoke test** (after it's connected): ask the `qa-tester` agent to open `about:blank` and save a screenshot with filename `qa/smoke.png`. Then check `shots/qa/smoke.png` exists. If it landed elsewhere, note the real path and tell the user. If the agent has no browser tools, report it.

## 4. Plugins: ScrollCraft + frontend-design

Check first: `claude plugin list` → look for `nateherk-design` and `frontend-design`.

Install the missing ones with the CLI:

```bash
claude plugin marketplace add nateherkai/scroll-craft
claude plugin install nateherk-design
claude plugin install frontend-design@claude-plugins-official
```

If the CLI refuses, ask the user to type these in the chat instead:

```
/plugin marketplace add nateherkai/scroll-craft
/plugin install nateherk-design
/plugin install frontend-design@claude-plugins-official
/reload-plugins
```

ScrollCraft is installed as a plugin, **never copied** into this repo. Its own image generator (kie.ai) is not used: this kit makes images with `nano-banana-studio` and gives ScrollCraft the PNGs as the user's own assets.

Optional ScrollCraft check: find its `scripts/doctor.mjs` in the plugin cache (`~/.claude/plugins/cache/`) and run it.

## 5. Gemini key (no printing)

```bash
[ -f .env ] || cp .env.example .env
node .claude/skills/nano-banana-studio/scripts/nb.mjs check-key
```

- `set` → run `node .claude/skills/nano-banana-studio/scripts/nb.mjs models` and confirm a Nano Banana 3 model is listed (default id `gemini-nano-banana-3`). If the id differs, tell the user to add `NANO_BANANA_MODEL=<id>` to `.env`.
- `MISSING` → "Open `.env`, paste your Google AI Studio key after `GEMINI_API_KEY=`, save. Do it off camera." Key: https://aistudio.google.com/apikey

## 6. Report

One table: Tool · Status · Fix. Then: "Setup done → paste P1." If plugins were just installed, add: "Run `/reload-plugins` (or restart) first."
