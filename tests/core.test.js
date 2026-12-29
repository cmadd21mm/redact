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
    "[CUSTOM 1] [SSN 2] for [CUSTOM 1]",
  );
});
test("combines overlapping literal selections", () =>
  assert.equal(
    mask("New York City", [], "New York\nYork City", true).text,
    "████",
  ));
