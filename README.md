<p align="left">
  <img src="./docs/logo.svg" alt="bentocard logo" width="48" height="48" align="left" style="margin-right: 14px;" />
  <h1>bentocard</h1>
</p>

**Turn messy notes, Markdown, or JSON into a shareable Bento card in 1 command — zero API cost, zero dependencies.**

![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-3fb950?style=flat-square)
![Speed](https://img.shields.io/badge/Render-%3C50ms-1f6feb?style=flat-square)
![LLM Cost](https://img.shields.io/badge/Hosted_LLM-$0.00-8b949e?style=flat-square)
![Themes](https://img.shields.io/badge/Themes-6_Built--in-a855f7?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)

Built for **Claude Code**, **Codex**, **Cursor**, and any terminal workflow: pipe any Markdown file directly—or let your coding agent output ~150 tokens of structured JSON—and `bentocard` renders a single, self-contained, mobile-ready Bento HTML page you can drop into Slack, Discord, email, or any browser.

![bentocard preview](./docs/preview.png)

---

## Why `bentocard`?

- **Works with or without AI:** Pass a plain `.md` file (`# Title`, `> Takeaway`, bullet lists, tables) or structured JSON from your agent.
- **No wall of terminal text:** Turns comparisons, meeting notes, and trade-offs into clean Bento blocks (`kpi`, `compare`, `proscons`, `steps`, `verdict`).
- **Zero maintainer burn:** Pure Node.js CLI with 0 runtime dependencies and 0 hosted backend.
- **8x fewer agent tokens:** Your agent writes compact JSON instead of 1,500+ tokens of throwaway HTML/CSS.
- **Shareable single file:** Built-in interactive theme switcher (`bento`, `editorial`, `terminal`, `nord`, `notion`, `sunset`), one-click plain-text copy, and print/PDF layout.

---

## Quick Start

```bash
# Run directly from GitHub (zero install)
npx github:tiaby/bentocard render notes.md --out card.html

# Or pipe structured JSON from your coding agent
cat brief.json | npx github:tiaby/bentocard render - --theme terminal --out card.html

# Or clone and run locally
git clone https://github.com/tiaby/bentocard.git
cd bentocard
npm run demo
```

### Use as an Agent Skill (Claude Code / Codex / Cursor)

Copy `skills/bentocard/SKILL.md` into your agent skills directory (`~/.claude/skills/bentocard/` or `~/.agents/skills/bentocard/`), then ask your agent:

> "Turn these notes into a shareable bentocard."

---

## Card Block Types

| Block `type` | Best for | Key fields |
|---|---|---|
| `kpi` | Top-line numbers & metrics | `items: [{ label, value, note }]` |
| `compare` | Side-by-side comparisons | `columns`, `rows` |
| `proscons` | Decision trade-offs | `pros`, `cons` |
| `steps` | Ordered action items / timelines | `items: [{ title, detail }]` |
| `verdict` | Final recommendation callout | `tone` (`accent\|good\|warn\|bad`), `text`, `sub` |
| `list` | Crisp summary bullets | `text`, `items` |

---

## Contributing a Theme (1 File, ~20 Lines)

Want to add `catppuccin`, `dracula`, `tokyo-night`, or `newspaper`?
1. Add a theme object to `src/themes.js` (see [CONTRIBUTING.md](./CONTRIBUTING.md)).
2. Run `npm test`.
3. Open a pull request.

## License

MIT
