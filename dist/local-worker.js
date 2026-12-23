import {editLocal} from './edit-local.mjs'
import {pipeline,env} from './transformers.min.js'
env.allowLocalModels=false
env.backends.onnx.wasm.wasmPaths=new URL('./',self.location.href).href
env.backends.onnx.wasm.numThreads=1
let generator
self.onmessage=async ({data})=>{
 try{
 if(data.load){
 generator=await pipeline('text-generation','onnx-community/Qwen2.5-0.5B-Instruct',{device:'wasm',dtype:'q4',progress_callback:r=>{
 if(r.status==='progress'&&r.file.includes('onnx'))self.postMessage({status:'Loading local model · '+Math.round(r.progress)+'%'})
 }})
 self.postMessage({ready:true})
 }else{
 const result=await editLocal(generator,data.prompt)
 self.postMessage({result})
 }
 }catch(err){self.postMessage({error:err.message})}
}
