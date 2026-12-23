import {installed,generate} from '../ollama.mjs'
const names=await installed(),name=names.find(s=>s==='qwen2.5:7b')||names[0]
console.log('Local models:',names)
if(!name)throw Error('Install a local model first')
console.log(await generate(name,'Task: Give one short poetic book title about a lighthouse.',{tokens:45,signal:AbortSignal.timeout(90000)}))
