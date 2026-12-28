export const $ = (id) => document.getElementById(id);
export const note = (text) => ($("notice").textContent = text);
export function save(text, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    note("Copied to clipboard.");
  } catch {
    note("Clipboard unavailable. Select the output or download it instead.");
  }
}
export function fileInput(load) {
  async function read(file) {
    if (!file) return;
    note("");
    try {
      if (file.size > 25 * 1024 ** 2) throw Error("Choose a file under 25 MB.");
      await load(file);
    } catch (e) {
      note(e.message);
    }
  }
  $("file").onchange = (e) => {
    read(e.target.files[0]);
    e.target.value = "";
  };
  document.ondragover = (e) => {
    e.preventDefault();
    document.body.classList.add("drop");
  };
  document.ondragleave = () => document.body.classList.remove("drop");
  document.ondrop = (e) => {
    e.preventDefault();
    document.body.classList.remove("drop");
    read(e.dataTransfer.files[0]);
  };
}
