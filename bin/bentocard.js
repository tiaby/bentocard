#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { renderHtml } from "../src/render.js";
import { parseMarkdownToSpec } from "../src/parse-markdown.js";
import { THEMES } from "../src/themes.js";

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--out" || a === "-o") args.out = argv[++i];
    else if (a === "--theme" || a === "-t") args.theme = argv[++i];
    else if (a === "--title") args.title = argv[++i];
    else if (a === "--format" || a === "-f") args.format = argv[++i];
    else if (a === "--help" || a === "-h") args.help = true;
    else args._.push(a);
  }
  return args;
}

function usage() {
  console.log(`bentocard <command> [options]

Commands:
  render <file.json|file.md|->   Render JSON or Markdown into a single Bento HTML card page
  themes                         List built-in themes

Options:
  -t, --theme <name>             Theme (${Object.keys(THEMES).join(", ")})
  -f, --format <json|md>         Force input format (auto-detected by default)
  --title <text>                 Override card title
  -o, --out <path>               Output HTML file path (default: bentocard.html)`);
}

function parseInput(raw, inputTarget, formatFlag, titleFlag) {
  const trimmed = raw.trim();
  const ext = inputTarget !== "-" ? path.extname(inputTarget).toLowerCase() : "";
  const useJson = formatFlag === "json" || (formatFlag !== "md" && (ext === ".json" || trimmed.startsWith("{")));
  if (useJson) {
    const spec = JSON.parse(raw);
    if (titleFlag) spec.title = titleFlag;
    return spec;
  }
  const fallbackTitle =
    titleFlag || (inputTarget !== "-" ? path.basename(inputTarget, ext) : "BentoCard");
  return parseMarkdownToSpec(raw, { title: fallbackTitle });
}

const args = parseArgs(process.argv.slice(2));
const cmd = args._[0];

if (args.help || !cmd) {
  usage();
  process.exit(0);
}

if (cmd === "themes") {
  for (const [k, v] of Object.entries(THEMES)) {
    console.log(`${k.padEnd(12)} ${v.label}`);
  }
  process.exit(0);
}

if (cmd === "render") {
  const inputTarget = args._[1];
  if (!inputTarget) {
    console.error("Error: missing input file or '-' for stdin");
    process.exit(1);
  }
  const raw = inputTarget === "-" ? fs.readFileSync(0, "utf8") : fs.readFileSync(inputTarget, "utf8");
  const spec = parseInput(raw, inputTarget, args.format, args.title);
  const html = renderHtml(spec, { theme: args.theme });
  const outPath =
    args.out ||
    (inputTarget === "-" ? "bentocard.html" : path.basename(inputTarget, path.extname(inputTarget)) + ".html");
  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  fs.writeFileSync(outPath, html, "utf8");
  console.log(`Rendered ${outPath} (${Buffer.byteLength(html)} bytes)`);
  process.exit(0);
}

console.error(`Unknown command: ${cmd}`);
usage();
process.exit(1);
