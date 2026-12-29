# Pagestride

Create paginated A4 PDFs with wrapped text, section headings and page numbers. The core is written in Blood. The native C API and the browser module use the same implementation.

[Live demo](https://bloodstride-labs.vercel.app/pagestride) · [C header](pagestride.h) · [Contribute](CONTRIBUTING.md) · [Discussions](https://github.com/Bloodstride-Labs/pagestride/discussions)

**Try it offline** · [Create a PDF file in memory](examples/first-run.mjs) · [Find an open starter task](https://github.com/Bloodstride-Labs/pagestride/issues?q=is%3Aissue+is%3Aopen+no%3Aassignee+-linked%3Apr+label%3A%22good+first+issue%22)

Write a packing list with parentheses in the heading. Pass a new filename to save it. From this checkout with Node.js 22+, run `node examples/first-run.mjs`. Expect `PDF ready`.

**[Open the workbench · Print a compact PDF table](https://pagestride.vercel.app/workbench/)**

Choose columns and sort rows before producing an A4 PDF with repeating headings and page numbers. Use a JSON array with consistent fields. Select fields by name, one per line. Use printable ASCII. Wide tables are rejected. Up to 16 columns.

For a local preview, run `python -m http.server 8000 --bind 127.0.0.1 --directory web` from this checkout and open [the local workbench](http://127.0.0.1:8000/workbench/). Run `node tests/workbench.mjs` to exercise the sample and error cases.

## Paginate a printable table from JSON records

Print a JSON array or a Bloodframe group report as a fixed-width A4 table. Align columns across pages and repeat the report title and headers every 43 records.

~~~sh
node tools/report.mjs examples/input.json report.pdf
~~~

Run from the repository root with Node.js 22 or newer. The output path must be new. Existing files are never overwritten. The command accepts regular files up to 8 MiB. Provide 1–16 columns with the same keys on every row. Null becomes blank. Nested values, unsafe integer numbers, tabs and line breaks are rejected. Pass large identifiers as strings. The writer’s existing 1 MiB limit applies. PDF text must be printable ASCII. Oversized tables fail instead of losing columns.

Import the named function `run` from `./tools/report.mjs` for programmatic use. See [the workflow tests](tests/workflow.mjs) for input and output examples.

## Quickstart

Use Node.js 22+ and the bundled WebAssembly module. No compiler is required for this example.

```sh
git clone https://github.com/Bloodstride-Labs/pagestride.git
cd pagestride
node tests/check.mjs
```

Save this as `example.mjs` in the checkout root and run `node example.mjs` from that directory. The file writers overwrite the example filename.

```js
import {readFile, writeFile} from 'node:fs/promises'
import {createPagestride} from './web/pagestride.mjs'
const lib = await createPagestride(await readFile('./web/pagestride.wasm'))
const file = lib.write("# Field report\nStation A recorded 24 readings.\nStation B recorded 16 readings.\n\n# Next steps\nReview (and archive) the observations.")
await writeFile('example.pdf', file)
```

To run the demo locally, serve the web directory with `python -m http.server 8000 --bind 127.0.0.1 --directory web` and open <http://127.0.0.1:8000/>.

### When does a line spill onto a second page?

The inputs below both have 46 source lines. The heading has room for 58
characters after the marker. Each body line holds 82. At 83 characters the
last token wraps, giving 47 rendered lines and pushing one onto page two.
The example writes `82.pdf` and `83.pdf`.

Save this as `check-example.mjs` at the repository root and run
`node check-example.mjs`.

```js
import assert from 'node:assert/strict'
import {readFile, writeFile} from 'node:fs/promises'
import {createPagestride} from './web/pagestride.mjs'
const lib = await createPagestride(await readFile('./web/pagestride.wasm'))
for (const width of [82, 83]) {
  const lines = ['# ' + 'H'.repeat(58), ...Array(44).fill('row'), 'X'.repeat(width)]
  assert.equal(lines.length, 46)
  await writeFile(width + '.pdf', lib.write(lines.join('\n')))
}
```

Verify the generated output from that directory with Python:

```python
from pypdf import PdfReader
for width, expected in [(82, 1), (83, 2)]:
    pages = len(PdfReader(f"{width}.pdf").pages)
    print(width, pages)
    assert pages == expected
```

## Input contract

Printable ASCII with LF or CRLF. A4 pages use Courier and Courier Bold. Each page holds 46 rendered lines. Body lines wrap at 82 columns and headings at 58. A long word can split. The limit is 1,000 pages. Tabs and non-ASCII characters are rejected.

### What gets written

This is a writer for new documents. It cannot open, modify or preserve existing files. The input must be nonempty and at most 1 MiB. Use LF or CRLF line endings. Invalid input throws before a download starts. The JavaScript adapter returns an owned Uint8Array.

The native export `ps_pdf` takes an input byte slice and a non-overlapping output byte slice. Pass zero output capacity to query the exact length. Allocate that many bytes and call again. Positive results are byte lengths, −1 means invalid input and −2 means insufficient output capacity. No trailing null is written. See [the C example](examples/basic.c).

Start a line with `# ` for a heading. Parentheses and backslashes are escaped automatically. This writer is for plain text. It does not embed fonts, images or editable form fields.

## Native build

Use Blood 0.0.25 with Clang 16+ and wasm-ld on PATH. The compiler is pre-alpha. On Windows use the Visual Studio C++ tools, Windows SDK and lld-link. Run from the checkout root.

```sh
cd native
blood check
blood lint
blood test
blood build pagestride --emit cdylib --opt 3 --emit-header ../pagestride.h -o ../pagestride.so
blood build pagestride --emit cdylib --opt 3 --target wasm32-unknown-unknown -o ../web/pagestride.wasm
cd ..
clang -I. examples/basic.c ./pagestride.so -o basic
LD_LIBRARY_PATH="$PWD" ./basic
node tests/check.mjs
```

On Windows use a .dll output and compile with `clang -I. examples/basic.c pagestride.lib -o basic.exe`. Run `.\basic.exe`. The [verification workflow](.github/workflows/verify.yml) checks both targets.

[MIT license](LICENSE) · [Bloodstride Labs](https://bloodstride-labs.vercel.app/)

## Install a local release candidate

Use Node.js 22+ and npm. From this checkout run `npm pack --ignore-scripts`. In a separate project install the resulting file with `npm install --offline --ignore-scripts /path/to/package.tgz`, replacing the path with the printed tarball name. The package is marked private to prevent accidental publication. No registry release is implied.

~~~js
import {load} from '@bloodstride-labs/pagestride'
const api = await load()
console.log(Object.keys(api))
~~~

The workflow subpath exports run for the file workflow. Use `python tests/package_check.py` for a clean offline installation and consumer check.

## Wrap wide records and repeat PDF headers

Save this as `records.json` and run `node tools/report.mjs records.json result.pdf` with a fresh output path.

```json
{
  "title":"Orders",
  "layout":{"id":{"width":8, "align":"right"}, "note":{"width":16}},
  "groups":[{"id":7, "note":"Requires second approval"}]
}
```

Use printable ASCII. Each column must fit its header. The total width including three spaces or separator characters between columns must fit 81 characters. Cells wrap at fixed character boundaries, including unbroken tokens. Align left (default), center or right. Each page holds 43 body lines. A record stays together or fails with its one-based row number if it cannot fit.

## Add a clickable outline

Pass `{"sections":[{"title":"Summary","groups":[{"count":2}]},{"title":"Detail","groups":[{"id":"001"}]}]}` to the report command. Each section starts on a new page and accepts its own column layout. The Blood writer resolves destinations after pagination, escapes parentheses and backslashes, and preserves repeated titles. Only the first heading in a section creates a bookmark. Native ps_sections accepts a double hash followed by a space and a 1–58 character printable ASCII title. Ordinary ps_pdf is unchanged. Maximum 1,000 total pages.

## Print on US Letter

Set `"paper":"Letter"` on the outer report object, or use `api.write(text,false,'Letter')`. Letter uses a 612 × 792 point page and 40 table lines after the repeated header. A4 remains the default with 43 table lines. Each wrapped line counts against the page budget. Section bookmarks use the selected paper size. The native ps_layout mode combines the outline bit (1) with the Letter bit (2).

## Select and rename fields before export

```json
{
  "fields": [
    {"key":"id", "label":"Order"},
    {"key":"qty", "label":"Units", "optional":true}
  ],
  "groups": [{"id":"001", "qty":0, "internal":"omit"}, {"id":"002"}]
}
```

Supply this object to the report command. Only the named fields reach the table in the given order. A missing required property stops export with its one-based record number. Optional missing values become blank cells. Use distinct labels that are not integer indexes. For multi-section documents set fields on each section. Use the final labels in layout settings. Omitted strings do not consume page width.

## Print a wide report as linked column panels

```json
{
  "groups": [{"order":"A01","qty":4,"bay":"North"}],
  "repeat": [{"key":"order","label":"Ref"}],
  "panels": [
    {"title":"Items","fields":[{"key":"qty"}]},
    {"title":"Storage","fields":[{"key":"bay"}]}
  ]
}
```

Each panel becomes a bookmarked section with the same source rows and repeated identifying fields. Only the explicitly selected fields appear. Define optional layout settings inside each panel, using its displayed header labels. Up to 32 panels can share one input table. Each panel paginates independently, so use a unique repeated key to match wrapped records. Standard page, character and size limits still apply.

## Build a summary and grouped detail report

```json
{
  "groupBy":"area",
  "sum":"units",
  "groups":[{"area":"East","units":5},{"area":"West","units":null},{"area":"East","units":-5}]
}
```

Supply the object to the report command. The summary links each first-seen group to a numbered part, row count, non-null count and exact sum. East has a valid total of zero. West has no readings and a blank total. Use integer minor units for currency. Accepted amounts are safe integers, canonical signed decimal integer strings up to 30 digits or null. The summary always includes the requested group values and totals, even when a detail projection omits those fields. The summary and each numbered detail section have their own PDF bookmark. Optional fields and layout apply to details. Paper size applies to every section. Printable ASCII and existing page limits still apply.

## Export a cross-tab report

Pass a pivot specification to the existing report command as part of the input JSON.

~~~json
{"groups":[{"region":"West","type":"Online","units":2},{"region":"East","type":"Store","units":0}],
 "pivot":{"row":"region","column":"type","value":"units","mode":"sum"}}
~~~

The output has one row per region, one column per type and a total on each axis. Order follows first appearance. A blank sum means no observed value. Zero is a measurement. Use count mode to count non-null observations. The browser adapter also exposes <code>api.pivot(groups, spec)</code> to inspect the table before export.

Provide up to 100,000 signed int32 or null observations, 500 row labels and 14 column labels. Use distinct nonnumeric column labels. Group is reserved for the row header and Total for margins. Existing document width and text limits still apply. In C, ps_pivot takes interleaved dense row and column IDs, amounts and validity bytes. Allocate a separate int64 output of 2 × (rows + 1) × (columns + 1) slots. Each row-major cell stores sum then count, including margin cells. Invalid shapes or indices return −1 before writing. Success returns 1.
