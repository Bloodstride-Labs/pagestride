import assert from 'node:assert/strict'
import {load} from '@bloodstride-labs/pagestride'
const api=await load()
assert.equal(api.write('Hello')[0],37)
import {run} from '@bloodstride-labs/pagestride/workflow'
assert.equal(typeof run,'function')
