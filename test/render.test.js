import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { renderHtml } from "../src/render.js";
import { parseMarkdownToSpec } from "../src/parse-markdown.js";
import { THEMES } from "../src/themes.js";

test("renders bentocard HTML with escaped user text and all card blocks", () => {
  const html = renderHtml({
    title: "Test <Script> & Quote",
    takeaway: "Fast deterministic output",
    cards: [
      { title: "KPI", type: "kpi", items: [{ label: "Cost", value: "$0" }] },
      { title: "Table", type: "compare", columns: ["A", "B"], rows: [["1", "2"]] },
      { title: "PC", type: "proscons", pros: ["Good"], cons: ["Bad"] },
      { title: "Steps", type: "steps", items: [{ title: "Step 1", detail: "Run" }] },
      { title: "Verdict", type: "verdict", tone: "good", text: "Ship it" }
    ],
    sources: [{ label: "Unsafe", url: "javascript:alert(1)" }]
  });
  assert.ok(html.includes("Test &lt;Script&gt; &amp; Quote"));
  assert.ok(html.includes("Fast deterministic output"));
  assert.ok(html.includes("BentoCard"));
  assert.ok(html.includes("$0"));
  assert.ok(!html.includes("<Script>"));
  assert.ok(!html.includes("javascript:alert(1)"));
});

test("exposes 6 built-in themes", () => {
  for (const k of ["bento", "editorial", "terminal", "nord", "notion", "sunset"]) {
    assert.ok(THEMES[k], `Missing theme ${k}`);
  }
});

test("parses Markdown headings, tables, bullets, and numbered steps", () => {
  const md = `# Launch Notes
> Ship the zero-cost CLI first.

## Metrics
- **Stars Target**: 1,000+
- **API Cost**: $0

## Options
| Mode | Cost | Speed |
|---|---|---|
| Skill + CLI | $0 | 50ms |
| Web Static | $0 | 10ms |

## Next Steps
1. **Test**: Run npm test
2. Push private repo`;

  const spec = parseMarkdownToSpec(md);
  assert.equal(spec.title, "Launch Notes");
  assert.equal(spec.takeaway, "Ship the zero-cost CLI first.");
  assert.equal(spec.cards.length, 3);
  assert.equal(spec.cards[1].type, "compare");
  assert.deepEqual(spec.cards[1].columns, ["Mode", "Cost", "Speed"]);
  assert.equal(spec.cards[2].type, "steps");
  assert.equal(spec.cards[2].items.length, 2);
});

test("CLI renders Markdown file to standalone HTML", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "bentocard-"));
  const mdPath = path.join(tmpDir, "note.md");
  const outPath = path.join(tmpDir, "out.html");
  fs.writeFileSync(mdPath, "# Quick Note\n\n## Items\n- One\n- Two\n", "utf8");
  execFileSync(process.execPath, ["bin/bentocard.js", "render", mdPath, "--theme", "nord", "--out", outPath]);
  const html = fs.readFileSync(outPath, "utf8");
  assert.ok(html.includes("Quick Note"));
  assert.ok(html.includes("Nord Frost"));
  fs.rmSync(tmpDir, { recursive: true, force: true });
});
