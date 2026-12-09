import {db} from '@/lib/db';import {guard,json,log} from '@/lib/util';import {safeFetch} from '@/lib/ssrf';
export const runtime='nodejs';
export async function GET(req){const g=guard();if(g)return g;
const {data}=await db.from('response_configs').select('*').eq('api_id',new URL(req.url).searchParams.get('api_id')).maybeSingle();return json({data})}
export async function POST(req){const g=guard();if(g)return g;const {api_id,q}=await req.json().catch(()=>({}));
const {data:api}=await db.from('api_services').select('*').eq('id',api_id).single();
const {data:s}=await db.from('source_urls').select('*').eq('api_id',api_id).eq('status','active').order('priority').limit(1).maybeSingle();
if(!api||!s)return json({error:'Active source URL not found for this API'},400);
const qs=String(q||'').replace(/^\?/,'');const ph=/\{q\}|%7Bq%7D/i.test(s.url);
let raw=s.url;if(ph)raw=raw.replace(/\{q\}|%7Bq%7D/gi,encodeURIComponent(qs.includes('=')?(new URLSearchParams(qs).get('q')??''):qs));
const u=new URL(raw);
if(qs){if(qs.includes('='))new URLSearchParams(qs).forEach((v,k)=>{if(!(ph&&k==='q'))u.searchParams.set(k,v)});else if(!ph)u.searchParams.set('q',qs)}
try{const r=await safeFetch(u.toString(),{method:api.http_method,headers:api.required_headers||{},cache:'no-store'});return json({data:JSON.parse(await r.text())})}
catch{return json({error:'Could not get a valid JSON response from the source'},502)}}
export async function PUT(req){const g=guard();if(g)return g;const b=await req.json().catch(()=>({}));
const {error}=await db.from('response_configs').upsert({api_id:b.api_id,filtering_enabled:true,remove_fields:b.remove_fields||[],response_format:{inject:b.inject||{}},updated_at:new Date().toISOString()},{onConflict:'api_id'});
if(error)return json({error:error.message},400);await log('Response Rules Saved',b.api_id);return json({ok:true})}
