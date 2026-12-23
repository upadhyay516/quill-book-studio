import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {editLocal} from '../dist/edit-local.mjs'
const mock=text=>async()=>[{generated_text:[{content:text}]}]
test('logo destinations point to the opposite view',()=>{
 assert.match(readFileSync('dist/index.html','utf8'),/<a href="\/studio.html" aria-label="Open Quill studio".*><img/)
 assert.match(readFileSync('studio.js','utf8'),/<a href="\/" aria-label="Quill home"/)
})
test('one sentence requested',async()=>{
 assert.equal(await editLocal(mock('Dawn broke. Birds called.'),'Task: Write a single sentence.'),'Dawn broke.')
})
test('reject a rewrite that fails to shorten the selection',async()=>{
 await assert.rejects(editLocal(mock('A very long response.'),'Selected text: Four words are here.\nTask: Shorten this.'),/did not get shorter/)
})

test('PDF uses an on-device download without a popup',()=>{
 const source=readFileSync('studio.js','utf8')
 const exporter=source.slice(source.indexOf('function pdfExport'),source.indexOf('async function design'))
 assert.doesNotMatch(exporter,/window\.open|\.print\(/)
 assert.match(exporter,/application\/pdf/)
 assert.match(exporter,/pdf-worker\.js/)
 assert.match(exporter,/a\.download=/)
})
