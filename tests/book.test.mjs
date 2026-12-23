import test from 'node:test'
import assert from 'node:assert/strict'
import {parsePlan,readMemory,revision,continuity,progressLabel} from '../book.mjs'
import {generate} from '../ollama.mjs'

test('invalid, incomplete and duplicate plans cannot become chapters',()=>{
 const ch={title:'Sea',notes:'An opening'}
 const plan=JSON.stringify({chapters:[ch,ch]})
 assert.throws(()=>parsePlan(plan,2))
 assert.throws(()=>parsePlan(plan,3))
 assert.throws(()=>parsePlan('bad response',1))
 assert.deepEqual(parsePlan(JSON.stringify({chapters:[ch]}),1),[ch])
})
test('older relevant character notes are included, edited prose invalidates them',()=>{
 const chapters=Array.from({length:12},(_,i)=>({body:'test',recap:{
  ...readMemory({summary:'Note '+i,characters:i?'Other':'Mira',world:'Sea'}),revision:revision('test')
 }}))
 const prompt=()=>continuity(chapters,x=>x,'Mira returns')
 assert.match(prompt(),/Mira/)
 assert.match(prompt(),/Note 11/)
 chapters[0].body='changed'
 assert.doesNotMatch(prompt(),/Mira/)
 assert.throws(()=>readMemory({summary:'unstructured'}))
})
test('estimates wait for enough prose and show elapsed time',()=>{
 assert.match(progressLabel(1,0,100),/Estimating/)
 assert.match(progressLabel(30,50,100),/100 words\/min.*0m 30s elapsed.*0m 30s left/)
})
test('Qwen 3 disables thinking and truncated drafts fail safely',async t=>{
 t.mock.method(globalThis,'fetch',async(_,options)=>{
  const request=JSON.parse(options.body)
  assert.equal(request.think,false)
  assert.equal(request.options.num_ctx,8192)
  return new Response(JSON.stringify({done:true,done_reason:'length',message:{content:'unfinished'}}))
 })
 await assert.rejects(generate('qwen3:14b','Draft',{strict:true}),/limit/)
})

import {outlineRows,finishPlan} from '../book.mjs'
test('plot lines stay with the corresponding Markdown chapter',()=>{
 const rows=outlineRows('Outline\n### **Chapter 1: Arrival**\n- **Events**: Thor arrives.\n- **Character Development**: Thor questions whether Odin\nChapter 2 — The Gate')
 assert.deepEqual(rows.map(r=>r.title),['Arrival','The Gate'])
 assert.match(rows[0].notes,/whether Odin/)
 assert.throws(()=>outlineRows('Title\nEvents: rebellion'))
})
test('complete four chapters to fifteen in small requests',async()=>{
 const seed=outlineRows('A\nB\nC\nD'),sizes=[]
 const result=await finishPlan(seed,15,async(n,prior,task,done)=>{
  sizes.push(n)
  assert.match(prior,/1. A/)
  return JSON.stringify({chapters:Array.from({length:n},(_,i)=>({title:'Title '+(done+i),notes:'Details'}))})
 })
 assert.deepEqual(sizes,[4,4,3])
 assert.equal(result.length,15)
 assert.deepEqual(result.slice(0,4),seed)
})
