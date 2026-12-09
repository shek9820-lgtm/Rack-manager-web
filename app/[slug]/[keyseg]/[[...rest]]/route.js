import {NextResponse} from 'next/server';import {db} from '@/lib/db';import {sha256,decrypt} from '@/lib/crypto';import {safeFetch} from '@/lib/ssrf';
export const runtime='nodejs';export const dynamic='force-dynamic';
const E={invalid:[401,'invalid_api_key','Invalid API key. Please check your credentials.'],expired:[403,'subscription_expired','Your subscription has expired. Please renew your subscription to continue using this API service.'],
limit:[429,'limit_reached','Your API request limit has been reached. Please upgrade or renew your plan.'],down:[503,'service_unavailable','This API service is temporarily unavailable. Please try again later.']};
const err=k=>NextResponse.json({success:false,status:E[k][1],message:E[k][2]},{status:E[k][0]});
const strip=(o,rm,keep)=>Array.isArray(o)?o.map(x=>strip(x,rm,keep)):o&&typeof o==='object'?Object.fromEntries(Object.entries(o).filter(([k])=>keep.includes(k)||!rm.includes(k)).map(([k,v])=>[k,strip(v,rm,keep)])):o;
const rmp=(o,p)=>{if(Array.isArray(o)){o.forEach(x=>rmp(x,p));return}if(!o||typeof o!=='object')return;if(p.length===1){delete o[p[0]];return}rmp(o[p[0]],p.slice(1))};
function shape(body,c,tk){if(!c||!c.filtering_enabled)return body;let o=JSON.parse(JSON.stringify(body));const rf=c.remove_fields||[];
o=strip(o,rf.filter(x=>!x.includes('.')),[]);rf.filter(x=>x.includes('.')).forEach(x=>rmp(o,x.split('.')));
const inj=c.response_format?.inject||{};if(o&&typeof o==='object'&&!Array.isArray(o))for(const [k,v] of Object.entries(inj))o[k]=typeof v==='string'?v.replace(/\{(\w+)\}/g,(m,n)=>tk[n]??m):v;return o}
async function tokens(id){const {data:s}=await db.from('subscriptions').select('expires_at,monthly_limit').eq('key_id',id).single();const d=new Date(),m=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1)).toISOString().slice(0,10);
const {data:u}=await db.from('monthly_usage').select('request_count').eq('key_id',id).eq('month',m).maybeSingle();const used=u?.request_count||0,L=s?.monthly_limit;
return {req_total:L??'unlimited',req_left:L!=null?Math.max(L-used,0):'unlimited',expiry:s?.expires_at?new Date(s.expires_at).toLocaleDateString('en-GB').replace(/\//g,'-'):'unlimited'}}
async function handle(req,{params}){const t0=Date.now(),rid=crypto.randomUUID().slice(0,8),L={};
const fin=async(res,result,x={})=>{await db.from('request_logs').insert({request_id:rid,result,http_status:res.status,response_ms:Date.now()-t0,...L,...x});return res};
const {slug,keyseg}=params;if(!keyseg.startsWith('key-'))return err('invalid');
const {data:api}=await db.from('api_services').select('*').eq('slug',slug).maybeSingle();if(!api)return err('invalid');L.api_id=api.id;
const {data:key}=await db.from('api_keys').select('id,customer_id').eq('api_id',api.id).eq('key_hash',sha256(keyseg.slice(4).toLowerCase())).maybeSingle();
if(!key)return fin(err('invalid'),'invalid_key');L.key_id=key.id;L.customer_id=key.customer_id;
if(api.status!=='active')return fin(err('down'),'api_disabled');
const {data:st}=await db.rpc('consume_request',{p_key_id:key.id});
if(st==='expired'||st==='suspended')return fin(err('expired'),st);if(st==='limit_reached'||st==='daily_limit_reached')return fin(err('limit'),st);if(st!=='ok')return fin(err('invalid'),st);
const {data:srcs}=await db.from('source_urls').select('*').eq('api_id',api.id).eq('status','active').order('priority');
const {data:cfg}=await db.from('response_configs').select('*').eq('api_id',api.id).maybeSingle();
const tk=cfg?.filtering_enabled&&cfg.response_format?.inject?await tokens(key.id):{};
const q=new URL(req.url).searchParams;const body=['GET','DELETE'].includes(api.http_method)?undefined:await req.text();
for(const s of srcs||[]){const now=new Date().toISOString();try{
let raw=s.url;const ph=/\{q\}|%7Bq%7D/i.test(raw);if(ph)raw=raw.replace(/\{q\}|%7Bq%7D/gi,encodeURIComponent(q.get('q')??''));
const u=new URL(raw);q.forEach((v,k)=>{if(!(ph&&k==='q'))u.searchParams.set(k,v)});
const h={...(api.required_headers||{}),...(s.auth_headers_enc?JSON.parse(decrypt(s.auth_headers_enc)):{})};
const r=await safeFetch(u.toString(),{method:api.http_method,headers:h,body,cache:'no-store'});if(r.status>=500||(r.status>=300&&r.status<400))throw new Error('bad');
const data=JSON.parse(await r.text());await db.from('source_urls').update({last_success_at:now,last_checked_at:now}).eq('id',s.id);
return fin(NextResponse.json(shape(data,cfg,tk),{status:r.status}),'success',{source_id:s.id})}
catch{await db.from('source_urls').update({last_failure_at:now,last_checked_at:now,failure_count:(s.failure_count||0)+1}).eq('id',s.id)}}
return fin(err('down'),'source_unavailable')}
export {handle as GET,handle as POST};
