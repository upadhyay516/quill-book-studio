import test from 'node:test'
import assert from 'node:assert/strict'
import handler,{publicConfig,validateBook,validPlan} from '../api/index.mjs'
import {Readable} from 'node:stream'
import {createHmac} from 'node:crypto'
const env=process.env
for(const k of ['SUPABASE_URL','QUILL_SERVER_SECRET','SUPABASE_PUBLISHABLE_KEY','RAZORPAY_KEY_SECRET','VERCEL_OIDC_TOKEN','RAZORPAY_KEY_ID','RAZORPAY_PLAN_ID','RAZORPAY_WEBHOOK_SECRET','AI_GATEWAY_API_KEY'])delete env[k]
async function request(action,method='POST',body={},headers={}){
 const req=Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{headers,query:{action},method})
 const res={setHeader(){},status(code){this.code=code;return this},json(data){this.data=data}}
 await handler(req,res);return res
}
test('unconfigured deployment fails closed',async()=>{
 assert.equal(publicConfig().billing,false)
 assert.equal((await request('ai')).code,503)
 assert.equal((await request('save','GET')).code,405)
})
test('config never returns server credentials or enables live purchases',async()=>{
 Object.assign(env,{SUPABASE_URL:'https://example.supabase.co',SUPABASE_PUBLISHABLE_KEY:'public',QUILL_SERVER_SECRET:'private-db',RAZORPAY_PLAN_ID:'price_1',RAZORPAY_KEY_SECRET:'private-key',RAZORPAY_KEY_ID:'rzp_live_private',RAZORPAY_WEBHOOK_SECRET:'private-webhook',AI_GATEWAY_API_KEY:'private-ai'})
 const r=await request('config','GET')
 assert.equal(JSON.stringify(r.data).includes('private'),false)
 assert.equal(r.data.billing,false)
 env.RAZORPAY_KEY_ID='rzp_test_example'
 assert.equal(publicConfig().billing,true)
})
test('anonymous requests rejected',async()=>{
 for(const a of ['list','open','save','delete','ai','portal','checkout'])assert.equal((await request(a)).code,401)
})
test('webhook requires valid Razorpay signature',async()=>{
 assert.equal((await request('webhook')).code,400)
 const body={type:'ignored.test'}
 const signature=createHmac('sha256',env.RAZORPAY_WEBHOOK_SECRET).update(JSON.stringify(body)).digest('hex')
 assert.equal((await request('webhook','POST',body,{'x-razorpay-signature':signature})).code,200)
})
test('only expected plan with active status gets the higher limit',()=>{
 const sub={status:'active',plan_id:'price_1'}
 assert.equal(validPlan(sub),true)
 assert.equal(validPlan({...sub,status:'canceled'}),false)
 sub.plan_id='wrong'
 assert.equal(validPlan(sub),false)
})
test('invalid book shape rejected',()=>{
 assert.throws(()=>validateBook({title:'a',chapters:[]}))
 validateBook({title:'a',chapters:[{title:'a',body:'<p>b</p>'}],sources:[]})
})
test('hosted generation restores failed quota and keeps successful quota',async t=>{
 let refunds=0,ok=false,charges=0
 const uid='11111111-1111-4111-8111-111111111111'
 t.mock.method(globalThis,'fetch',async url=>{
 const path=new URL(url).pathname
 if(path==='/auth/v1/user')return Response.json({id:uid,email_confirmed_at:'2026-12-01'})
 if(path.endsWith('quill_members'))return Response.json(null)
 if(path.endsWith('quill_count')){charges++;return Response.json(1)}
 if(path.endsWith('quill_refund')){refunds++;return new Response(null,{status:204})}
 if(path.endsWith('chat/completions'))return ok?Response.json({choices:[{message:{content:'A sentence.'}}]}):Response.json({},{status:403})
 throw Error('Unexpected endpoint')
 })
 const call=()=>request('ai','POST',{prompt:'Test'},{authorization:'Bearer fake'})
 assert.equal((await call()).code,502)
 assert.equal(refunds,1)
 ok=true
 assert.equal((await call()).data.text,'A sentence.')
 assert.equal(charges,2)
 assert.equal(refunds,1)
})
test('subscription webhook checks current Razorpay state before applying any changes',async t=>{
 const uid='11111111-1111-4111-8111-111111111111'
 let status='active',changes=[]
 t.mock.method(globalThis,'fetch',async (url,init)=>{
 if(String(url).endsWith('/subscriptions/sub_demo'))return Response.json({id:'sub_demo',status,plan_id:env.RAZORPAY_PLAN_ID,notes:{quill_uid:uid}})
 if(String(url).endsWith('quill_plan')){changes.push(JSON.parse(init.body).enabled);return new Response(null,{status:204})}
 throw Error('Unexpected endpoint')
 })
 const body={event:'subscription.activated',payload:{subscription:{entity:{id:'sub_demo'}}}}
 const signature=createHmac('sha256',env.RAZORPAY_WEBHOOK_SECRET).update(JSON.stringify(body)).digest('hex')
 const call=s=>request('webhook','POST',body,{'x-razorpay-signature':s})
 assert.equal((await call(signature+'x')).code,400)
 assert.equal((await call(signature)).code,200)
 status='cancelled'
 assert.equal((await call(signature)).code,200)
 assert.deepEqual(changes,[true,false])
})
test('production key remains read-only for the test checkout',()=>{
 env.NEXT_PUBLIC_RAZORPAY_KEY_ID='rzp_live_example'
 assert.equal(publicConfig().billing,false)
 delete env.NEXT_PUBLIC_RAZORPAY_KEY_ID
})
