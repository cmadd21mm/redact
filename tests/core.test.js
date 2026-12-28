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
