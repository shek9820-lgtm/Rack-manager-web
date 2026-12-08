import {createClient} from '@supabase/supabase-js';
let c;
const get=()=>c||(c=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}}));
export const db=new Proxy({},{get:(_,p)=>{const x=get()[p];return typeof x==='function'?x.bind(get()):x}});
