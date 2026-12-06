import { createHash, createHmac, timingSafeEqual, randomBytes } from "node:crypto";
import { next, ipAddress } from "@vercel/functions";
import { publicIcon, iconHead } from "./genesis-icons.js";

const COOKIE = "__Host-genesis_intent";
const CHALLENGE = "__Host-genesis_pledge";
const ENDPOINT = "/";
const LEGACY_ENDPOINT = "/__genesis_intent/choice";
const AGE = 34560000; // 400 days, common browser persistence limit
const VERSION = "v1";
const EXIT = "https://example.com/";
const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  "Referrer-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff"
};
const escape = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function safeTarget(value, origin) {
  try {
    if(typeof value!=="string" || !value.startsWith("/") || value.startsWith("//") || value.includes("\\") || /[\x00-\x20\x7f]/.test(value)) return "/";
    const u=new URL(value,origin);
    if(u.origin!==origin || u.pathname===LEGACY_ENDPOINT) return "/";
    return u.pathname+u.search+u.hash;
  } catch { return "/"; }
}
function token(ip,host,expiry,secret) {
  const input=JSON.stringify([VERSION,ip,host,expiry]);
  const digest=secret ? createHmac("sha256",secret).update(input).digest("hex") : createHash("sha256").update(input).digest("hex");
  return VERSION+"."+expiry+"."+digest;
}
function valid(value,ip,host,secret,now) {
  if(!/^v1\.\d{10,12}\.[0-9a-f]{64}$/.test(value)) return false;
  const expiry=Number(value.split(".")[1]);
  if(expiry<=now || expiry>now+AGE+60) return false;
  const expected=token(ip,host,expiry,secret);
  return timingSafeEqual(Buffer.from(value),Buffer.from(expected));
}
const getCookie = (request,name=COOKIE) => (request.headers.get("cookie")||"").split(";").map(x=>x.trim()).find(x=>x.startsWith(name+"="))?.slice(name.length+1)||"";
const challengeCookie = value => CHALLENGE+"="+value+"; Path=/; Max-Age=3600; Secure; HttpOnly; SameSite=Strict";
const validChallenge = (value,stored) => typeof value==="string" && /^[0-9a-f]{64}$/.test(value) && /^[0-9a-f]{64}$/.test(stored) && timingSafeEqual(Buffer.from(value),Buffer.from(stored));
const cookie = (v,age) => COOKIE+"="+v+"; Path=/; Max-Age="+age+"; Secure; HttpOnly; SameSite=Lax";
function redirect(location,setCookie) {
  return new Response(null,{status:303,headers:{...headers,Location:location,...(setCookie?{"Set-Cookie":setCookie}:{})}});
}
function gate(target,challenge) {
  const circles=Array.from({length:6},(_,i)=>'<circle cx="'+(100+32*Math.cos(i*Math.PI/3)).toFixed(3)+'" cy="'+(100+32*Math.sin(i*Math.PI/3)).toFixed(3)+'" r="32"/>').join("");
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>GENESIS · Gate of Intention</title>'+iconHead+'<style>'+
    ':root{color-scheme:dark;--gold:#eac27d;--muted:#bdd1ca}*{box-sizing:border-box}body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:24px;background:radial-gradient(ellipse at top,#29453f,#101b1d 60%);color:#f2f5ed;font:16px/1.6 system-ui,sans-serif}main{width:min(100%,570px);text-align:center;background:#182729;border:1px solid #47605b;border-radius:22px;padding:clamp(22px,5vw,48px);box-shadow:0 16px 70px #0005}svg{width:134px;height:134px;display:block;margin:auto}h1{font:clamp(30px,6vw,44px)/1.12 Georgia,serif;margin:12px 0;color:#f4e7c7}.eyebrow{letter-spacing:.2em;font-size:.75rem;font-weight:700;color:var(--gold)}p{margin:12px 0}.muted{color:var(--muted);font-size:.8rem}form{display:grid;gap:12px;margin:26px 0 18px}button{font:inherit;font-weight:700;border:1px solid #eac27d;border-radius:10px;min-height:52px;padding:14px 16px;cursor:pointer;background:var(--gold);color:#172221}button:last-child{background:transparent;color:#d9e4df;border-color:#607975}button:focus-visible{outline:3px solid #fff1bf;outline-offset:4px}'+
    '</style></head><body><main aria-labelledby="gateTitle"><svg viewBox="0 0 200 200" aria-hidden="true" fill="none" stroke="#eac27d" stroke-width="1.1">'+circles+'<circle cx="100" cy="100" r="32"/><circle cx="100" cy="100" r="76" stroke-dasharray="2 5"/><text x="100" y="112" text-anchor="middle" fill="#eac27d" stroke="none" font-size="36" font-family="Georgia">π</text></svg><p class="eyebrow">GENESIS / ARBOR LUCIS</p><h1 id="gateTitle">The Gate of Intention</h1><p>Knowledge is a gift to humanity. Enter with the intention to use it for good.</p><form method="post" action="'+ENDPOINT+'"><input id="returnTo" type="hidden" name="returnTo" value="'+escape(target)+'"><input type="hidden" name="pledge" value="'+escape(challenge)+'"><button type="submit" name="choice" value="accept">I Am of best intentions and will only use this for good ad infinitum</button><button type="submit" name="choice" value="decline">I’m up to no good</button></form><p class="muted">Your choice is remembered on this browser with a necessary cookie tied to your current network address. Changing networks, clearing cookies or using another browser may ask you again. No account is required.</p><p class="eyebrow" style="letter-spacing:.09em">IAM Lux ex unitate, harmonia ex diversitate!</p></main><script>if(location.hash){document.getElementById("returnTo").value+=location.hash}</script></body></html>';
}
export function makeGate({nextFn=next,ipFn=ipAddress,secret=process.env.GENESIS_GATE_SECRET||"",nowFn=()=>Math.floor(Date.now()/1000)}={}) {
  return async request=>{
    const icon=publicIcon(request);if(icon)return icon;
    const url=new URL(request.url), now=nowFn();
    const ip=ipFn(request)||"unavailable";
    const accepted=valid(getCookie(request),ip,url.host,secret,now);
    if(url.pathname===LEGACY_ENDPOINT && request.method!=="POST") return redirect(new URL("/",url.origin).href);
    if(request.method==="POST" && (url.pathname===ENDPOINT || url.pathname==="/index.html" || url.pathname===LEGACY_ENDPOINT)){
      const origin=request.headers.get("origin");
      const site=request.headers.get("sec-fetch-site");
      if(site==="cross-site" || (origin && origin!=="null" && origin!==url.origin))return new Response("Please reopen Genesis and submit the pledge from its own page.",{status:403,headers});
      let form;
      try{
        const type=request.headers.get("content-type")||"";
        form=type.includes("application/x-www-form-urlencoded") ? new URLSearchParams(await request.text()) : await request.formData();
      }catch{return new Response("Invalid submission. Please return to the homepage and try again.",{status:400,headers})}
      const proven=validChallenge(form.get("pledge"),getCookie(request,CHALLENGE));
      if(origin!==url.origin && site!=="same-origin" && !proven) return new Response('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><title>Refresh pledge</title><p>Please refresh your pledge before entering.</p><a href="/">Return to the Gate of Intention</a>',{status:403,headers:{...headers,"Content-Type":"text/html; charset=utf-8"}});
      const choice=form.get("choice");
      if(choice==="decline")return redirect(EXIT,cookie("",0));
      if(choice!=="accept")return new Response("Select one of the two options.",{status:400,headers});
      return redirect(new URL(safeTarget(form.get("returnTo"),url.origin),url.origin).href,cookie(token(ip,url.host,now+AGE,secret),AGE));
    }
    if(accepted)return nextFn({headers});
    if(request.method!=="GET"&&request.method!=="HEAD")return new Response("Intention required",{status:403,headers});
    const mode=request.headers.get("sec-fetch-mode");
    if(mode&&mode!=="navigate")return new Response("Intention required",{status:403,headers});
    const oldChallenge=getCookie(request,CHALLENGE);
    const challenge=/^[0-9a-f]{64}$/.test(oldChallenge)?oldChallenge:randomBytes(32).toString("hex");
    return new Response(request.method==="HEAD"?null:gate(safeTarget(url.pathname+url.search,url.origin),challenge),{status:200,headers:{...headers,"Set-Cookie":challengeCookie(challenge),"Content-Type":"text/html; charset=utf-8","Content-Security-Policy":"default-src 'none'; img-src 'self'; manifest-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"}});
  };
}
export default makeGate();
