/* Deterministic local PCM synthesis. No AudioContext or network dependency. */
(function(root){
"use strict";
function makeWav(tones,phases,{seconds=20,sampleRate=48000,amplitude=.28}={}){
 if(!Array.isArray(tones)||!tones.length||!Array.isArray(phases)||phases.length!==tones.length||!tones.every(f=>Number.isFinite(f)&&f>0&&f<sampleRate/2)||!phases.every(Number.isFinite)||!Number.isInteger(sampleRate)||sampleRate<8000||sampleRate>96000||!Number.isFinite(seconds)||seconds<=0||seconds>60||!Number.isFinite(amplitude)||amplitude<0||amplitude>1)throw Error("Invalid tone parameters");
 const n=Math.round(sampleRate*seconds),buffer=new ArrayBuffer(44+2*n),v=new DataView(buffer);
 const str=(p,s)=>{for(let i=0;i<s.length;i++)v.setUint8(p+i,s.charCodeAt(i));};
 str(0,"RIFF");v.setUint32(4,36+2*n,true);str(8,"WAVE");str(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sampleRate,true);v.setUint32(28,2*sampleRate,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,"data");v.setUint32(40,2*n,true);
 const steps=tones.map(f=>2*Math.PI*f/sampleRate),fade=Math.max(1,Math.min(sampleRate*.35,n/2)),scale=32767*amplitude/tones.length;
 for(let i=0;i<n;i++){let sum=0;for(let j=0;j<steps.length;j++)sum+=Math.sin(steps[j]*i+phases[j]);const envelope=Math.min(1,i/fade,(n-1-i)/fade);v.setInt16(44+2*i,Math.round(scale*sum*envelope),true);}
 return buffer;
}
root.GENESIS_AUDIO={makeWav};
})(globalThis);
