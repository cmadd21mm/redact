export const rules = {
  Email:
    /[\p{L}\p{N}._%+-]{1,128}[ \t\r\n]{0,12}@[ \t\r\n]{0,12}[\p{L}\p{N}-]{1,63}[ \t\r\n]{0,12}\.[ \t\r\n]{0,12}(?:[\p{L}\p{N}-]{1,63}(?:\.|[ \t]{1,12}\.[ \t]{0,12})){0,10}[\p{L}]{2,63}/gu,
  SSN: /\b(?:\d{3}[- ]\d{2}[- ]\d{4})\b/g,
  ID: /\b\d{9}\b/g,
  Phone:
    /(?<!\d)(?:\+?\d{1,3}[-. ]?)?(?:\(\d{2,4}\)|\d{2,4})[-. ]?\d{3,4}[-. ]?\d{4}(?!\d)/g,
  Card: /\b(?:\d{13,19}|\d{4}(?:[ -]\d{4}){3}|\d{4}[ -]\d{6}[ -]\d{5})\b/g,
  IPv4: /\b(?:\d{1,3}\.){3}\d{1,3}\b/g,
};
export function mask(
  text,
  enabled,
  extra,
  block = false,
  whole = true,
  kept = new Set(),
  patterns = "",
) {
  if (text.length > 500000)
    throw Error(
      "Split the input into sections of 500,000 characters or fewer.",
    );
  const terms = extra
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (terms.length > 100 || extra.length > 5000)
    throw Error("Use up to 100 phrases and 5,000 characters.");
  const found = [];
  function match(kind, re) {
    for (const m of text.matchAll(re)) {
      if (kind === "Phone" && /^\d{9}$/.test(m[0])) continue;
      if (found.length >= 10000)
        throw Error("Too many matches. Split the input into smaller sections.");
      found.push({ start: m.index, end: m.index + m[0].length, kind });
    }
  }
  for (const key of enabled) match(key, rules[key]);
  for (const term of new Set(terms))
    match(
      "Custom",
      new RegExp(
        (whole ? "(?<![\\p{L}\\p{M}\\p{N}_])" : "") +
          term.replace(/[.*+?^$()|[\]\\{}]/g, "\\$&") +
          (whole ? "(?![\\p{L}\\p{M}\\p{N}_])" : ""),
        "giu",
      ),
    );
  if (patterns.length > 500 || patterns.split("\n").length > 15)
    throw Error("Use up to 15 patterns and 500 characters.");
  for (const pattern of patterns
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)) {
    const expression = Array.from(pattern, (c) =>
      c === "#"
        ? "[0-9]"
        : c === "?"
          ? "\\p{L}"
          : c.replace(/[.*+?^$()|[\]\\{}]/g, "\\$&"),
    ).join("");
    match(
      "Pattern",
      new RegExp(
        "(?<![\\p{L}\\p{N}_])" + expression + "(?![\\p{L}\\p{N}_])",
        "giu",
      ),
    );
  }
  const spans = [];
  for (const hit of found.sort((a, b) => a.start - b.start || b.end - a.end)) {
    const last = spans.at(-1);
    if (last && last.end > hit.start) last.end = Math.max(last.end, hit.end);
    else spans.push(hit);
  }
  let pos = 0,
    parts = [];
  const ids = new Map();
  let count = 0;
  for (const [index, { start, end, kind }] of spans.entries()) {
    if (kept.has(index)) continue;
    count++;
    const key = text.slice(start, end).toLowerCase();
    if (!ids.has(key)) ids.set(key, ids.size + 1);
    parts.push(
      { value: text.slice(pos, start) },
      {
        value: block
          ? "████"
          : "[" + kind.toUpperCase() + " " + ids.get(key) + "]",
        masked: true,
        index,
      },
    );
    pos = end;
  }
  parts.push({ value: text.slice(pos) });
  return {
    parts,
    count,
    spans,
    text: parts.map((p) => p.value).join(""),
  };
}

export function warnings(text) {
  const flags = [];
  if (/@|\[at\]|\(at\)/i.test(text)) flags.push("possible email or handle");
  if (/(?:\d[ .()/-]?){7}/.test(text)) flags.push("long number");
  if (
    /\b(?:api[_-]?key|password|authorization|token)\s*[:=]\s*(?!\[|█)\S{3}/i.test(
      text,
    )
  )
    flags.push("possible credential");
  return flags;
}
