/* Typed, undirected educational knowledge network. Edges label documented or editorial relationships, never causal claims. */
(function(){
"use strict";
const data=window.GENESIS_DATA,tree=window.GENESIS_TREE,notes=window.GENESIS_NOTES;
if(!data||!tree||!notes)return;
const nodes=new Map(),adj=new Map(),edges=[];
const add=(id,label,type,url,description)=>{if(nodes.has(id))throw Error("Duplicate graph ID: "+id);nodes.set(id,{id,label,type,url,description});adj.set(id,[]);};
const link=(a,b,reason)=>{if(a===b||!nodes.has(a)||!nodes.has(b))return;const key=[a,b].sort().join("\u0000")+"\u0000"+reason;if(seen.has(key))return;seen.add(key);edges.push({a,b,reason});adj.get(a).push({id:b,reason});adj.get(b).push({id:a,reason});},seen=new Set();
const pageDefs=[["home","Genesis","/","Project directory"],["catalogs","Catalogs","/catalogs.html","Browse frequencies, symbols and research branches"],["symbols","Symbol catalog","/symbols.html","Hebrew forms, seal models and symbolic geometry"],["branches","Research branch catalog","/branches.html","Browse the themes that connect studies, tools and evidence"],["tree","Tree of Light","/tree.html","Ten connected research domains"],["frequencies","Frequency library","/frequencies.html#library","All frequency references"],["geometry","Geometry","/geometry.html","Flower and lens geometry"],["labs","Laboratories","/labs.html","Interactive mathematical models"],["learn","Learn","/learn.html","Guided chapters"],["research","Research archive","/research.html","Indexed records; some original sources require access"],["community","Community","/community.html","Independent contributions and discussions"],["about","About & Trust","/about.html","Mission, privacy and standards"],["support","Support Genesis","/support.html","Optional contributions"]];
for(const [id,label,url,description] of pageDefs)add("page:"+id,label,"Page",url,description);
for(const [id] of pageDefs.slice(1))link("page:home","page:"+id,"Site area");
const types=[...new Set(data.entries.map(x=>x.group))];
for(const g of types){add("family:"+g,g,"Family","/frequencies.html?group="+encodeURIComponent(g)+"#library","Catalog family; groups describe construction or editorial use.");link("page:frequencies","family:"+g,"Catalog family")}
for(const x of data.entries){add("frequency:"+x.id,x.name,"Frequency","/frequency.html?track="+encodeURIComponent(x.id),notes[x.id]?.overview||x.formula);nodes.get("frequency:"+x.id).search=[x.formula,x.tones.join(" "),x.theme,notes[x.id]?.derivation||""].join(" ");link("family:"+x.group,"frequency:"+x.id,"Family member")}
for(const r of data.records){add("record:"+r.path,r.title,"Research","/research.html?record="+encodeURIComponent(r.path)+"#reader",r.local?"Included public research summary":"Indexed original provenance; repository access may be required.");link("page:research","record:"+r.path,"Archive record")}
tree.nodes.forEach((x,i)=>{const id="domain-"+(i+1);add(id,x[0]+" · "+x[1],"Domain","/tree.html#arbor-"+(i+1),x[4]+" "+x[5]);link("page:tree",id,"Tree domain")});
tree.edges.forEach((e,i)=>{const id="path-"+(i+1);add(id,"Path "+(i+1)+" · "+tree.nodes[e.a-1][0]+" ↔ "+tree.nodes[e.b-1][0],"Path","/tree.html#arbor-"+id,e.label+" — modern project mapping.");link(id,"domain-"+e.a,"Path endpoint");link(id,"domain-"+e.b,"Path endpoint")});
for(const g of tree.gates){add("gate-"+g[0],g[1],"Gate","/tree.html#arbor-gate-"+g[0],g[2]+" · "+g[3]+". "+g[4]);nodes.get("gate-"+g[0]).search=g[5];link("page:tree","gate-"+g[0],"Research gate");link("gate-"+g[0],"record:"+g[6],"Documented source");if(g[0]>1)link("gate-"+g[0],"gate-"+(g[0]-1),"Research progression");}
const labs=[["pairs","231 path pairs","Commuting and noncommuting path operators"],["morph","Harmonic Alchemy","Closure-plane scaling and interpolation"],["phase","Living Geometry","Relative phase and Cayley projection"],["spatial","Flos Lucis","Simulated six-source squared-pressure field"],["echo","Speculum","Ideal echo ambiguity"],["oculus","Oculus","Mirror ambiguity and receiver geometry"]];
for(const [id,label,desc] of labs){add("lab:"+id,label,"Laboratory","/labs.html#arbor-"+id,desc);link("page:labs","lab:"+id,"Interactive instrument")}
add("lab:difference-explorer","111 Hz difference explorer","Laboratory","/labs.html#difference-explorer","Compare anchor gaps and proportional triads");
link("page:labs","lab:difference-explorer","Interactive instrument");
for(const g of tree.gates)if(g[7])link("gate-"+g[0],"lab:"+g[7],"Model demonstration");
data.chapters.forEach((x,i)=>{add("chapter:"+(i+1),x[0],"Lesson","/learn.html?chapter="+(i+1),x[1]);link("page:learn","chapter:"+(i+1),"Learning chapter")});
tree.nodes.forEach((x,i)=>{for(const g of x[9])link("domain-"+(i+1),"gate-"+g,"Domain research");for(const id of x[8])link("domain-"+(i+1),"frequency:"+id,"Original Tree frequency reference")});
for(const x of data.entries){const id="frequency:"+x.id,n=notes[x.id];if(!n)continue;for(const i of n.domains)link(id,"domain-"+i,"Editorial topic alignment");for(const r of n.related)link(id,"frequency:"+r,"Related construction or comparison");link(id,"record:"+x.source,"Catalog provenance");if(!nodes.has("record:"+x.source))link(id,"page:research","Original provenance not indexed");}
const bind=(a,bs,why)=>bs.forEach(b=>link(a,b,why));
bind("page:catalogs",["page:frequencies","page:symbols","page:branches"],"Catalog");
bind("page:symbols",["page:geometry","page:tree","chapter:7","family:Hebrew geometry"],"Symbolic context");
bind("page:branches",["page:research","page:tree","page:labs","lab:difference-explorer"],"Research guide");
bind("lab:difference-explorer",["frequency:pi111","frequency:g174","frequency:g285"],"Numerical comparison");
bind("page:geometry",["domain-3","domain-10","lab:phase","frequency:heart3","chapter:2","chapter:3"],"Geometry topic");
bind("chapter:1",["frequency:genesis","domain-2"],"Learning reference");
bind("chapter:2",["frequency:heart3","frequency:heart4"],"Learning reference");
bind("chapter:4",["frequency:controlphase","lab:phase","gate-6"],"Learning reference");
bind("chapter:5",["record:research/pi_3d_v46/README.md","gate-3"],"Learning reference");
bind("chapter:6",["gate-9","lab:spatial"],"Learning reference");
bind("chapter:7",["domain-1","domain-10"],"Symbolic context");
bind("chapter:8",["gate-11","gate-12","gate-13","gate-14","page:community"],"Experimental practice");
bind("chapter:9",["page:tree"],"Research navigation");
bind("frequency:speculum",["lab:echo","gate-10","gate-11","gate-12","gate-13","gate-14"],"Related echo research");
for(const id of ["heart3","heart4","aurea-native","aurea-norm","aurea-sum","genesis"])bind("frequency:"+id,["lab:morph","lab:phase"],"Harmonic comparison");
for(const g of types){const group=notes[data.entries.find(e=>e.group===g).id].domains;for(const i of group)link("family:"+g,"domain-"+i,"Editorial family alignment");}
if(window.GENESIS_EXPANSION){const expansion=window.GENESIS_EXPANSION;add("page:research-updates","New research","Page","/research-updates.html","December research expansion");link("page:research","page:research-updates","Recent research");link("page:catalogs","page:research-updates","Catalog additions");for(const [id,title,desc] of expansion.series){const p="page:research-"+id;add(p,title,"Page","/research-"+id+".html",desc);link("page:research-updates",p,"Research series");for(const s of expansion.studies.filter(x=>x.series===id)){link(p,"record:"+s.path,"Curated research summary");for(const id of s.tracks)link(p,"frequency:"+id,"Listening reference");}}}
window.GENESIS_GRAPH={nodes,adj,edges};
})();
