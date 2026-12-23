export async function editLocal(generator,prompt){
 const task=prompt.slice(prompt.lastIndexOf('Task:')+5).trim()
 const excerpt=prompt.match(/^Selected text: ([\s\S]+?)\nTask:/)?.[1]
 const shorten=excerpt&&/shorten|shorter|concis|tighten|cut (this|it|the)/i.test(task)
 const one=/\b(one|a|single|1) (?:[\w-]+ ){0,3}sentence\b/i.test(task)
 const generate=async (content,n)=>{
 const out=await generator([{role:'system',content:'You edit books. Return only the requested text. Do not invent facts or sources.'},{role:'user',content}],{max_new_tokens:n,do_sample:false,return_full_text:false})
 const text=out[0].generated_text.at(-1).content.trim()
 if(!text)throw Error('Empty draft. Try a shorter request.')
 return text
 }
 const size=s=>s.trim().split(/\s+/).length
 const limit=shorten?Math.max(1,size(excerpt)-1):0
 let result=await generate(shorten?'Rewrite in '+limit+' words or fewer. Keep the meaning. Give only the rewrite.\n'+excerpt:prompt,one||shorten&&limit<20?64:280)
 if(shorten&&size(result)>limit){
 const next=await generate('Remove unnecessary words. Use fewer than '+size(excerpt)+' words. Example: "In order to see, open your eyes." becomes "Open your eyes to see."\nNow shorten: '+excerpt,Math.min(280,limit*3+8))
 if(size(next)<size(result))result=next
 }
 if(one)result=Array.from(new Intl.Segmenter('en',{granularity:'sentence'}).segment(result))[0].segment.trim()
 if(shorten&&size(result)>limit)throw Error('The draft did not get shorter. Try selecting a longer passage.')
 return result
}
