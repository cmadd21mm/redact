import { $, save, note, copy, fileInput } from "./ui.js";
import { mask, rules, warnings } from "./core.js";
import { extract } from "./pdf.js";
for (const name of Object.keys(rules)) {
  const label = document.createElement("label");
  const input = document.createElement("input");
  input.type = "checkbox";
  input.value = name;
  input.checked = true;
  label.append(input, name === "ID" ? "9-digit ID" : name);
  $("rules").append(label);
}
let output = "",
  version = 0;
let cursor = 0,
  matches = [],
  kept = new Set();
function review() {
  const hit = matches[cursor];
  $("review").hidden = !hit;
  if (!hit) return;
  const { start, end, kind } = hit;
  const why =
    {
      ID: "Ambiguous nine-digit number",
      SSN: "SSN format",
      Custom: "Your phrase",
    }[kind] || kind + " pattern";
  $("reason").textContent =
    cursor +
    1 +
    " / " +
    matches.length +
    " · " +
    why +
    " · characters " +
    (start + 1) +
    "–" +
    end +
    " · " +
    $("source").value.slice(start, end);
  $("toggle").textContent = kept.has(cursor) ? "Mask again" : "Keep visible";
  const target = $("preview").querySelector('[data-index="' + cursor + '"]');
  $("preview").querySelector(".current")?.classList.remove("current");
  if (target) {
    target.classList.add("current");
    $("preview").scrollTop = target.offsetTop - 30;
  }
}
$("prev").onclick = () => {
  cursor = (cursor + matches.length - 1) % matches.length;
  review();
};
$("next").onclick = () => {
  cursor = (cursor + 1) % matches.length;
  review();
};
$("toggle").onclick = () => {
  if (kept.has(cursor)) kept.delete(cursor);
  else kept.add(cursor);
  render(true);
};
$("locate").onclick = () => {
  const { start, end } = matches[cursor];
  $("source").focus();
  $("source").setSelectionRange(start, end);
};
function render(preserve = false) {
  if (preserve !== true) {
    cursor = 0;
    kept.clear();
  }
  matches = [];
  $("review").hidden = true;
  version++;
  note("");
  output = "";
  $("risk").textContent = "";
  $("preview").replaceChildren();
  $("stats").textContent = "";
  try {
    let { parts, text, count, spans } = mask(
      $("source").value,
      [...document.querySelectorAll("#rules :checked")]
        .filter((e) => e.type === "checkbox")
        .map((e) => e.value),
      $("custom").value,
      $("mode").value === "block",
      $("whole").checked,
      kept,
      $("patterns").value,
    );
    for (const part of parts) {
      const el = document.createElement(part.masked ? "mark" : "span");
      el.textContent = part.value;
      if (part.masked) {
        el.dataset.index = part.index;
        el.onclick = () => {
          cursor = part.index;
          review();
        };
      }
      $("preview").append(el);
    }
    output = text;
    const flags = warnings(text);
    $("risk").textContent = flags.length
      ? "Review remaining text before export · " + flags.join(" · ")
      : "";
    $("stats").textContent = count + " masked · " + kept.size + " kept";
    matches = spans;
    review();
  } catch (e) {
    note(e.message);
  }
  $("copy").disabled = $("save").disabled = !output;
}
$("mode").oninput = () => render(true);
$("save").onclick = () => save(output, "masked.txt");
$("copy").onclick = () => copy(output);
$("phrase").onclick = () => {
  const input = $("source");
  const phrase = input.value
    .slice(input.selectionStart, input.selectionEnd)
    .trim();
  if (!phrase || /[\r\n]/.test(phrase))
    return note("Select a phrase on one line of the original first.");
  const custom = $("custom");
  custom.value = [
    ...new Set([...custom.value.split("\n").filter(Boolean), phrase]),
  ].join("\n");
  render();
};
$("load").onclick = () => $("file").click();
$("clear").onclick = () => {
  $("source").value = $("custom").value = $("patterns").value = "";
  render();
};
for (const id of ["source", "custom", "rules", "whole", "patterns"])
  $(id).oninput = render;
fileInput(async (file) => {
  $("source").value = "";
  render();
  const id = version;
  if (file.size > 25 * 1024 ** 2) throw Error("Choose a file under 25 MB.");
  if (!/\.(pdf|txt|csv|md)$/i.test(file.name))
    throw Error("Use a PDF or UTF-8 text file.");
  const pdf = /\.pdf$/i.test(file.name);
  const pages = pdf
    ? await extract(file, (msg) => {
        if (id === version) note(msg);
      })
    : null;
  if (id !== version) return;
  const text = pages
    ? pages.map((p) => p.map((l) => l.text).join("\n")).join("\n\n")
    : await file.text();
  if (id !== version) return;
  $("source").value = text;
  render();
  if (pages?.some((p) => !p.length))
    note("Some pages had no selectable text. Check the original document.");
});
render();
