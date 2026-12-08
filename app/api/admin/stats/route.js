import {db} from '@/lib/db';import {guard,json} from '@/lib/util';
export const runtime='nodejs';export const dynamic='force-dynamic';
export async function GET(){const g=guard();if(g)return g;
const ago=d=>new Date(Date.now()-d*864e5).toISOString();
const R=()=>db.from('request_logs').select('id',{count:'exact',head:true});
const day=new Date();day.setHours(0,0,0,0);
const [t,td,w,m]=await Promise.all([R(),R().gte('created_at',day.toISOString()),R().gte('created_at',ago(7)),R().gte('created_at',ago(30))]);
const [logs,act,cust,reqs]=await Promise.all([
db.from('request_logs').select('request_id,http_status,response_ms,created_at,api_services(name),customers(name)').order('created_at',{ascending:false}).limit(50),
db.from('activity_logs').select('action,target,created_at').neq('action','login_failed').order('created_at',{ascending:false}).limit(30),
db.from('customers').select('id,name,username,status'),
db.from('request_logs').select('created_at,api_id').gte('created_at',ago(14)).limit(10000)]);
return json({total:t.count||0,today:td.count||0,week:w.count||0,month:m.count||0,logs:logs.data||[],act:act.data||[],customers:cust.data||[],reqs:reqs.data||[]})}
