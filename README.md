# Redact

**The only export is plain text.** A PDF you open here still contains the original information. Never send that PDF expecting the edits to be in it.

[Open the text editor](https://cmadd21mm.github.io/redact/) · [Download a local copy](https://github.com/cmadd21mm/redact/releases/latest/download/Redact.html)

Paste `Casey met CASEY.` into **Original**. Select the first name and click **Mask selection**. Both occurrences become `[CUSTOM 1]`. Switch to solid blocks if the reader should not be able to connect repeated names.

![Redact proofing view with matching rules, original text and masked copy](preview.png)

## Review the result line by line

- Drop a TXT, CSV, Markdown file or PDF with selectable text. CSV is read as plain text.
- Check the automatic matches for email, common phone and card formats, IPv4 and US Social Security number patterns. A nine-digit order number can look like an SSN.
- Add names and project codes one per line. Phrases are case-insensitive literal substrings, so a short name can also match inside a longer word. Your list stays active across imports. **Clear** resets the list and document.
- Compare the output against the source. Context, images, handwriting, metadata and unusual formats can reveal information the patterns missed.

Files up to 25 MiB, 300 PDF pages and 500,000 characters are supported. Image-only pages need OCR elsewhere. [PDF.js](https://github.com/mozilla/pdf.js) runs locally. Browser extensions, clipboard history and downloaded files can expose information outside the app.

## Local build

With Node.js 24+ in the cloned repository, run `npm ci`, `npm test` and `npm run build`. Open `dist/Redact.html`. The root `index.html` is a template.
