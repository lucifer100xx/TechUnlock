(function(){
"use strict";
var POSTS=window.TU_POSTS||[],CATS=window.TU_CATS||[];
var catColor={},catSlug={};
CATS.forEach(function(c){catColor[c.name]=c.color;catSlug[c.name]=c.slug});
function esc(s){return String(s).replace(/[&<>"']/g,function(m){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]})}
function thumb(p){return "/assets/illustrations/thumb-"+(catSlug[p.cat]||"free-tools")+".svg"}
function saved(){try{return JSON.parse(localStorage.getItem("tu-saved")||"[]")}catch(e){return[]}}
function setSaved(a){try{localStorage.setItem("tu-saved",JSON.stringify(a))}catch(e){}}
function isSaved(s){return saved().indexOf(s)>=0}
function toggleSave(s){var a=saved(),i=a.indexOf(s);if(i>=0)a.splice(i,1);else a.push(s);setSaved(a);refreshSaveBtns();updateSavedCount()}
function fmtDate(d){try{var x=new Date(d+"T00:00:00");return x.toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}catch(e){return d}}
function saveBtn(p){return '<button class="save-btn'+(isSaved(p.slug)?' saved':'')+'" data-save="'+p.slug+'" aria-label="Save trick"><img src="/assets/illustrations/icon-bookmark.svg" alt=""></button>'}
function card(p,variant){
 var savedCard=variant==="saved";
 return '<article class="card">'+(savedCard?'<span class="free-sticker">FREE</span>':'')
 +'<a class="thumb" href="/post/'+p.slug+'/" aria-label="'+esc(p.title)+'"><img src="'+thumb(p)+'" alt="" loading="lazy">'
 +'<span class="cat-tag" style="background:'+catColor[p.cat]+'">'+esc(p.cat)+'</span></a>'
 +'<div class="card-body"><a href="/post/'+p.slug+'/"><h3>'+esc(p.title)+'</h3></a>'
 +(savedCard?'<p class="ex">'+esc(p.ex)+'</p>':'')
 +'<div class="meta">'
 +(savedCard
   ?'<span class="badge soft">'+esc(p.cat)+'</span><span class="read"><img src="/assets/illustrations/icon-clock.svg" alt="">'+p.read+' min read</span>'
   :'<span class="badge" style="background:'+catColor[p.cat]+'"><img src="/assets/illustrations/icon-clock.svg" alt="" style="width:13px;height:13px;filter:invert(1)">'+esc(p.cat)+'</span><span class="read"><img src="/assets/illustrations/icon-clock.svg" alt="">'+p.read+' min read</span>')
 +'</div>'
 +(savedCard?'<div class="card-date">'+fmtDate(p.date)+' • '+esc(p.cat)+'</div>':'')
 +'</div>'+saveBtn(p)+'</article>';
}
function render(el,list,emptyMsg,variant){
 if(!el)return;
 el.innerHTML=list.length?list.map(function(p){return card(p,variant)}).join("")
  :'<div class="empty"><img src="/assets/illustrations/logo-padlock.svg" alt=""><p>'+(emptyMsg||"কিছু পাওয়া যায়নি। অন্য keyword try করুন।")+'</p></div>';
}
function refreshSaveBtns(){
 document.querySelectorAll("[data-save]").forEach(function(b){
  var on=isSaved(b.getAttribute("data-save"));
  b.classList.toggle("saved",on);
  if(b.classList.contains("save-big")){
   b.childNodes.forEach(function(n){if(n.nodeType===3&&n.textContent.trim())n.textContent=on?" Saved":" Save This Trick"});
  }
 });
}
function updateSavedCount(){
 var el=document.getElementById("savedCount");if(el)el.textContent=saved().length;
}
document.addEventListener("click",function(e){
 var b=e.target.closest("[data-save]");
 if(b){e.preventDefault();toggleSave(b.getAttribute("data-save"));if(location.hash.indexOf("saved")>=0)renderSaved();}
});
function search(q,cat){
 q=(q||"").trim().toLowerCase();
 return POSTS.filter(function(p){
  if(cat&&cat!=="All"&&p.cat!==cat)return false;
  if(!q)return true;
  var hay=(p.title+" "+p.ex+" "+p.cat+" "+p.kw+" "+p.intro).toLowerCase();
  return q.split(/\s+/).every(function(w){return hay.indexOf(w)>=0});
 });
}
function pills(el,active,onPick,short){
 if(!el)return;
 var names=["All"].concat(CATS.map(function(c){return c.name}));
 el.innerHTML=names.map(function(n){
  var c=CATS.filter(function(x){return x.name===n})[0];
  var label=short&&n==="AI Tricks"?"AI":(short&&n==="Android Tricks"?"Android":n);
  return '<button class="pill'+(n===active?' active':'')+'" data-pill="'+esc(n)+'">'
   +(c&&!short?'<img class="pi" src="/assets/illustrations/thumb-'+c.slug+'.svg" alt="">':'')
   +esc(label)+'</button>';
 }).join("");
 el.querySelectorAll("[data-pill]").forEach(function(b){
  b.addEventListener("click",function(){onPick(b.getAttribute("data-pill"))});
 });
}
var homeCat="All";
function renderHome(){
 pills(document.getElementById("catPills"),homeCat,function(c){homeCat=c;renderHome()});
 var list=search("",homeCat);
 render(document.getElementById("homeGrid"),list.slice(0,6));
 render(document.getElementById("latestGrid"),list.slice().reverse().slice(0,6));
}
var catSel="All";
function renderCategories(){
 var g=document.getElementById("catGrid");
 if(g)g.innerHTML=CATS.map(function(c,i){
  return '<button class="cat-card'+((i===1||i===4)?' hot':'')+'" data-cat="'+esc(c.name)+'">'
  +'<span class="cat-count-badge">'+c.count+'</span>'
  +'<span class="cat-ico"><img src="/assets/illustrations/thumb-'+c.slug+'.svg" alt=""></span>'
  +'<h3>'+esc(c.name)+'</h3><p>'+esc(c.desc)+'</p>'
  +'<span class="cat-foot"><span class="cat-dots">•••</span><span class="cat-posts">'+c.count+' Posts</span>'
  +'<span class="cat-arrow">↗</span></span></button>';
 }).join("");
 if(g)g.querySelectorAll("[data-cat]").forEach(function(b){
  b.addEventListener("click",function(){
   catSel=b.getAttribute("data-cat");
   var t=document.getElementById("catPostsTitle");
   t.innerHTML='<span class="u-orange">'+esc(catSel)+'</span> Posts';
   render(document.getElementById("catGrid2"),search("",catSel));
   t.scrollIntoView({behavior:"smooth"});
  });
 });
 var t=document.getElementById("trendList");
 if(t)t.innerHTML=POSTS.slice(0,4).map(function(p,i){
  return '<a href="/post/'+p.slug+'/"><span class="n">'+(i+1)+'</span>'
  +'<span class="tthumb"><img src="'+thumb(p)+'" alt="" loading="lazy"></span>'
  +'<span class="tt"><b>'+esc(p.title)+'</b><span class="tm">'
  +'<span class="badge" style="background:'+catColor[p.cat]+'">'+esc(p.cat)+'</span>'
  +'<span class="when">'+fmtDate(p.date)+' • '+p.read+' min read</span></span></span>'
  +'<span style="font-weight:900">•••</span></a>';
 }).join("");
 render(document.getElementById("catGrid2"),search("",catSel));
}
var savedCat="All";
function renderSaved(){
 updateSavedCount();
 pills(document.getElementById("savedPills"),savedCat,function(c){savedCat=c;renderSaved()},true);
 var q=(document.getElementById("savedSearch")||{}).value||"";
 var list=search(q,savedCat).filter(function(p){return isSaved(p.slug)});
 render(document.getElementById("savedGrid"),list,
  "এখনো কিছু save করেননি। পছন্দের trick-এ bookmark চাপুন!", "saved");
}
var searchCat="All";
function renderSearch(){
 pills(document.getElementById("searchPills"),searchCat,function(c){searchCat=c;renderSearch()});
 var q=(document.getElementById("searchInput")||{}).value||"";
 render(document.getElementById("searchGrid"),search(q,searchCat));
}
var VIEWS=["home","categories","saved","search"];
function route(){
 var h=(location.hash||"#home").replace("#","").split("?")[0];
 if(VIEWS.indexOf(h)<0)h="home";
 if(!document.getElementById("view-"+h))return;
 document.body.setAttribute("data-view",h);
 VIEWS.forEach(function(v){
  document.getElementById("view-"+v).classList.toggle("on",v===h);
 });
 document.querySelectorAll("[data-nav]").forEach(function(a){
  a.classList.toggle("active",a.getAttribute("data-nav")===h);
 });
 if(h==="home")renderHome();
 if(h==="categories")renderCategories();
 if(h==="saved")renderSaved();
 if(h==="search"){
  var m=location.hash.match(/[?&]q=([^&]+)/);
  if(m)document.getElementById("searchInput").value=decodeURIComponent(m[1]);
  renderSearch();
  setTimeout(function(){document.getElementById("searchInput").focus()},60);
 }
 window.scrollTo(0,0);
}
window.addEventListener("hashchange",route);
function on(id,ev,fn){var e=document.getElementById(id);if(e)e.addEventListener(ev,fn)}
["homeSearch","catSearch"].forEach(function(id){
 on(id,"input",function(e){
  var v=e.target.value;
  history.replaceState(null,"","#search?q="+encodeURIComponent(v));
  route();
  var si=document.getElementById("searchInput");
  si.value=v;si.focus();
  try{si.setSelectionRange(v.length,v.length)}catch(err){}
  renderSearch();
 });
});
on("searchInput","input",function(e){history.replaceState(null,"","#search?q="+encodeURIComponent(e.target.value));renderSearch()});
on("savedSearch","input",renderSaved);
["filterBtn","filterBtn2","filterBtn3","filterBtn4"].forEach(function(id){
 on(id,"click",function(){location.hash="#categories"});
});
["bellBtn","bellBtn2"].forEach(function(id){
 on(id,"click",function(){alert("নতুন trick এলেই এখানে জানানো হবে। আপাতত Trending দেখুন!")});
});
on("shareBtn","click",function(){
 var data={title:document.title,url:location.href};
 if(navigator.share)navigator.share(data).catch(function(){});
 else if(navigator.clipboard)navigator.clipboard.writeText(location.href).then(function(){alert("Link copy হয়েছে!")});
});
if("serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js").catch(function(){});
var deferred=null;
window.addEventListener("beforeinstallprompt",function(e){
 e.preventDefault();deferred=e;
 var bar=document.getElementById("installBar");if(bar)bar.style.display="flex";
});
on("installBtn","click",function(){
 if(!deferred)return;deferred.prompt();
 deferred.userChoice.then(function(){deferred=null;
  var bar=document.getElementById("installBar");if(bar)bar.style.display="none";});
});
route();refreshSaveBtns();updateSavedCount();
})();
