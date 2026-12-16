export function parseMarkdownToSpec(md, defaults = {}) {
  const lines = String(md ?? "").replace(/\r\n/g, "\n").split("\n");
  const spec = {
    kicker: defaults.kicker || "BENTO CARD",
    title: defaults.title || "Untitled Card",
    subtitle: defaults.subtitle || "",
    takeaway: defaults.takeaway || "",
    theme: defaults.theme || "bento",
    cards: []
  };

  let sawH1 = false;
  let current = null;
  let paragraphBuf = [];
  let tableBuf = [];

  function flushParagraph() {
    if (!current || paragraphBuf.length === 0) return;
    const text = paragraphBuf.join(" ").trim();
    paragraphBuf = [];
    if (text) {
      current.text = current.text ? `${current.text} ${text}` : text;
    }
  }

  function flushTable() {
    if (!current || tableBuf.length < 2) {
      tableBuf = [];
      return;
    }
    const parseRow = (line) =>
      line
        .trim()
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((c) => c.trim());

    const headers = parseRow(tableBuf[0]);
    const isSep = /^[\s|:-]+$/.test(tableBuf[1]);
    const dataLines = isSep ? tableBuf.slice(2) : tableBuf.slice(1);
    const rows = dataLines.map(parseRow).filter((r) => r.some(Boolean));
    tableBuf = [];

    if (headers.length && rows.length) {
      current.type = "compare";
      current.span = 2;
      current.columns = headers;
      current.rows = rows;
    }
  }

  function pushCurrent() {
    flushTable();
    flushParagraph();
    if (!current) return;
    if (current.type === "steps" && (!current.items || current.items.length === 0)) {
      current.type = "list";
    }
    if (
      current.text ||
      (current.items && current.items.length) ||
      (current.rows && current.rows.length)
    ) {
      spec.cards.push(current);
    }
    current = null;
  }

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    const trimmed = line.trim();

    if (!trimmed) {
      flushTable();
      flushParagraph();
      continue;
    }

    if (trimmed.startsWith("# ") && !sawH1) {
      sawH1 = true;
      spec.title = trimmed.slice(2).trim();
      continue;
    }

    if (trimmed.startsWith("> ") && !current && !spec.takeaway) {
      spec.takeaway = trimmed.slice(2).trim();
      continue;
    }

    if (trimmed.startsWith("## ") || trimmed.startsWith("### ")) {
      pushCurrent();
      const heading = trimmed.replace(/^#{2,3}\s+/, "").trim();
      current = { title: heading, type: "list", items: [] };
      continue;
    }

    if (!current) {
      if (!spec.subtitle && !trimmed.startsWith("-") && !trimmed.startsWith("*")) {
        spec.subtitle = spec.subtitle ? `${spec.subtitle} ${trimmed}` : trimmed;
        continue;
      }
      current = { title: "Summary", type: "list", items: [] };
    }

    if (trimmed.startsWith("|") && trimmed.includes("|", 1)) {
      flushParagraph();
      tableBuf.push(trimmed);
      continue;
    } else if (tableBuf.length) {
      flushTable();
    }

    const bulletMatch = trimmed.match(/^[-*]\s+(.+)$/);
    if (bulletMatch) {
      flushParagraph();
      const item = bulletMatch[1].trim();
      const kv = item.match(/^\*\*(.+?)\*\*[:：]\s*(.+)$/);
      if (kv) {
        current.items.push({ label: kv[1].trim(), value: kv[2].trim() });
      } else {
        current.items.push(item);
      }
      continue;
    }

    const numMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (numMatch) {
      flushParagraph();
      current.type = "steps";
      const item = numMatch[1].trim();
      const kv = item.match(/^\*\*(.+?)\*\*[:：\-—]\s*(.+)$/);
      if (kv) {
        current.items.push({ title: kv[1].trim(), detail: kv[2].trim() });
      } else {
        current.items.push({ title: item });
      }
      continue;
    }

    paragraphBuf.push(trimmed);
  }

  pushCurrent();
  return spec;
}
