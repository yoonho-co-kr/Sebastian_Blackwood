import { createHmac, timingSafeEqual } from "node:crypto";
const secret=()=>process.env.SESSION_SECRET||"development-only-secret";
export const sign=(value:string)=>`${value}.${createHmac("sha256",secret()).update(value).digest("hex")}`;
export function verify(signed?:string){if(!signed)return null;const i=signed.lastIndexOf(".");if(i<0)return null;const v=signed.slice(0,i),a=Buffer.from(signed.slice(i+1)),b=Buffer.from(sign(v).slice(i+1));return a.length===b.length&&timingSafeEqual(a,b)?v:null}
