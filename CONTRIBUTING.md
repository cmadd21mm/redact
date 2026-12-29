# Working on redact

Keep all document processing offline. Test matches and neighboring ordinary text together.

## Reproducing a bug

Provide a fictional string and the exact masked text you expected. Include your browser and operating system, steps to reproduce, expected result and actual result. Use synthetic data. Remove identifiers, credentials and private paths from reports.

## Before opening a pull request

Use Node.js 24 or newer. Run npm ci, npm test and npm run build, then open the built HTML locally and check keyboard navigation and a narrow viewport. Add a small regression test alongside the fix and document any format changes.
