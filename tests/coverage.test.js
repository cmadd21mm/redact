import test from "node:test";
import assert from "node:assert/strict";
import { mask, rules, warnings } from "../core.js";
const redact = (s) => mask(s, Object.keys(rules), "", true).text;
const groups = {
  Email: (i) =>
    [
      "casey" + i + "@\nexample.org",
      "casey" + i + " @ example . org",
      "casey" + i + "@example.co.uk",
      "c" + i + "+tag@example.org",
    ][i % 4],
  Phone: (i) => "(415) 555-01" + String(i).padStart(2, "0"),
  ID: (i) => String(123456700 + i),
  SSN: (i) => "000-12-" + (1000 + i),
  Card: (i) => "4111 1111 1111 " + (1000 + i),
  IPv4: (i) => "192.0.2." + i,
};
for (const [name, generate] of Object.entries(groups))
  test(name + " · 50 synthetic spans", () => {
    for (let i = 0; i < 50; i++) {
      const input = "From " + generate(i) + ", checked";
      assert.equal(redact(input), "From ████, checked", input);
    }
  });
test("50 ordinary references remain visible", () => {
  for (let i = 0; i < 50; i++) {
    const s = "Order C-" + (1000 + i) + " · 2026-01-02";
    assert.equal(redact(s), s);
  }
});
test("patterns have bounded, literal syntax", () => {
  assert.equal(
    mask("ID.1A IDx1A", [], "", true, true, new Set(), "ID.#?").text,
    "████ IDx1A",
  );
  assert.equal(warnings("name [at] domain").length, 1);
  assert.equal(warnings("key 12345678").length, 1);
  assert.equal(warnings("password: hidden").length, 1);
  assert.equal(warnings("Reviewed").length, 0);
});
test("preserves the next sentence", () =>
  assert.equal(redact("casey@example.org. Next item."), "████. Next item."));
