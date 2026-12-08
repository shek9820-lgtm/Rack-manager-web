import {db} from '@/lib/db';import {guard,json,log} from '@/lib/util';import {assertSafe,safeFetch} from '@/lib/ssrf';
export const runtime='nodejs';
export async function GET(req){const g=guard();if(g)return g;const a=new URL(req.url).searchParams.get('api_id');
let q=db.from('source_urls').select('id,api_id,url,role,priority,status,notes,last_checked_at,last_success_at,last_failure_at,failure_count,api_services(name)').order('priority');if(a)q=q.eq('api_id',a);
const {data,error}=await q;return error?json({error:error.message},500):json({data})}
export async function POST(req){const g=guard();if(g)return g;const b=await req.json().catch(()=>({}));let u;
try{u=(await assertSafe(b.url)).toString()}catch(e){return json({error:e.message},400)}
const {data,error}=await db.from('source_urls').insert({api_id:b.api_id,url:u,role:b.role==='primary'?'primary':'backup',priority:b.priority||2,status:'pending_approval',notes:b.notes}).select('id').single();
if(error)return json({error:error.message},400);await log('Source URL Added',b.api_id);return json({data},201)}
export async function PATCH(req){const g=guard();if(g)return g;const {id,action}=await req.json().catch(()=>({}));
const {data:s}=await db.from('source_urls').select('*').eq('id',id).single();if(!s)return json({error:'Not found'},404);const now=new Date().toISOString();
if(action==='test'){try{const r=await safeFetch(s.url,{method:'GET'});const ok=r.status<500&&!(r.status>=300&&r.status<400);
await db.from('source_urls').update(ok?{last_checked_at:now,last_success_at:now}:{last_checked_at:now,last_failure_at:now,failure_count:s.failure_count+1}).eq('id',id);return json({ok,status:r.status})}
catch(e){await db.from('source_urls').update({last_checked_at:now,last_failure_at:now,failure_count:s.failure_count+1}).eq('id',id);return json({ok:false,error:'Connection failed'})}}
if(action==='activate'){if(!s.last_success_at)return json({error:'Test this source successfully before activating'},400);await db.from('source_urls').update({status:'active'}).eq('id',id)}
else if(action==='deactivate')await db.from('source_urls').update({status:'inactive'}).eq('id',id);
else if(action==='primary'){if(s.status!=='active')return json({error:'Activate it first'},400);await db.from('source_urls').update({role:'backup',priority:2}).eq('api_id',s.api_id);await db.from('source_urls').update({role:'primary',priority:1}).eq('id',id)}
else return json({error:'Unknown action'},400);
await log('Source URL Updated',id,{action});return json({ok:true})}
export async function DELETE(req){const g=guard();if(g)return g;await db.from('source_urls').delete().eq('id',new URL(req.url).searchParams.get('id'));await log('Source URL Deleted');return json({ok:true})}
