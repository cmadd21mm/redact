# Redact

**Mask personal details before sharing.** Find email addresses, numbers and custom phrases in a PDF or text file. Check the masked text before copying it.

[**Try Redact in your browser →**](https://cmadd21mm.github.io/redact/) · [All tools](https://cmadd21mm.github.io/)

[Download the standalone HTML](https://github.com/cmadd21mm/redact/releases/latest/download/Redact.html) for offline use.

![Redact walkthrough with sample data](demo.gif)

**Try this** — Add another name to the sample and switch to solid blocks. Check every line before sharing. Only the exported text is masked, and pattern matching can miss details.

[View a still screenshot](preview.png)

## Prepare a shareable excerpt

1. Paste text or drop a UTF-8 TXT, CSV, Markdown or text-based PDF file.
2. Choose the patterns to detect. Enter client names, project codes or other literal phrases one per line. Matching ignores case.
3. Compare the original with the masked output. Numbered labels retain repeated references. Solid blocks hide that relationship.
4. Copy or save the reviewed text. Use **Clear** when finished.

For example, `Contact jordan@example.org` becomes `Contact [EMAIL 1]`. Overlapping matches are merged to avoid retaining a partial address.

### Boundaries

**Check the entire output manually.** Patterns cover common email addresses, formatted US Social Security numbers, phone numbers, card-like digit sequences and IPv4 addresses. False positives and missed details are possible. Names require manual entry. The tool cannot analyze images, metadata, handwriting or the meaning of a sentence. The original PDF remains intact. Only the extracted plain text can be exported.

Files up to 25 MiB, 300 PDF pages and 500,000 characters are supported. Image-only pages need OCR elsewhere. [PDF.js](https://github.com/mozilla/pdf.js) runs locally. Browser extensions, clipboard history and downloaded files can expose information outside the app.

## Build from source

Use Node.js 24 or later and npm.

```sh
git clone https://github.com/cmadd21mm/redact.git
cd redact
npm ci
npm test
npm run build
```

Open `dist/Redact.html`. The root `index.html` is the build template. All runtime code and styles are included in the generated file.

## Related tools

[PDFtoMD](https://github.com/cmadd21mm/pdftomd) · [Scribe](https://github.com/cmadd21mm/scribe)

If Redact helped you, consider starring this repository so others can find it.

## Contributing

Bug reports are welcome. Include the browser and version, steps to reproduce and a small synthetic example. Keep credentials and personal data out of issues. Include a regression test with behavior changes.

[MIT license](LICENSE)
