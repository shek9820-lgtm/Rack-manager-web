import crypto from 'crypto';import bcrypt from 'bcryptjs';import {cookies} from 'next/headers';
const sign=p=>crypto.createHmac('sha256',process.env.SESSION_SECRET).update(p).digest('base64url');
export function makeToken(u){const p=Buffer.from(JSON.stringify({u,exp:Date.now()+12*36e5})).toString('base64url');return p+'.'+sign(p)}
export function isAdmin(){const t=cookies().get('rk_session')?.value;if(!t)return false;const [p,s]=t.split('.');if(!p||!s)return false;
const a=Buffer.from(s),b=Buffer.from(sign(p));if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return false;
try{return JSON.parse(Buffer.from(p,'base64url')).exp>Date.now()}catch{return false}}
export const checkLogin=(u,p)=>!!process.env.ADMIN_PASSWORD_HASH&&u===process.env.ADMIN_USERNAME&&bcrypt.compareSync(String(p||''),process.env.ADMIN_PASSWORD_HASH);
