(function site(){
 const data=window.GENESIS_DATA, $=id=>document.getElementById(id);
 const fmt=x=>x.toFixed(6).replace(/\.?0+$/,"");
 const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
 const source=x=>{const local=data.records.find(r=>r.path===x)?.local;return local?"/"+local:"https://github.com/jahseeel-cmyk/Project-pi/blob/main/"+x;};
 let selected=data.entries[0], audioUrl, animation=0, pendingPhase=0, readSequence=0; const detail=document.body.dataset.page==='frequency';
 let catalogPhases = [...selected.phases];
 let preview=false, previewStart=0, previewTime=0, lastFrame=-Infinity, modelTime=0;
 const previewRate=()=>GENESIS_GEOMETRY.slowRate(selected.tones)*Number($("geometrySpeed")?.value||1);
 function el(tag,txt,cls){let e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e}
 function stop(){preview=false;cancelAnimationFrame(animation);const b=$("geometryPreview");if(b)b.textContent="Start slow-motion preview";const a=$("nativeAudio");if(a){a.pause();try{a.currentTime=0}catch{}}modelTime=0;renderGeometry(0,"Stopped / initial phase");if($("playing"))$("playing").textContent="Ready";}
 function prepare(){const a=$("nativeAudio"),link=$("wav");if(!a||!link)return;stop();if(audioUrl){URL.revokeObjectURL(audioUrl);audioUrl=null;}try{const b=GENESIS_AUDIO.makeWav(selected.tones,selected.phases);audioUrl=URL.createObjectURL(new Blob([b],{type:"audio/wav"}));a.src=audioUrl;link.href=audioUrl;link.download="GENESIS_"+selected.id+".wav";link.removeAttribute("aria-disabled");$("playing").textContent="Ready · 20-second synthesized WAV";}catch(e){link.removeAttribute("href");link.setAttribute("aria-disabled","true");$("playing").textContent="Could not generate audio: "+e.message;}}
 function play(){const a=$("nativeAudio");if(!a)return;if(pendingPhase){clearTimeout(pendingPhase);pendingPhase=0;prepare()}if(!audioUrl)prepare();if(!audioUrl)return;try{const p=a.play();if(p&&typeof p.catch==="function")p.catch(e=>{$("playing").textContent="Playback did not start. Tap the native audio play triangle, check your device volume, or open the WAV download. "+e.message;});}catch(e){$("playing").textContent="Playback unavailable: "+e.message;}}
 function renderGeometry(t=0,mode="Initial phase"){
 const c=$("orbit");if(!c)return;const g=c.getContext("2d");if(!g)return;
 const span=Number($("geometryWindow")?.value||24)/1000,trace=GENESIS_GEOMETRY.trace(selected.tones,selected.phases,t,span),{xy,n}=trace;
 const w=c.width,h=c.height,cx=w/2,cy=h/2,s=Math.min(w,h)*.43;
 g.clearRect(0,0,w,h);g.fillStyle="#101b1d";g.fillRect(0,0,w,h);
 g.strokeStyle="#314948";g.lineWidth=1;for(const r of [.25,.5,.75,1]){g.beginPath();g.arc(cx,cy,s*r,0,2*Math.PI);g.stroke();}
 g.beginPath();g.moveTo(cx-s,cy);g.lineTo(cx+s,cy);g.moveTo(cx,cy-s);g.lineTo(cx,cy+s);g.stroke();
 g.strokeStyle="#87d7c5";g.lineWidth=1.5;g.beginPath();for(let i=0;i<=n;i++)g[i?"lineTo":"moveTo"](cx+s*xy[2*i],cy-s*xy[2*i+1]);g.stroke();
 // Epicycle vector chain at the actual first sample, not independently rotating decorations.
 let xx=cx,yy=cy;const colors=["#eac27d","#87d7c5","#c1a7ed","#ef9e88"];
 for(let j=0;j<selected.tones.length;j++){const p=2*Math.PI*selected.tones[j]*t+selected.phases[j],nx=xx+s*Math.cos(p)/selected.tones.length,ny=yy-s*Math.sin(p)/selected.tones.length;g.strokeStyle=colors[j%colors.length];g.lineWidth=1.8;g.beginPath();g.moveTo(xx,yy);g.lineTo(nx,ny);g.stroke();xx=nx;yy=ny;}
 g.strokeStyle="#eac27d";g.setLineDash([5,4]);g.beginPath();g.moveTo(cx,cy);g.lineTo(xx,yy);g.stroke();g.setLineDash([]);g.fillStyle="#eac27d";g.beginPath();g.arc(xx,yy,4,0,2*Math.PI);g.fill();
 const stat=$("geometryStats");if(stat)stat.textContent=mode+" · t = "+t.toFixed(5)+" s · "+(span*1000).toFixed(0)+" ms window · "+n+" intervals";
 const cycles=$("geometryCycles");if(cycles)cycles.textContent="Cycles in this window: "+selected.tones.map(f=>(f*span).toFixed(3)).join(" · ")+" · Equal amplitude per tone";
 const wave=$("wave");if(wave){wave.setAttribute("aria-label","Calculated waveform, "+(span*1000)+" milliseconds at model time "+t.toFixed(5)+" seconds");const wg=wave.getContext("2d");if(wg){const ww=wave.width,wh=wave.height;wg.clearRect(0,0,ww,wh);wg.strokeStyle="#2d4142";wg.beginPath();wg.moveTo(0,wh/2);wg.lineTo(ww,wh/2);wg.stroke();wg.strokeStyle="#eac27d";wg.lineWidth=1.5;wg.beginPath();for(let i=0;i<=n;i++)wg[i?"lineTo":"moveTo"](ww*i/n,wh/2-xy[2*i+1]*wh*.42);wg.stroke();}}
 }
 function previewLabel(){return "Slow-motion model · "+(1/previewRate()).toFixed(1)+"× slower";}
 function setPreview(on){
  preview=on;cancelAnimationFrame(animation);const b=$("geometryPreview");if(b)b.textContent=on?"Pause slow-motion preview":"Start slow-motion preview";
  if(on){previewStart=performance.now();previewTime=modelTime;lastFrame=-Infinity;animate(previewStart);}
  else renderGeometry(modelTime,"Paused model");
 }
 function animate(now){const a=$("nativeAudio");if(!$("orbit"))return;if(!preview&&(!a||a.paused||a.ended))return;
 if(now-lastFrame>=1000/30||lastFrame===-Infinity){lastFrame=now;if(preview){modelTime=previewTime+(now-previewStart)/1000*previewRate();renderGeometry(modelTime,previewLabel());}else{modelTime=a.currentTime;renderGeometry(modelTime,"Audio time");}}
 animation=requestAnimationFrame(animate);
 }
 function drawOrbit(){cancelAnimationFrame(animation);preview=false;const b=$("geometryPreview");if(b)b.textContent="Start slow-motion preview";modelTime=0;renderGeometry(0);}
 function draw(){const c=$("wave"),w=c.width,h=c.height,g=c.getContext("2d");g.clearRect(0,0,w,h);g.strokeStyle="#2d4142";for(let i=1;i<4;i++){g.beginPath();g.moveTo(0,h*i/4);g.lineTo(w,h*i/4);g.stroke()}g.strokeStyle="#eac27d";g.lineWidth=2;g.beginPath();for(let i=0;i<w;i++){let t=i/w*.024,y=selected.tones.reduce((a,f,j)=>a+Math.sin(2*Math.PI*f*t+selected.phases[j]),0)/selected.tones.length;g[i?"lineTo":"moveTo"](i,h/2-y*h*.42)}g.stroke()}
 function phaseDegrees(phases) {
  return wrap(phases[2] - phases[0] - phases[1]) * 180 / Math.PI;
 }
 function renderClosure(degrees) {
  const [f1, f2, f3] = selected.tones;
  $("closure").textContent = selected.tones.length === 3
    ? "Additive residual f₁+f₂−f₃: " + (f1 + f2 - f3).toExponential(2) + " Hz · phase closure " + degrees + "°"
    : "Single- or multi-tone reference; no single triadic closure metric.";
 }
 function syncPhaseControls() {
  const triad = selected.tones.length === 3;
  const phase = $("phase"), reset = $("phaseReset");
  const degrees = triad ? phaseDegrees(selected.phases) : 0;
  phase.disabled = !triad;
  phase.value = String(Math.round(degrees));
  if (reset) reset.hidden = !triad;
  renderClosure(degrees.toFixed(1));
 }
 function choose(x) {
  clearTimeout(pendingPhase);
  pendingPhase = 0;
  stop();
  catalogPhases = [...x.phases];
  selected = {...x, phases: [...catalogPhases]};
  syncPhaseControls();
  $("track").textContent = x.name;
  $("tones").textContent = x.tones.map(String).join(" · ") + " Hz";
  $("formula").textContent = x.formula;
  $("theme").textContent = x.theme;
  $("evidence").textContent = x.evidence;
  const link = $("track-source");
  const record = data.records.find(r => r.path === x.source);
  if (record) {
   link.href = "/research.html?record=" + encodeURIComponent(record.path) + "#reader";
   link.textContent = record.local ? "Read research source" : "Indexed research source";
  } else {
   link.href = detail ? "#frequencyExplanation" : "/frequency.html?track=" + encodeURIComponent(x.id) + "#frequencyExplanation";
   link.textContent = "Provenance & explanation";
  }
  draw();
  drawOrbit();
  prepare();
  if (detail) {
   const map = $("pageMapContext");
   if (map) map.href = "/map.html?focus=" + encodeURIComponent(x.id === "custom-lens" ? "frequency:heart3" : "frequency:" + x.id);
   document.title = x.name + " | GENESIS / π";
   $("detailTitle").textContent = x.name;
   $("detailGroup").textContent = x.group + " · Frequency reference";
  }
  document.dispatchEvent(new CustomEvent("genesis:track", {detail: selected}));
 }
 function redrawPhase() {
  draw();
  drawOrbit();
  document.dispatchEvent(new CustomEvent("genesis:phase", {detail: selected}));
 }
 function updatePhase() {
  if (selected.tones.length !== 3) return;
  stop();
  const degrees = Number($("phase").value);
  selected.phases[2] = selected.phases[0] + selected.phases[1] + degrees * Math.PI / 180;
  renderClosure(degrees);
  redrawPhase();
  $("playing").textContent = "Updating phase and WAV…";
  clearTimeout(pendingPhase);
  pendingPhase = setTimeout(() => {
   pendingPhase = 0;
   prepare();
  }, 140);
 }
 function restoreCatalogPhase() {
  clearTimeout(pendingPhase);
  pendingPhase = 0;
  selected.phases = [...catalogPhases];
  syncPhaseControls();
  redrawPhase();
  prepare();
 }
 function flower(){let n=+$("rings").value,r=+$("radius").value,d=+$("separation").value,ratio=d/100,L=4*r*Math.acos(ratio/2),f=343/L;$("geomStats").textContent=(1+3*n*(n+1))+" circles · "+(45*n*n+27*n-2)+" selected triadic dimensions";$("lensStats").textContent="r = "+r.toFixed(2)+" m · d/r = "+ratio.toFixed(2)+" · isolated perimeter "+L.toFixed(6)+" m · f₁ "+fmt(f)+" Hz";$("lensTriad").textContent=[f,2*f,3*f].map(fmt).join(" · ")+" Hz";let svg=$("flower");svg.replaceChildren();let ns="http://www.w3.org/2000/svg",s=145/(n+1);for(let q=-n;q<=n;q++)for(let z=-n;z<=n;z++)if(Math.max(Math.abs(q),Math.abs(z),Math.abs(q+z))<=n){let c=document.createElementNS(ns,"circle");c.setAttribute("cx",180+s*(q+z/2));c.setAttribute("cy",180+s*z*Math.sqrt(3)/2);c.setAttribute("r",s);c.setAttribute("fill","none");c.setAttribute("stroke",q===0&&z===0?"#eac27d":"#5db6a6");c.setAttribute("stroke-opacity",q===0&&z===0?"1":".55");svg.append(c)}let lens=$("lens");lens.replaceChildren();for(let sign of [-1,1]){let c=document.createElementNS(ns,"circle");c.setAttribute("cx",180+sign*ratio*60);c.setAttribute("cy",100);c.setAttribute("r",120);c.setAttribute("fill",sign===1?"#eac27d":"#5db6a6");c.setAttribute("fill-opacity",".12");c.setAttribute("stroke",sign===1?"#eac27d":"#5db6a6");lens.append(c)}}
 async function readRecord(x){const requestId=++readSequence;const box=$("reader");box.hidden=false;$("readerTitle").textContent=x.title;$("readerBody").textContent="Loading research copy…";try{const response=await fetch("/"+x.local);if(!response.ok)throw Error("HTTP "+response.status);let body=await response.text();if(requestId!==readSequence)return;const marker=x.local.match(/#gate-(\d+)$/);if(marker){const begin=body.indexOf('<a id="gate-'+marker[1]+'"></a>');if(begin>=0){let end=body.indexOf('<a id="gate-',begin+1);if(end<0)end=body.indexOf("## Domains",begin+1);body=body.slice(begin,end<0?undefined:end).replace(/^<a[^>]*><\/a>\s*/,"")}}$("readerBody").textContent=body}catch(e){if(requestId!==readSequence)return;$("readerBody").textContent="Research copy could not be read from this environment. Open the source file using the link below."}$("readerLink").href="/"+x.local;const map=$("recordMap");if(map)map.href="/map.html?focus="+encodeURIComponent("record:"+x.path);box.scrollIntoView({block:"start"})}
 function archive(){let q=$("archiveSearch").value.toLowerCase();let a=data.records.filter(x=>(x.title+" "+x.path).toLowerCase().includes(q));$("archiveCount").textContent=a.length+" indexed research records · "+data.records.filter(r=>r.local).length+" included research copies; other sources require repository access";$("records").replaceChildren();a.forEach(x=>{let row=el("li"),link=el("a",x.title);link.href=source(x.path);link.target="_blank";link.rel="noopener";row.append(link);const m=el("a"," · Map");m.href="/map.html?focus="+encodeURIComponent("record:"+x.path);row.append(m);if(x.local){row.append(el("small"," · included"));let b=el("button","Read");b.className="secondary reader-button";b.onclick=()=>readRecord(x);row.append(b)}$("records").append(row)})}

 const params=new URLSearchParams(location.search);
 if($("chapters"))data.chapters.forEach(([name,body,action])=>{const d=el("details"),s=el("summary",name),i=$("chapters").children.length+1,m=el("a","Explore connected topics");d.id="chapter-"+i;m.href="/map.html?focus="+encodeURIComponent("chapter:"+i);d.append(s,el("p",body),el("p",action,"accent"),m);$("chapters").append(d);if(Number(params.get("chapter"))===i){d.open=true;d.scrollIntoView({block:"start"})}});
 if($("archiveSearch")){$("archiveSearch").oninput=archive;archive();const open=path=>{const item=data.records.find(x=>x.path===path);if(item&&item.local)readRecord(item);else if(item){++readSequence;$("archiveSearch").value=item.title;archive();const box=$("reader");box.hidden=false;$("readerTitle").textContent=item.title;$("readerBody").textContent="Indexed original provenance. A public research copy is not currently included; the original repository may require access.";$("readerLink").href=source(item.path);const map=$("recordMap");if(map)map.href="/map.html?focus="+encodeURIComponent("record:"+item.path);box.scrollIntoView({block:"start"})}};document.addEventListener("genesis:read",e=>open(e.detail));if(params.has("record"))open(params.get("record"));}
 if($("rings")){for(const x of ["rings","radius","separation"])$(x).oninput=flower;flower();$("lensPlay").onclick=()=>{const r=+$("radius").value,d=+$("separation").value/100;location.assign("/frequency.html?"+new URLSearchParams({lensRadius:String(r),lensRatio:String(d)})+"#listen")};}
 if($("nativeAudio")){
 const a=$("nativeAudio");
 $("phase").oninput=updatePhase;$("play").onclick=play;$("stop").onclick=stop;
 if ($("phaseReset")) $("phaseReset").onclick = restoreCatalogPhase;
 $("wav").onclick=e=>{if(pendingPhase){clearTimeout(pendingPhase);pendingPhase=0;prepare()}if(!audioUrl){e.preventDefault();$("playing").textContent="Download unavailable; reload and try again."}};
 a.addEventListener("play",()=>{if(pendingPhase){clearTimeout(pendingPhase);pendingPhase=0;prepare();play();return;}preview=false;const b=$("geometryPreview");if(b)b.textContent="Start slow-motion preview";$("playing").textContent="Playing "+selected.name;cancelAnimationFrame(animation);lastFrame=-Infinity;animation=requestAnimationFrame(animate)});
 a.addEventListener("pause",()=>{if(!preview){cancelAnimationFrame(animation);modelTime=a.currentTime||0;renderGeometry(modelTime,"Paused audio time");}$("playing").textContent=a.ended?"Finished":"Paused · tap Play to resume"});
 a.addEventListener("ended",()=>{$("playing").textContent="Finished · replay or download the WAV";if(!preview){cancelAnimationFrame(animation);modelTime=a.currentTime||0;renderGeometry(modelTime,"End of audio");}});
 a.addEventListener("error",()=>{$("playing").textContent="Native audio could not load. Reopen the track or try its WAV download."});
 if($("geometryPreview"))$("geometryPreview").onclick=()=>{if(!preview)a.pause();setPreview(!preview);};
 if($("geometryWindow"))$("geometryWindow").onchange=()=>renderGeometry(modelTime,preview?previewLabel():a.paused?"Paused model":"Audio time");
 if($("geometrySpeed"))$("geometrySpeed").onchange=()=>{previewTime=modelTime;previewStart=performance.now();lastFrame=-Infinity;renderGeometry(modelTime,preview?previewLabel():"Paused model");};
 a.addEventListener("seeked",()=>{if(!preview){modelTime=a.currentTime||0;renderGeometry(modelTime,a.paused?"Paused audio time":"Audio time");}});
 window.addEventListener("pagehide",()=>{preview=false;cancelAnimationFrame(animation);stop()});
 document.addEventListener("genesis:select",e=>{const item=data.entries.find(x=>x.id===e.detail);if(item)location.assign("/frequency.html?track="+encodeURIComponent(item.id))});
 const track=data.entries.find(x=>x.id===params.get("track"));const r=Number(params.get("lensRadius")),d=Number(params.get("lensRatio"));let initial=track||data.entries[0];
 if(params.has("lensRadius")&&params.has("lensRatio")&&r>=.1&&r<=1&&d>=.25&&d<=1.8){const f=343/(4*r*Math.acos(d/2));initial={id:"custom-lens",name:"Custom lens",tones:[f,2*f,3*f],phases:[0,0,0],formula:"f = c/[4r acos(d/2r)]",theme:"Geometric exploration",evidence:"Calculated isolated loop; synthesized",source:"research/vesica_heart_v51/README.md"};}
 choose(initial);if(detail&&params.has("track")&&!track)$("playing").textContent="That track was not found. Showing Original Genesis; return to the library to select another.";
 if(location.hash==="#library"&&$("library"))$("library").scrollIntoView({block:"start"});
 }

})();