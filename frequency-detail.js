(function(){
"use strict";
const $=id=>document.getElementById(id),fmt=n=>Number(n.toFixed(6)).toString(),data=window.GENESIS_DATA,notes=window.GENESIS_NOTES;
const el=(tag,t,c)=>{const e=document.createElement(tag);if(t!=null)e.textContent=String(t);if(c)e.className=c;return e};
let phaseCells=[];
const anchor=(label,href)=>{const a=el("a",label);a.href=href;return a};
function block(box,title,body){const art=el("article",null,"panel");art.append(el("h3",title),el("p",body));box.append(art);return art}
function render(x){const target=$("frequencyNotes");if(!target)return;target.replaceChildren();phaseCells=[];const f=x.tones, n=notes[x.id],custom=x.id==="custom-lens";
 const intro=n||{overview:"A custom isolated vesica-piscis periodic-loop reference generated from the geometry explorer.",derivation:"Use L=4r acos(d/2r), f₁=c/L at c=343 m/s, then synthesize orders 1:2:3.",interpretation:"Circular integration in an ideal scalar wave model.",explore:"Return to the geometry calculator, vary radius and separation, and compare native Vesica Heart.",limits:"The assigned geometry and sound speed define the calculation. This is not a measured material resonance.",related:["heart3"],domains:[3,10],sourceAvailability:"Included public research summary"};
 block(target,"What it is",intro.overview);block(target,"Mathematics & derivation",intro.derivation);
 const math=el("article",null,"panel");math.append(el("h3","Numerical anatomy"),el("p","Frequencies and phases retain full catalog precision. Ratios are calculated from those values. Period and nominal wavelength are calculations using a single steady sinusoid and an illustrative sound speed of 343 m/s."));
 const table=el("table"),thead=el("thead"),hr=el("tr");["Tone","Frequency (Hz)","Phase (rad)","Period (ms)","Wavelength (m)","Ratio to first"].forEach(t=>{const th=el("th",t);th.scope="col";hr.append(th)});thead.append(hr);table.append(thead);const tbody=el("tbody");f.forEach((v,i)=>{const row=el("tr");[i+1,String(v),String(x.phases[i]),fmt(1000/v),fmt(343/v),String(v/f[0])].forEach((t,column)=>{const cell=el("td",t);row.append(cell);if(column===2)phaseCells.push(cell)});tbody.append(row)});table.append(tbody);const scroll=el("div",null,"frequency-table-scroll");scroll.tabIndex=0;scroll.setAttribute("role","region");scroll.setAttribute("aria-label","Numerical anatomy; scroll horizontally for all columns");scroll.append(table);math.append(scroll);if(f.length===3){math.append(el("p","Additive closure residual f₁+f₂−f₃: "+(f[0]+f[1]-f[2]).toExponential(3)+" Hz. Parent separation: "+fmt(Math.abs(f[1]-f[0]))+" Hz. The difference can describe an interference envelope, but does not by itself imply a spectral line at that frequency."))}target.append(math);
 const symbolism=block(target,"Symbolism & interpretation",intro.interpretation);
 const symbolId=custom?"heart3":x.id;
 if(x.group==="Hebrew geometry"||/^arch[0-4]$/.test(symbolId)||symbolId==="heart3"){
  symbolism.append(anchor("Open this symbol in the catalog","/symbols.html?symbol="+encodeURIComponent(symbolId)+"#symbolDetail"));
 }
 const explore=block(target,"How to explore",intro.explore);
 if (!custom) explore.append(anchor("Compare this reference","/frequencies.html?a="+encodeURIComponent(x.id)+"#comparison"));
 const evidence=block(target,"Evidence, assumptions & limitations",x.evidence+". "+intro.limits);evidence.append(el("small","Provenance: "+x.source+" · "+intro.sourceAvailability));
 const record=data.records.find(r=>r.path===x.source);if(record)evidence.append(el("p"),anchor(record.local?"Read included research summary":"Open indexed source record","/research.html?record="+encodeURIComponent(record.path)+"#reader"));else evidence.append(el("p","The source is not in the public archive index; the description above is a companion to the reviewed project record, not a full source release."));
 const related=el("article",null,"panel");related.append(el("h3","Follow the connected branches"));const links=el("div",null,"actions");for(const id of intro.related){const y=data.entries.find(v=>v.id===id);if(y)links.append(anchor(y.name,"/frequency.html?track="+encodeURIComponent(id)))}for(const i of intro.domains)links.append(anchor(["Kether","Chokmah","Binah","Chesed","Geburah","Tiphareth","Netzach","Hod","Yesod","Malkuth"][i-1],"/tree.html#arbor-"+i));const focus=custom?"frequency:heart3":"frequency:"+x.id;links.append(anchor("Explore this node in the knowledge map","/map.html?focus="+encodeURIComponent(focus)));if(!custom)for(const type of ["Thought","Challenge","Addition"])links.append(anchor(type==="Thought"?"Discuss this frequency":type==="Challenge"?"Challenge a finding":"Add a finding","/community.html?"+new URLSearchParams({ref:focus,type,view:"compose"})+"#commonsCompose"));related.append(links);target.append(related);if($("trackMap"))$("trackMap").href="/map.html?focus="+encodeURIComponent(focus);
}
document.addEventListener("genesis:track",e=>render(e.detail));
document.addEventListener("genesis:phase",e=>phaseCells.forEach((cell,i)=>{cell.textContent=String(e.detail.phases[i])}));
})();
