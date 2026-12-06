import test from "node:test";import assert from "node:assert/strict";import fs from "node:fs";import "../tone-audio.js";const {makeWav}=globalThis.GENESIS_AUDIO;const {entries}=JSON.parse(fs.readFileSync(new URL("../catalog.json",import.meta.url),"utf8"));test("all catalog entries produce valid non-silent PCM WAV",()=>{for(const e of entries){const v=new DataView(makeWav(e.tones,e.phases,{seconds:.05}));assert.equal(v.getUint32(0,false),0x52494646,e.id);assert.equal(v.getUint32(8,false),0x57415645,e.id);assert.equal(v.getUint32(24,true),48000,e.id);assert.equal(v.getUint32(40,true),v.byteLength-44,e.id);assert.equal(v.getInt16(44,true),0,e.id);assert.equal(v.getInt16(v.byteLength-2,true),0,e.id);let peak=0;for(let i=44;i<v.byteLength;i+=2)peak=Math.max(peak,Math.abs(v.getInt16(i,true)));assert.ok(peak>0&&peak<=Math.ceil(32767*.28),e.id);}});test("20 second WAV and phase changes",()=>{const a=new Uint8Array(makeWav([174,186.676510,360.676510],[0,0,0]));assert.equal(a.length,1920044);const b=new Uint8Array(makeWav([174,186.676510,360.676510],[0,0,Math.PI/2]));assert.notDeepEqual(a.slice(44,4000),b.slice(44,4000));});test("rejects invalid frequencies",()=>{assert.throws(()=>makeWav([30000],[0]));assert.throws(()=>makeWav([174],[]));});
await import("../harmonic-geometry.js");
test("all catalog WAV samples match the imaginary signal, amplitude and fade envelope",()=>{
 const sampleRate=48000,seconds=.05,n=Math.round(sampleRate*seconds),fade=Math.min(sampleRate*.35,n/2);
 for(const e of entries){
  const phases=e.phases.map((p,i)=>p+(i===2?Math.PI/3:0));
  const pcm=new DataView(makeWav(e.tones,phases,{seconds,sampleRate}));
  for(const i of [0,1,239,601,1200,1927,n-2,n-1]){
   const envelope=Math.min(1,i/fade,(n-1-i)/fade);
   const expected=Math.round(32767*.28*GENESIS_GEOMETRY.point(e.tones,phases,i/sampleRate)[1]*envelope);
   assert.ok(Math.abs(pcm.getInt16(44+2*i,true)-expected)<=1,e.id+" sample "+i);
  }
 }
});
