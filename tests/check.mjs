import assert from 'node:assert/strict'
import {readFile, writeFile} from 'node:fs/promises'
import {createPagestride} from '../web/pagestride.mjs'
const lib=await createPagestride(await readFile(new URL('../web/pagestride.wasm',import.meta.url)))
const input="# Report (Q1)\nX\\\\Y\\\n" + Array.from({length:95},(_,i)=>"record "+i).join("\n")
const file=lib.write(input)
assert.deepEqual(file,lib.write(input))
assert.equal(String.fromCharCode(...file.slice(0,2)),'%P')
for(const bad of ['',...["a\tb","café"]])assert.throws(()=>lib.write(bad))
if(process.argv[2])await writeFile(process.argv[2],file)
console.log('Determinism, signature and rejection tests passed',file.length)
