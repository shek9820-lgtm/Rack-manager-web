import crypto from 'crypto';
const k=()=>crypto.createHash('sha256').update(process.env.KEY_ENCRYPTION_SECRET).digest();
export const sha256=s=>crypto.createHash('sha256').update(s).digest('hex');
export function encrypt(t){const iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',k(),iv),e=Buffer.concat([c.update(t,'utf8'),c.final()]);return Buffer.concat([iv,c.getAuthTag(),e]).toString('base64')}
export function decrypt(b){const x=Buffer.from(b,'base64'),d=crypto.createDecipheriv('aes-256-gcm',k(),x.subarray(0,12));d.setAuthTag(x.subarray(12,28));return Buffer.concat([d.update(x.subarray(28)),d.final()]).toString('utf8')}
