import {readFile} from 'node:fs/promises'
import {createPagestride} from './web/pagestride.mjs'
export {createPagestride}
export async function load(){
  return createPagestride(await readFile(new URL('./web/pagestride.wasm',import.meta.url)))
}
