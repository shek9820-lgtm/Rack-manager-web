import {NextResponse} from 'next/server';import {isAdmin} from './auth';import {db} from './db';
export const json=(d,s=200)=>NextResponse.json(d,{status:s});
export const guard=()=>isAdmin()?null:json({error:'unauthorized'},401);
export const log=(action,target,details={})=>db.from('activity_logs').insert({action,target,details});
export const sl=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const RESERVED=['api','admin','login','_next','static'];
