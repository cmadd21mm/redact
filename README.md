# Redact

Find sensitive details in text and PDFs. Review and export masked plain text offline.

[**Download Redact.html**](https://github.com/cmadd21mm/redact/releases/latest/download/Redact.html) · Open the file in a current desktop browser. No installation or sign-in required.

![Redact example](preview.png)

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

## Contributing

Bug reports are welcome. Include the browser and version, steps to reproduce and a small synthetic example. Keep credentials and personal data out of issues. Include a regression test with behavior changes.

[MIT license](LICENSE)
