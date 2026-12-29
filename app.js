import { $, save, note, copy, fileInput } from "./ui.js";
import { mask, rules } from "./core.js";
import { extract } from "./pdf.js";
for (const name of Object.keys(rules)) {
  const label = document.createElement("label");
  const input = document.createElement("input");
  input.type = "checkbox";
  input.value = name;
  input.checked = true;
  label.append(input, name);
  $("rules").append(label);
}
let output = "",
  version = 0;
function render() {
  version++;
  note("");
  output = "";
  $("preview").replaceChildren();
  $("stats").textContent = "";
  try {
    let { parts, text, count } = mask(
      $("source").value,
      [...document.querySelectorAll(":checked")]
        .filter((e) => e.type === "checkbox")
        .map((e) => e.value),
      $("custom").value,
      $("mode").value === "block",
    );
    for (const part of parts) {
      const el = document.createElement(part.masked ? "mark" : "span");
      el.textContent = part.value;
      $("preview").append(el);
    }
    output = text;
    $("stats").textContent = count + " replacements";
  } catch (e) {
    note(e.message);
  }
  $("copy").disabled = $("save").disabled = !output;
}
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
  $("source").value = $("custom").value = "";
  render();
};
for (const id of ["source", "custom", "rules", "mode"]) $(id).oninput = render;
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
