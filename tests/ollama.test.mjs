import test from 'node:test'
import assert from 'node:assert/strict'
import {generate,evidence,installed,blankChapters} from '../ollama.mjs'
test('only blank chapters are eligible for sequential drafts',()=>{
 const filled={body:'My text'},empty={body:'   '}
 assert.deepEqual(blankChapters([filled,empty],x=>x),[empty])
})
test('source ranking retrieves a passage deep inside an imported document',()=>{
 const results=evidence([{title:'Sea',text:'waves '.repeat(2000)+'beacon tower lantern'}],'lantern beacon').split('\n')
 assert.match(results[0],/\[S1\].*beacon tower/)
})
test('local generation uses loopback and joins split messages',async t=>{
 t.mock.method(globalThis,'fetch',async(url,o)=>{
 assert.match(url,/^http:\/\/127.0.0.1:11434\/api\//)
 if(url.endsWith('tags'))return Response.json({models:[{name:'x:cloud'},{name:'local'}]})
 assert.equal(JSON.parse(o.body).model,'local')
 return new Response('{"message":{"content":"First "}}\n{"message":{"content":"draft"},"done":true}')
 })
 assert.deepEqual(await installed(),['local'])
 assert.equal(await generate('local','write'),'First draft')
 await assert.rejects(generate('x:cloud','write'))
})
