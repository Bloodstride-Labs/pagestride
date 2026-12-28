import {readFile,writeFile,stat} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {createPagestride} from '../web/pagestride.mjs'
const api=await createPagestride(await readFile(new URL('../web/pagestride.wasm',import.meta.url)))

export function run(input){
  const rows=Array.isArray(input)?input:input?.groups
  const record=r=>r!==null&&typeof r==='object'&&!Array.isArray(r)
  if(!Array.isArray(rows)||!rows.length||!record(rows[0])||rows.length>10000)
    throw TypeError('Expected 1 to 10000 records or a grouped report')
  const keys=Object.keys(rows[0])
  if(keys.length<1||keys.length>16)throw RangeError('Expected 1 to 16 columns')
  function cell(x,row){
    if(x===null)return ''
    if(!['string','number','boolean'].includes(typeof x)||!String(x).isWellFormed()||
      (typeof x==='number'&&(!Number.isFinite(x)||(Number.isInteger(x)&&!Number.isSafeInteger(x))))||
      /[\u0000-\u001f]/.test(String(x)))throw TypeError('Invalid cell in row '+row)
    return String(x)
  }
  if(keys.some(k=>!k.trim()||k!==k.trimEnd()||k!==k.trimStart()))throw Error('Use nonempty trimmed column names')
  const header=keys.map(k=>cell(k,0))
  const data=rows.map((row,i)=>{
    if(!record(row)||Object.keys(row).length!==keys.length||!keys.every(k=>Object.hasOwn(row,k)))
      throw Error('Columns differ in row '+(i+1))
    return keys.map(k=>cell(row[k],i+1))
  })
  const title=Array.isArray(input)?'Record report':input.title??'Group report'
  if(typeof title!=='string'||!title.trim()||cell(title,0).length>58)throw Error('Choose a title of 1 to 58 characters')
  const widths=header.map((key,i)=>data.reduce((w,r)=>Math.max(w,r[i].length),key.length))
  if(widths.reduce((a,b)=>a+b,0)+3*(widths.length-1)>81)
    throw RangeError('Table is too wide. Shorten the values or select fewer fields.')
  const line=row=>' '+row.map((v,i)=>v.padEnd(widths[i])).join(' | ')
  const lines=[]
  for(let i=0;i<data.length;i++){
    if(i%43===0)lines.push('# '+title,line(header),'-'.repeat(line(header).length))
    lines.push(line(data[i]))
  }
  return api.write(lines.join('\n'))
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    const [source,...options]=process.argv.slice(2)
    if(!source)throw Error('Usage: node tools/report.mjs INPUT report.pdf')
    const info=await stat(source)
    if(!info.isFile()||info.size>8*1024*1024)throw Error('Expected a regular file within the size limit')
    const raw=await readFile(source)
    if(raw.length>8*1024*1024)throw Error('File grew beyond the size limit')
    const input=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw))
    if(options.length!==1)throw Error('Supply one new output filename')
    await writeFile(options[0],run(input),{flag:'wx'})
  }catch(error){
    console.error(error.message)
    process.exitCode=1
  }
}
