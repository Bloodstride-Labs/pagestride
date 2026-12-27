import assert from 'node:assert/strict'
import {readFile, writeFile} from 'node:fs/promises'
import {createPagestride} from '../web/pagestride.mjs'
const lib=await createPagestride(await readFile(new URL('../web/pagestride.wasm',import.meta.url)))
const input="# Report (Q1)\nX\\\\Y\\\n" + Array.from({length:95},(_,i)=>"record "+i).join("\n")
const file=lib.write(input)
assert.deepEqual(file,lib.write(input))
assert.equal(String.fromCharCode(...file.slice(0,2)),'%P')
for(const bad of ['',...["a\tb","café"]])assert.throws(()=>lib.write(bad))
// Short ASCII records neither wrap nor need PDF escaping. Check the text on each page,
// not just the page count: the last record can otherwise be dropped or printed twice.
for (const [count, sizes] of [[45, [45]], [46, [46]], [47, [46, 1]]]) {
  const records = Array.from({length: count}, (_, i) => `row ${i + 1}`)
  for (const trailing of ['', '\n']) {
    const label = `${count} records, ${trailing ? 'with' : 'without'} trailing newline`
    const pdf = new TextDecoder().decode(lib.write(records.join('\n') + trailing))
    const pages = [...pdf.matchAll(/\bstream\r?\n([\s\S]*?)\r?\nendstream\b/g)]
    assert.equal(Number(pdf.match(/\/Count\s+(\d+)\b/)?.[1]), sizes.length, label)
    assert.equal(pages.length, sizes.length, label)
    let offset = 0
    for (const [i, size] of sizes.entries()) {
      const texts = [...pages[i][1].matchAll(/\(([^()]*)\)\s+Tj\b/g)].map(match => match[1])
      assert.deepEqual(texts, [...records.slice(offset, offset + size), `Page ${i + 1} of ${sizes.length}`], `${label}, page ${i + 1}`)
      offset += size
    }
  }
}
if(process.argv[2])await writeFile(process.argv[2],file)
console.log('Determinism, signature, rejection and pagination tests passed',file.length)
