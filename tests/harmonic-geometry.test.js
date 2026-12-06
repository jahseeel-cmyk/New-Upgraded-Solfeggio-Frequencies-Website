import test from "node:test";import assert from "node:assert/strict";import fs from "node:fs";import "../harmonic-geometry.js";import "../tone-audio.js";
const {point,trace,slowRate}=globalThis.GENESIS_GEOMETRY;
const {entries}=JSON.parse(fs.readFileSync(new URL("../catalog.json",import.meta.url),"utf8"));
test("all 93 tracks: analytic trace matches direct exact-time calculation",()=>{for(const e of entries){const tr=trace(e.tones,e.phases,.123456,.024);assert.ok(tr.n>=16*Math.max(...e.tones)*.024-1e-10,e.id);for(const i of [0,Math.floor(tr.n/2),tr.n]){const t=tr.start+tr.span*i/tr.n;const real=e.tones.reduce((s,f,j)=>s+Math.cos(2*Math.PI*f*t+e.phases[j]),0)/e.tones.length;const imag=e.tones.reduce((s,f,j)=>s+Math.sin(2*Math.PI*f*t+e.phases[j]),0)/e.tones.length;assert.ok(Math.abs(real-tr.xy[2*i])<1e-12,e.id);assert.ok(Math.abs(imag-tr.xy[2*i+1])<1e-12,e.id);assert.ok(Math.hypot(real,imag)<=1+1e-12,e.id);}assert.ok(slowRate(e.tones)*Math.max(...e.tones)<=4+1e-12);}});
test("same ratio transpositions differ over fixed seconds but coincide at scaled times",()=>{const a=entries.find(e=>e.id==="g174"),b=entries.find(e=>e.id==="g528");const t=.0037;const p=point(a.tones,a.phases,t),q=point(b.tones,b.phases,t);assert.ok(Math.hypot(p[0]-q[0],p[1]-q[1])>.01);const r=point(b.tones,b.phases,t*a.tones[0]/b.tones[0]);assert.ok(Math.hypot(p[0]-r[0],p[1]-r[1])<1e-12);});
test("phase changes affect geometry and waveform agrees with PCM",()=>{const e=entries.find(e=>e.id==="g528"),p=[...e.phases];p[2]+=Math.PI/2;assert.ok(Math.abs(point(e.tones,p,0)[1]-point(e.tones,e.phases,0)[1])>.3);const n=24000;const v=new DataView(GENESIS_AUDIO.makeWav(e.tones,p,{seconds:1}));const expected=Math.round(32767*.28*point(e.tones,p,n/48000)[1]);assert.ok(Math.abs(v.getInt16(44+2*n,true)-expected)<=1);});

test("every fixed observation window preserves exact phases and resolves the fastest tone",()=>{
 for(const e of entries)for(const span of [.004,.012,.024,.048]){
  const phases=e.phases.map((p,i)=>p+(i===2?.73:0));
  const tr=trace(e.tones,phases,19.951,span);
  assert.ok(tr.span/tr.n<=1/(16*Math.max(...e.tones)),e.id);
  for(const i of [0,1,Math.floor(tr.n*.37),tr.n]){
   const expected=point(e.tones,phases,tr.start+tr.span*i/tr.n);
   assert.ok(Math.abs(tr.xy[2*i]-expected[0])<1e-12,e.id);
   assert.ok(Math.abs(tr.xy[2*i+1]-expected[1])<1e-12,e.id);
  }
 }
});

test("phasor endpoint is the sum of individual equal-weight vectors with no added offsets",()=>{
 for(const e of entries){
  const t=.00713,n=e.tones.length,p=point(e.tones,e.phases,t);
  const sum=e.tones.reduce((s,f,i)=>{
   const angle=2*Math.PI*f*t+e.phases[i];
   return [s[0]+Math.cos(angle)/n,s[1]+Math.sin(angle)/n];
  },[0,0]);
  assert.ok(Math.hypot(p[0]-sum[0],p[1]-sum[1])<1e-12,e.id);
 }
});
