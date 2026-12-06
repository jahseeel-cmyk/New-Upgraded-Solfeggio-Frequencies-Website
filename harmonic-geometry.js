/* Exact time-domain analytic signal; equal weights, matching the WAV before its fade. */
(function(root){
"use strict";
const TAU=2*Math.PI;
function point(tones,phases,t){
 let x=0,y=0;for(let j=0;j<tones.length;j++){const p=TAU*tones[j]*t+phases[j];x+=Math.cos(p);y+=Math.sin(p);}
 return [x/tones.length,y/tones.length];
}
function trace(tones,phases,start,span){
 if(!tones.length||tones.length!==phases.length||!tones.every(f=>Number.isFinite(f)&&f>0)||!phases.every(Number.isFinite)||!Number.isFinite(start)||!Number.isFinite(span)||span<=0||span>.05)throw Error("Invalid geometry parameters");
 const n=Math.max(256,Math.ceil(Math.max(...tones)*span*16)),xy=new Float64Array((n+1)*2);
 for(let i=0;i<=n;i++){const [x,y]=point(tones,phases,start+span*i/n);xy[2*i]=x;xy[2*i+1]=y;}
 return {xy,n,start,span};
}
function slowRate(tones){return Math.min(.01,4/Math.max(...tones))}
root.GENESIS_GEOMETRY={point,trace,slowRate};
})(globalThis);
