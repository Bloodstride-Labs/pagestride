import assert from 'node:assert/strict'
import { load } from '../node.mjs'
import { pathToFileURL } from 'node:url'
import { writeFile } from 'node:fs/promises'

const api = await load()
const source = '# Packing list (A)\nTea 12\nCoffee 4'
const file = api.write(source)
assert.equal(Buffer.from(file.subarray(0, 4)).toString('hex'), '25504446')
assert.deepEqual(api.write(source), file)
if (process.argv[2] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await writeFile(process.argv[2], file, {flag: 'wx'})
}
console.log('PDF ready')
