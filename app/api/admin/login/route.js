import {NextResponse} from 'next/server';import {db} from '@/lib/db';import {checkLogin,makeToken} from '@/lib/auth';import {json,log} from '@/lib/util';
export const runtime='nodejs';
export async function POST(req){const ip=(req.headers.get('x-forwarded-for')||'unknown').split(',')[0].trim();
const {count}=await db.from('activity_logs').select('id',{count:'exact',head:true}).eq('action','login_failed').eq('details->>ip',ip).gte('created_at',new Date(Date.now()-9e5).toISOString());
if((count||0)>=5)return json({error:'Too many attempts. Try again in 15 minutes.'},429);
const {username,password}=await req.json().catch(()=>({}));
if(!checkLogin(username,password)){await log('login_failed','admin',{ip});return json({error:'Invalid credentials'},401)}
const r=NextResponse.json({ok:true});r.cookies.set('rk_session',makeToken(username),{httpOnly:true,secure:true,sameSite:'strict',path:'/',maxAge:43200});return r}
