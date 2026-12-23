import {build} from 'esbuild'
import {copyFileSync as copy} from 'node:fs'
const bundle=(entry,out)=>build({entryPoints:[entry],outfile:'dist/'+out+'.js',bundle:true,minify:true,format:'esm'})
await Promise.all([bundle('studio.js','app'),bundle('node_modules/@mlc-ai/web-llm/lib/index.js','model')])
copy('node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2','dist/ui.woff2')
copy('node_modules/@fontsource/lora/files/lora-latin-400-normal.woff2','dist/book.woff2')
for(const f of ['transformers.min.js','ort-wasm-simd-threaded.jsep.wasm','ort-wasm-simd-threaded.jsep.mjs'])copy('node_modules/@huggingface/transformers/dist/'+f,'dist/'+f)
for(const file of ['pdfmake.min.js','vfs_fonts.js'])copy('node_modules/pdfmake/build/'+file,'dist/'+file)
copy('node_modules/pdfmake/LICENSE','dist/pdfmake-license.txt')
