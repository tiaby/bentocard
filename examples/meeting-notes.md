# Q1 Infra Decision: Self-Hosted vs Managed

> Move static preview hosting to GitHub Pages now; defer hosted backend until 5,000+ weekly active cards.

## Key Comparison

| Option | Monthly Cost | Setup Time | Maintainer Effort |
|---|---|---|---|
| Skill + Local CLI | $0 | 30 sec | Low |
| Static Web + BYOK | $0 | 0 sec | Low |
| Managed SaaS | $40–$200+ | 5 min | High |

## Highlights

- **Zero API burn**: Users spend their own coding-agent tokens or paste Markdown directly
- **Single-file output**: One HTML file works offline in Slack, Discord, email, and mobile
- **Instant theme swap**: Built-in `bento`, `editorial`, `terminal`, `nord`, `notion`, and `sunset` themes

## Action Plan

1. **Publish CLI & Skill**: Ship `npx bentocard` and `SKILL.md` for Claude Code, Codex, and Cursor
2. **Collect Theme PRs**: Open 10+ beginner-friendly theme issues in `src/themes.js`
3. **Add PNG Export**: Ship optional local Playwright/Canvas screenshot helper
