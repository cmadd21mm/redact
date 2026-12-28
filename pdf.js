import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import worker from "./node_modules/pdfjs-dist/build/pdf.worker.min.mjs";
GlobalWorkerOptions.workerSrc = URL.createObjectURL(
  new Blob([worker], { type: "text/javascript" }),
);
export async function extract(file, progress) {
  const task = getDocument({
    data: await file.arrayBuffer(),
    isEvalSupported: false,
    useWorkerFetch: false,
    disableFontFace: true,
  });
  try {
    const doc = await task.promise;
    if (doc.numPages > 300)
      throw Error("Split the document into sections of 300 pages or fewer.");
    let pages = [];
    for (let i = 1; i <= doc.numPages; i++) {
      progress("Reading page " + i + " of " + doc.numPages + "…");
      const page = await doc.getPage(i);
      const { items } = await page.getTextContent();
      let lines = [],
        line;
      for (const part of items) {
        if (!part.str) continue;
        const [, , , , x, y] = part.transform;
        const height = Math.abs(part.height) || 10;
        if (!line || Math.abs(line.y - y) > Math.max(height * 0.4, 2)) {
          line = { text: "", y, height, end: x };
          lines.push(line);
        }
        if (x - line.end > height * 0.15 && !line.text.endsWith(" "))
          line.text += " ";
        line.text += part.str;
        line.end = x + part.width;
        if (part.hasEOL) line = null;
      }
      pages.push(lines.filter((l) => l.text.trim()));
      page.cleanup();
    }
    if (!pages.some((p) => p.length))
      throw Error("No selectable text found. Run OCR first.");
    return pages;
  } finally {
    await task.destroy();
  }
}
