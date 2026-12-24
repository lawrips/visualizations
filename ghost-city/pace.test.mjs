import {test} from 'node:test'
import assert from 'node:assert/strict'
import {progress,standings} from './pace.mjs'

test('live pace and position use equal-distance splits, then finish time breaks ties',()=>{
  const surge={splits:[0,360,540],finish:540}
  const steady={finish:600}
  const field=[surge,steady]
  function leader(time){
    for(const g of field)progress(g,time,2)
    return field.sort(standings)[0]
  }
  assert.equal(leader(180),steady)
  assert.equal(surge.fraction,.25)
  assert.equal(surge.pace,360)
  assert.equal(leader(420),steady)
  assert.equal(surge.pace,180)
  assert.equal(leader(510),surge)
  assert.equal(leader(720),surge)
  assert.equal(surge.fraction,1)
})
