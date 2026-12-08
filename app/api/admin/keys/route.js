import crypto from 'crypto';import {db} from '@/lib/db';import {guard,json,log} from '@/lib/util';import {sha256,encrypt,decrypt} from '@/lib/crypto';
export const runtime='nodejs';
const pub=(pat,n)=>(process.env.PUBLIC_BASE_URL||'')+pat.replace('{key}',n);
export async function GET(){const g=guard();if(g)return g;
const {data,error}=await db.from('api_keys').select('id,key_name,key_enc,created_at,customers(name,username),api_services(name,url_pattern),subscriptions(status,expires_at,monthly_limit,daily_limit)').order('created_at',{ascending:false});
if(error)return json({error:error.message},500);
return json({data:data.map(({key_enc,...k})=>({...k,public_url:pub(k.api_services.url_pattern,decrypt(key_enc))}))})}
export async function POST(req){const g=guard();if(g)return g;const b=await req.json().catch(()=>({}));
let n=String(b.key_name||'').toLowerCase().trim();if(!/^[a-z0-9-]{2,40}$/.test(n))return json({error:'Key name: 2-40 chars, letters, numbers, hyphen'},400);
if(b.random_suffix)n+='-'+crypto.randomBytes(2).toString('hex');
const {data:api}=await db.from('api_services').select('id,name,url_pattern').eq('id',b.api_id).single();if(!api)return json({error:'API not found'},404);
const {data:c,error:ce}=await db.from('customers').upsert({name:b.customer_name,username:b.username},{onConflict:'username'}).select().single();if(ce)return json({error:ce.message},400);
const {data:k,error}=await db.from('api_keys').insert({api_id:api.id,customer_id:c.id,key_name:n,key_hash:sha256(n),key_enc:encrypt(n)}).select('id').single();
if(error)return json({error:error.code==='23505'?'This key name is already taken for this API':error.message},400);
const days=b.duration_days?Number(b.duration_days):null;
await db.from('subscriptions').insert({key_id:k.id,expires_at:days?new Date(Date.now()+days*864e5).toISOString():null,monthly_limit:b.monthly_limit||null,daily_limit:b.daily_limit||null});
await log('API Key Generated',c.name,{api:api.name});return json({data:{id:k.id,public_url:pub(api.url_pattern,n)}},201)}
export async function PATCH(req){const g=guard();if(g)return g;const b=await req.json().catch(()=>({}));
const {data:s}=await db.from('subscriptions').select('*').eq('key_id',b.id).single();if(!s)return json({error:'Not found'},404);let f={};
if(b.action==='revoke')f={status:'revoked'};else if(b.action==='suspend')f={status:'suspended'};else if(b.action==='enable')f={status:'active'};
else if(b.action==='extend'){const base=Math.max(Date.now(),s.expires_at?new Date(s.expires_at).getTime():0);f={status:'active',expires_at:new Date(base+Number(b.days)*864e5).toISOString()}}
else if(b.action==='limits')f={monthly_limit:b.monthly_limit??null,daily_limit:b.daily_limit??null};else return json({error:'Unknown action'},400);
await db.from('subscriptions').update(f).eq('key_id',b.id);await log('Key '+b.action,b.id);return json({ok:true})}
export async function DELETE(req){const g=guard();if(g)return g;await db.from('api_keys').delete().eq('id',new URL(req.url).searchParams.get('id'));await log('API Key Deleted');return json({ok:true})}
