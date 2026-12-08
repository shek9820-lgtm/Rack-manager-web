import {db} from '@/lib/db';import {guard,json,log,sl,RESERVED} from '@/lib/util';import {assertSafe} from '@/lib/ssrf';
export const runtime='nodejs';
const PAT=/^\/([a-z0-9-]+)\/key-\{key\}(\/[^?]*)?(\?.*)?$/;
export async function GET(){const g=guard();if(g)return g;
const {data,error}=await db.from('api_services').select('*, api_categories(name), source_urls(id,status,role)').order('created_at',{ascending:false});
return error?json({error:error.message},500):json({data})}
export async function POST(req){const g=guard();if(g)return g;const b=await req.json().catch(()=>({}));
if(!b.name)return json({error:'API name required'},400);
const pattern=b.url_pattern||`/${sl(b.name)}/key-{key}/any?q=`;const m=pattern.match(PAT);
if(!m)return json({error:'URL pattern must look like /search/key-{key}/any?q='},400);
const slug=m[1];if(RESERVED.includes(slug))return json({error:'This path is reserved'},400);
let src=null;if(b.source_url){try{src=(await assertSafe(b.source_url)).toString()}catch(e){return json({error:e.message},400)}}
let category_id=null;if(b.category){const {data:c}=await db.from('api_categories').upsert({name:b.category.trim()},{onConflict:'name'}).select().single();category_id=c?.id}
const {data:api,error}=await db.from('api_services').insert({name:b.name,slug,category_id,description:b.description,country_region:b.country_region,
http_method:b.http_method||'GET',auth_type:b.auth_type||'none',required_headers:b.required_headers||{},required_params:b.required_params||{},url_pattern:pattern,status:b.status==='disabled'?'disabled':'active'}).select().single();
if(error)return json({error:error.code==='23505'?'This URL path is already used by another API. Change the pattern.':error.message},400);
await db.from('response_configs').insert({api_id:api.id});
if(src)await db.from('source_urls').insert({api_id:api.id,url:src,role:'primary',priority:1,status:'active'});
await log('New API Created',api.name);return json({data:api},201)}
export async function PATCH(req){const g=guard();if(g)return g;const {id,...b}=await req.json().catch(()=>({}));
const f={};for(const k of ['name','description','country_region','status','required_headers','required_params'])if(k in b)f[k]=b[k];f.updated_at=new Date().toISOString();
const {data,error}=await db.from('api_services').update(f).eq('id',id).select().single();if(error)return json({error:error.message},400);
await log(b.status?`API ${b.status==='active'?'Enabled':'Disabled'}`:'API Updated',data.name);return json({data})}
export async function DELETE(req){const g=guard();if(g)return g;const u=new URL(req.url);
if(u.searchParams.get('confirm')!=='true')return json({error:'Confirmation required: all keys and subscriptions of this API will be deleted'},400);
const {data}=await db.from('api_services').delete().eq('id',u.searchParams.get('id')).select().single();await log('API Deleted',data?.name);return json({ok:true})}
