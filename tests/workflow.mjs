import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {run} from '../tools/report.mjs'
const raw=await readFile(new URL('../examples/input.json',import.meta.url))
const input=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw))
assert.ok(run(input).length>200)
const rows=[{name:'East',number:4},{number:0,name:'West'}]
assert.deepEqual(run(rows),run([rows[0],{name:'West',number:0}]))
for(const bad of [[],[rows[0],{number:0,region:'West'}],[{a:'x',b:'bad\tcell'}],
  [{a:1,b:{}}],[{a:0,b:1e20}]])assert.throws(()=>run(bad))
assert.throws(()=>run([{label:'x'.repeat(82)}]))
const pdf=new TextDecoder().decode(run(Array.from({length:44},(_,i)=>({name:'row'+i}))))
assert.equal((pdf.match(/Record report/g)||[]).length,2)

console.log('pagestride workflow checks passed')

assert.throws(()=>run({groups:[{v:'a'},{v:'x'.repeat(44)}],layout:{v:{width:1}}}),/Row 2/)
assert.throws(()=>run({groups:rows,layout:{name:{width:3}}}))
assert.throws(()=>run({groups:rows,layout:{name:{align:'bad'}}}))
const aligned=run({groups:[{v:'hi',w:'x'}],layout:{v:{width:4,align:'center'},w:{width:3,align:'right'}}})
assert.ok(new TextDecoder().decode(aligned).includes('  hi  |   x'))

{
  const input={fields:[{key:'id',label:'Order'},{key:'units',label:'Units',optional:true}],
    groups:[{units:0,id:'001',extra:'omit-this'},{id:'002',extra:{nested:true}}]}
  assert.ok(run(input).length>100)
  assert.throws(()=>run({...input,groups:[{units:1}]}),/Missing id at record 1/)
  assert.throws(()=>run({...input,fields:[{key:'id'},{key:'id',label:'ID'}]}))
  assert.throws(()=>run({...input,fields:[]}))
  assert.throws(()=>run({...input,fields:[{key:'id',label:'0'}]}))
}

{
  const sample={groups:rows,repeat:[{key:'name'}],panels:[{title:'Detail',fields:[{key:'number'}]}]}
  assert.ok(run(sample).length>100)
  assert.throws(()=>run({...sample,panels:[]}))
  assert.throws(()=>run({...sample,fields:[]}))
  assert.throws(()=>run({...sample,repeat:[{key:'number'}]}))
  assert.throws(()=>run({...sample,panels:[{title:'broken',fields:[{key:'missing'}]}]}))
}

{
  const spec={groupBy:'name',sum:'number',groups:rows}
  assert.ok(run(spec).length>200)
  assert.throws(()=>run({...spec,groups:[{name:'A',number:0.5}]}),/record 1/)
  assert.throws(()=>run({...spec,groups:[{name:'A',number:2**54}]}))
  assert.throws(()=>run({...spec,sections:[]}))
}

// Keep the README example executable from a fresh checkout.
await import('../examples/first-run.mjs')
