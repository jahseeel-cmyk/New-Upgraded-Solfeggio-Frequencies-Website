(function(){
"use strict";
const $=id=>document.getElementById(id),page=document.body.dataset.page,go=(path,params={},hash="")=>{const u=new URL(path,location.origin);for(const [k,v] of Object.entries(params))if(v!=null)u.searchParams.set(k,String(v));u.hash=hash;location.assign(u.href)};
const menu=$("navToggle"),nav=$("siteNav"),foot=document.querySelector(".footer-nav");
for(const [id,label,path] of [["catalogs","Catalogs","/catalogs.html"],["meditation","Meditation","/meditation.html"],["map","Knowledge Map","/map.html"]]){
 const a=document.createElement("a");
 a.href=path;
 a.textContent=label;
 if(page===id)a.setAttribute("aria-current","page");
 nav.append(a);
 if(foot){const link=a.cloneNode(true);link.removeAttribute("aria-current");foot.append(link)}
}
if(page!=="map"){const a=document.createElement("a");const p=new URLSearchParams(location.search);let focus="page:"+page;if(page==="frequency")focus=p.get("track")?"frequency:"+p.get("track"):"frequency:genesis";else if(page==="tree"){const m=location.hash.match(/^#arbor-(gate-|path-)?(\d+)$/);if(m)focus=(m[1]||"domain-")+m[2]}else if(page==="research"&&p.get("record"))focus="record:"+p.get("record");else if(page==="labs"&&location.hash==="#difference-explorer")focus="lab:difference-explorer";else if(page==="labs"&&location.hash.startsWith("#arbor-"))focus="lab:"+location.hash.slice(7);else if(page==="learn"&&p.get("chapter"))focus="chapter:"+p.get("chapter");a.href="/map.html?focus="+encodeURIComponent(focus);a.id="pageMapContext";a.className="map-context-link";a.textContent="◎ Explore this area in the knowledge map";document.getElementById("main").prepend(a)}
menu.onclick=()=>{const open=menu.getAttribute("aria-expanded")!=="true";menu.setAttribute("aria-expanded",String(open));nav.classList.toggle("is-open",open)};document.addEventListener("keydown",e=>{if(e.key==="Escape"&&menu.getAttribute("aria-expanded")==="true"){nav.classList.remove("is-open");menu.setAttribute("aria-expanded","false");menu.focus()}});
document.addEventListener("genesis:select",e=>{if(page!=="frequencies"&&page!=="frequency")go("/frequency.html",{track:e.detail},"listen")});
document.addEventListener("genesis:read",e=>{if(page!=="research")go("/research.html",{record:e.detail},"reader")});
document.addEventListener("genesis:commons",e=>{if(page!=="community")go("/community.html",{ref:e.detail.ref,type:e.detail.type,view:e.detail.view},e.detail.view==="feed"?"commonsFeed":"commonsCompose")});
if(page==="home"){const hash=location.hash.slice(1),p=new URLSearchParams(location.search);if(p.get("community")==="confirmed"){location.replace("/community.html?community=confirmed");return}const simple={arbor:"/tree.html",library:"/frequencies.html",listen:"/frequencies.html",geometry:"/geometry.html",learn:"/learn.html",archive:"/research.html",reader:"/research.html",commons:"/community.html",nativeAccount:"/community.html"};let path=simple[hash];if(/^arbor-(gate-|path-)?\d+$/.test(hash))path="/tree.html";else if(/^arbor-(pairs|morph|phase|spatial|echo|oculus)$/.test(hash))path="/labs.html";else if(/^commons[A-Z]/.test(hash)||/^native[A-Z]/.test(hash))path="/community.html";if(path)location.replace(path+(hash?"#"+hash:""));}
})();