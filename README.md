# Redact

**The only export is plain text.** A PDF you open here still contains the original information. Never send that PDF expecting the edits to be in it.

[Open the text editor](https://cmadd21mm.github.io/redact/) · [Download a local copy](https://github.com/cmadd21mm/redact/releases/latest/download/Redact.html)

Paste `Casey met CASEY.` into **Original**. Select the first name and click **Mask selection**. Both occurrences become `[CUSTOM 1]`. Switch to solid blocks if the reader should not be able to connect repeated names.

![Redact proofing view with matching rules, original text and masked copy](preview.png)

## Review the result line by line

- Drop a TXT, CSV, Markdown file or PDF with selectable text. CSV is read as plain text.
- Check the automatic matches for email, common phone and card formats, IPv4 and US Social Security number patterns. Bare nine-digit numbers are masked as ambiguous IDs. Line wraps around @ and spaces around domain dots are accepted.
- Add names and project codes one per line. Whole words are on by default. Turn this off to match literal fragments inside words. Both modes ignore case. Your list stays active across imports. **Clear** resets the list and document.
- Compare the output against the source. Context, images, handwriting, metadata and unusual formats can reveal information the patterns missed.

Try [review.txt](review.txt) with Alex as a phrase. Expect four masks in order (ID, Custom, Email, Phone). Alexandra and the disguised address with [at] stay visible. Use the arrows to review a match, then **Select in original** or **Keep visible**. Keeping a match exposes that entire range in the export, including overlapping matches. Editing the source, phrases or rules clears exceptions.

Files up to 25 MiB, 300 PDF pages and 500,000 characters are supported. Image-only pages need OCR elsewhere. [PDF.js](https://github.com/mozilla/pdf.js) runs locally. Browser extensions, clipboard history and downloaded files can expose information outside the app.

## Check a support ticket before sharing it

Try CASE-1234 and CASE-5678 with the pattern CASE-####. A question mark matches one Unicode letter, a hash matches one digit and everything else is literal. Review the output warnings for remaining handles, long numbers and possible credentials. They are reminders, never clearance to share.

[The synthetic regression suite](tests/coverage.test.js) checks 50 examples each for emails, phones, bare IDs, formatted SSNs, card shapes and IPv4, plus 50 ordinary references. These deliberately narrow examples measure supported formats only. Addresses written with [at] are flagged for review but left unchanged. The standalone app processes text and PDF data in the browser. To verify offline behavior, disconnect, open the downloaded HTML and repeat the example with the browser network inspector open.

## Local build

With Node.js 24+ in the cloned repository, run `npm ci`, `npm test` and `npm run build`. Open `dist/Redact.html`. The root `index.html` is a template.
