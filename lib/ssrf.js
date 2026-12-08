import dns from 'dns/promises';import net from 'net';
const b4=ip=>{const [a,b]=ip.split('.').map(Number);return a===0||a===10||a===127||(a===169&&b===254)||(a===172&&b>=16&&b<=31)||(a===192&&b===168)||(a===100&&b>=64&&b<=127)||a>=224};
const b6=ip=>{const x=ip.toLowerCase();return x==='::1'||x==='::'||/^f[cd]/.test(x)||x.startsWith('fe80')||(x.startsWith('::ffff:')&&net.isIPv4(x.slice(7))&&b4(x.slice(7)))};
export async function assertSafe(u){let url;try{url=new URL(u)}catch{throw new Error('Invalid URL')}
if(url.protocol!=='https:')throw new Error('Only https URLs are allowed');if(url.username||url.password)throw new Error('Credentials in URL not allowed');
const h=url.hostname.replace(/^\[|\]$/g,'');const ips=net.isIP(h)?[{address:h}]:await dns.lookup(h,{all:true});
if(!ips.length)throw new Error('Host not found');for(const {address} of ips){if(net.isIPv4(address)?b4(address):b6(address))throw new Error('Blocked address')}return url}
export async function safeFetch(u,opt={}){const url=await assertSafe(u);const c=new AbortController(),t=setTimeout(()=>c.abort(),opt.timeout||10000);
try{return await fetch(url,{...opt,redirect:'manual',signal:c.signal})}finally{clearTimeout(t)}}
