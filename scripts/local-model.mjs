import {pipeline} from '@huggingface/transformers'
import {editLocal} from '../dist/edit-local.mjs'
const gen=await pipeline('text-generation','onnx-community/Qwen2.5-0.5B-Instruct',{dtype:'q4',device:'cpu',session_options:{intraOpNumThreads:4}})
for(const prompt of ['Selected text: In order to focus, remove notifications.\nTask: Rewrite this sentence more concisely.','Task: Write a vivid opening sentence about a lighthouse during a storm.']){
 console.log(await editLocal(gen,prompt))
}
