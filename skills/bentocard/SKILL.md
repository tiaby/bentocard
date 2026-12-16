---
name: bentocard
description: Turn messy notes, docs, links, or tables into a shareable single-file Bento HTML card via the bentocard CLI. Use when a user asks for a visual summary, comparison card, one-pager, or shareable Bento page.
---

# BentoCard Skill

When the user wants to turn notes, articles, meeting logs, or data tables into a clean, shareable one-page Bento card:

1. Distill the content into a compact JSON spec (keep text crisp — 1-line values, scannable rows, zero fluff).
2. Pipe the JSON directly to `npx bentocard render - --out <slug>.html` (or `node bin/bentocard.js render - --out <slug>.html` locally).
3. Never hand-write raw HTML or CSS boilerplate. Let the CLI generate the self-contained HTML file.

## Supported JSON Schema

```json
{
  "kicker": "DECISION CARD",
  "title": "Short clear headline",
  "subtitle": "Optional one-line context",
  "takeaway": "Single-sentence conclusion at the top",
  "theme": "bento",
  "cards": [
    {
      "title": "Key Numbers",
      "type": "kpi",
      "span": 2,
      "items": [{ "label": "Metric", "value": "$0", "note": "Optional" }]
    },
    {
      "title": "Comparison",
      "type": "compare",
      "span": 2,
      "columns": ["Option", "Cost", "Speed"],
      "rows": [["A", "Free", "Fast"], ["B", "$20/mo", "Medium"]]
    },
    {
      "title": "Trade-offs",
      "type": "proscons",
      "pros": ["Point 1"],
      "cons": ["Risk 1"]
    },
    {
      "title": "Next Steps",
      "type": "steps",
      "items": [{ "title": "Step 1", "detail": "Concrete action" }]
    }
  ],
  "sources": [{ "label": "Source", "url": "https://example.com" }]
}
```

## Card Types
- `kpi`: 2-4 key metrics side by side
- `compare`: compact comparison table (`columns`, `rows`)
- `proscons`: two-column Pros vs Cons (`pros`, `cons`)
- `steps` / `timeline`: numbered sequence (`items`)
- `callout` / `verdict`: highlighted decision box (`tone`: `accent|good|warn|bad`, `text`, `sub`)
- `list` (default): crisp bullet list or short paragraph (`text`, `items`)
