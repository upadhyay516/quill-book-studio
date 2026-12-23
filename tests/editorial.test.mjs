import test from 'node:test'
import assert from 'node:assert/strict'
import {audit,checkedSection,sceneList} from '../editorial.mjs'
const sample=Array.from({length:75},(_,i)=>'test'+i).join(' ')
test('long matches are counted once across chapters despite punctuation',()=>{
 const r=audit([sample,'Hello '+sample.toUpperCase().replaceAll(' ',', ')])
 assert.equal(r.repeated,75)
 assert.equal(r.hits[0].from,1)
 assert.equal(r.hits[0].original,0)
})
test('short motifs are allowed and watch words respect boundaries',()=>{
 const r=audit(['“Sea of glass.” Sea of glass. Seas.'],'sea,glass,ass')
 assert.equal(r.repeated,0)
 assert.deepEqual(r.mentions.map(x=>x.chapters),[[1],[1],[]])
 assert.equal(r.stats[0].quoted,43)
})
test('retries internal repeats and copied sections before accepting',async()=>{
 const result=await checkedSection([sample],async n=>[sample,(sample.replaceAll('test','new')+' ').repeat(2),'A bell rang.'][n])
 assert.equal(result,'A bell rang.')
})
test('limits failed retries and propagates cancellation',async()=>{
 let count=0
 await assert.rejects(checkedSection([sample],async()=>{count++;return sample}),/three attempts/)
 assert.equal(count,3)
 await assert.rejects(checkedSection([],async()=>{throw Error('Stopped')}),/Stopped/)
})
test('beat plan must contain one distinct beat per section',()=>{
 assert.deepEqual(sceneList('{"beats":["Start","End"]}',2),['Start','End'])
 assert.throws(()=>sceneList('{"beats":["Start","start"]}',2))
 assert.throws(()=>sceneList('{"beats":["Start"]}',2))
})
