import test from "node:test";
import assert from "node:assert/strict";
import { mask, rules } from "../core.js";
const keys = Object.keys(rules);
test("handles overlaps without leaking suffixes", () =>
  assert.equal(mask("Casey@example.org", keys, "Casey").text, "[EMAIL 1]"));
test("treats phrases literally", () =>
  assert.equal(
    mask("a.b axb A.B", [], "a.b").text,
    "[CUSTOM 1] axb [CUSTOM 1]",
  ));
test("masks numbers and respects opt-outs", () => {
  assert.equal(mask("(415) 555-0132 123-45-6789", keys, "", true).count, 2);
  assert.equal(mask("a@example.com", [], "").count, 0);
});
test("limits document size", () =>
  assert.throws(() => mask("x".repeat(500001), keys, "")));

test("covers bare nine-digit identifiers and repeated names", () => {
  assert.equal(
    mask("Alex 123456789 for ALEX", keys, "Alex").text,
    "[CUSTOM 1] [ID 2] for [CUSTOM 1]",
  );
});
test("combines overlapping literal selections", () =>
  assert.equal(
    mask("New York City", [], "New York\nYork City", true).text,
    "████",
  ));

import { readFileSync } from "node:fs";
test("review fixture includes a known miss", () => {
  const sample = readFileSync(
    new URL("../review.txt", import.meta.url),
    "utf8",
  );
  const result = mask(sample, keys, "Alex");
  assert.equal(
    result.text,
    "Order [ID 1] for [CUSTOM 2] and Alexandra.\n[EMAIL 3]\n[PHONE 4]\ncasey [at] example.org\n",
  );
  assert.equal(mask("Alexandra ÉAlex Alex字", [], "Alex").count, 0);
  assert.equal(mask("Alexandra", [], "Alex", false, false).count, 1);
});
test("keep only one occurrence even with overlaps", () => {
  const result = mask(
    "Alex Alex@example.org Alex",
    keys,
    "Alex",
    true,
    true,
    new Set([0]),
  );
  assert.equal(result.text, "Alex ████ ████");
  assert.equal(result.spans[1].end, 21);
  assert.equal(mask("123-45-6789", keys, "").text, "[SSN 1]");
});
