import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {execute} from '../web/workbench/operation.mjs'
import {config} from '../web/workbench/config.mjs'
const sample=Object.fromEntries(config.fields.map(f=>[f.id,f.value]))
const check=(values={})=>execute({...sample,sample:true,...values},url=>readFile(url))
const result=await check()
assert.ok(result.report!==undefined||result.file)

assert.equal(result.rows[0].sku,'0012')
assert.equal((await check({order:'up'})).rows[0].qty,2)
assert.equal(result.file.bytes[0],37)
await assert.rejects(check({columns:'item\nitem'}))
await assert.rejects(check({sort:'other'}))

console.log('Pagestride workbench checks passed')
