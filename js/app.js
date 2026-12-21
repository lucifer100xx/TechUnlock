(function(){
"use strict";
var POSTS=window.TU_POSTS||[],CATS=window.TU_CATS||[];
var catColor={};CATS.forEach(function(c){catColor[c.name]=c.color});
function esc(s){return String(s).replace(/[&<>"']/g,function(m){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]})}
function saved(){try{return JSON.parse(localStorage.getItem("tu-saved")||"[]")}catch(e){return[]}}
function setSaved(a){try{localStorage.setItem("tu-saved",JSON.stringify(a))}catch(e){}}
function isSaved(s){return saved().indexOf(s)>=0}
function toggleSave(s){var a=saved(),i=a.indexOf(s);if(i>=0)a.splice(i,1);else a.push(s);setSaved(a);refreshSaveBtns()}
function card(p){
 return '<article class="card"><span class="free-sticker">100% FREE</span>'
 +'<a class="thumb" href="/post/'+p.slug+'/" style="background:'+p.color+'" aria-label="'+esc(p.title)+'">'+p.icon
 +'<span class="cat-tag" style="background:'+catColor[p.cat]+'">'+esc(p.cat)+'</span></a>'
 +'<div class="card-body"><a href="/post/'+p.slug+'/"><h3>'+esc(p.title)+'</h3></a>'
 +'<p class="ex">'+esc(p.ex)+'</p><div class="meta">'
 +'<span class="badge" style="background:'+catColor[p.cat]+'">'+esc(p.cat)+'</span>'
 +'<span class="read">🕐 '+p.read+' min read</span>'
 +'<button class="save-btn'+(isSaved(p.slug)?' saved':'')+'" data-save="'+p.slug+'" aria-label="Save">🔖</button>'
 +'</div></div></article>';
}
function render(el,list,emptyMsg){
 if(!el)return;
 el.innerHTML=list.length?list.map(card).join("")
  :'<div class="empty"><div class="big">🔓</div><p>'+(emptyMsg||"কিছু পাওয়া যায়নি। অন্য keyword try করুন।")+'</p></div>';
}
function refreshSaveBtns(){
 document.querySelectorAll("[data-save]").forEach(function(b){
  var on=isSaved(b.getAttribute("data-save"));
  b.classList.toggle("saved",on);
  if(b.classList.contains("btn"))b.innerHTML=on?"✅ Saved":"🔖 Save this trick";
 });
}
document.addEventListener("click",function(e){
 var b=e.target.closest("[data-save]");
 if(b){e.preventDefault();toggleSave(b.getAttribute("data-save"));if(location.hash.indexOf("saved")>=0)renderSaved();}
});
/* search: Bangla + English, title/excerpt/keywords/category */
function search(q,cat){
 q=(q||"").trim().toLowerCase();
 return POSTS.filter(function(p){
  if(cat&&cat!=="All"&&p.cat!==cat)return false;
  if(!q)return true;
  var hay=(p.title+" "+p.ex+" "+p.cat+" "+p.kw+" "+p.intro).toLowerCase();
  return q.split(/\s+/).every(function(w){return hay.indexOf(w)>=0});
 });
}
function pills(el,active,onPick){
 if(!el)return;
 var names=["All"].concat(CATS.map(function(c){return c.name}));
 el.innerHTML=names.map(function(n){
  var c=CATS.filter(function(x){return x.name===n})[0];
  return '<button class="pill'+(n===active?' active':'')+'" data-pill="'+esc(n)+'">'+(c?c.icon+" ":"")+esc(n)+'</button>';
 }).join("");
 el.querySelectorAll("[data-pill]").forEach(function(b){
  b.addEventListener("click",function(){onPick(b.getAttribute("data-pill"))});
 });
}
/* home */
var homeCat="All";
function renderHome(){
 pills(document.getElementById("catPills"),homeCat,function(c){homeCat=c;renderHome()});
 var list=search("",homeCat);
 render(document.getElementById("homeGrid"),list.slice(0,6));
 render(document.getElementById("latestGrid"),list.slice().reverse().slice(0,6));
}
/* categories */
var catSel="All";
function renderCategories(){
 var g=document.getElementById("catGrid");
 if(g)g.innerHTML=CATS.map(function(c,i){
  return '<button class="cat-card'+(i===0?' hot':'')+'" data-cat="'+esc(c.name)+'">'
  +'<span class="cat-ico">'+c.icon+'</span><h3>'+esc(c.name)+'</h3><p>'+esc(c.desc)+'</p>'
  +'<span class="cat-count">'+c.count+' posts</span></button>';
 }).join("");
 if(g)g.querySelectorAll("[data-cat]").forEach(function(b){
  b.addEventListener("click",function(){
   catSel=b.getAttribute("data-cat");
   document.getElementById("catPostsTitle").innerHTML="<u>"+esc(catSel)+"</u> Posts";
   render(document.getElementById("catGrid2"),search("",catSel));
   document.getElementById("catPostsTitle").scrollIntoView({behavior:"smooth"});
  });
 });
 var t=document.getElementById("trendList");
 if(t)t.innerHTML=POSTS.slice(0,5).map(function(p,i){
  return '<a href="/post/'+p.slug+'/"><span class="n">'+(i+1)+'</span><span>'+esc(p.title)
  +' <span class="badge" style="background:'+catColor[p.cat]+'">'+esc(p.cat)+'</span></span></a>';
 }).join("");
 render(document.getElementById("catGrid2"),search("",catSel));
}
/* saved */
var savedCat="All";
function renderSaved(){
 pills(document.getElementById("savedPills"),savedCat,function(c){savedCat=c;renderSaved()});
 var q=(document.getElementById("savedSearch")||{}).value||"";
 var list=search(q,savedCat).filter(function(p){return isSaved(p.slug)});
 render(document.getElementById("savedGrid"),list,"এখনো কিছু save করেননি। পছন্দের trick-এ 🔖 চাপুন!");
}
/* search view */
var searchCat="All";
function renderSearch(){
 pills(document.getElementById("searchPills"),searchCat,function(c){searchCat=c;renderSearch()});
 var q=(document.getElementById("searchInput")||{}).value||"";
 render(document.getElementById("searchGrid"),search(q,searchCat));
}
/* routing */
var VIEWS=["home","categories","saved","search"];
function route(){
 var h=(location.hash||"#home").replace("#","").split("?")[0];
 if(VIEWS.indexOf(h)<0)h="home";
 if(!document.getElementById("view-"+h))return; /* post pages */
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
/* inputs */
function on(id,ev,fn){var e=document.getElementById(id);if(e)e.addEventListener(ev,fn)}
on("homeSearch","input",function(e){
 location.hash="#search?q="+encodeURIComponent(e.target.value);
});
on("searchInput","input",renderSearch);
on("savedSearch","input",renderSaved);
on("filterBtn","click",function(){location.hash="#categories"});
on("bellBtn","click",function(){alert("🔔 নতুন trick এলেই এখানে জানানো হবে। আপাতত Trending দেখুন!")});
on("shareBtn","click",function(){
 var data={title:document.title,url:location.href};
 if(navigator.share)navigator.share(data).catch(function(){});
 else if(navigator.clipboard)navigator.clipboard.writeText(location.href).then(function(){alert("Link copy হয়েছে!")});
});
/* PWA */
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
route();refreshSaveBtns();
})();
