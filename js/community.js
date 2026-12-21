(function(){
"use strict";
var CFG=window.TU_SUPABASE||{};
var CATS=["Free Tools","AI Tricks","Android Tricks","PC Tricks","Free Courses","Internet Tricks"];
function esc(s){return String(s==null?"":s).replace(/[&<>\"']/g,function(m){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]})}
function auth(){try{return JSON.parse(localStorage.getItem("tu-auth")||"null")}catch(e){return null}}
function setAuth(a){if(a)localStorage.setItem("tu-auth",JSON.stringify(a));else localStorage.removeItem("tu-auth")}
function headers(json){var a=auth();var h={"apikey":CFG.publishableKey,"Authorization":"Bearer "+(a?a.access_token:CFG.publishableKey)};
 if(json)h["Content-Type"]="application/json";return h}
function api(path,opts){opts=opts||{};opts.headers=Object.assign(headers(!!opts.body),opts.headers||{});
 return fetch(CFG.url+path,opts).then(function(r){return r.text().then(function(t){
  var d=null;try{d=t?JSON.parse(t):null}catch(e){}
  if(!r.ok)throw new Error((d&&(d.message||d.msg||d.error_description||d.hint))||("HTTP "+r.status));
  return d})})}
function rest(table,query){return api("/rest/v1/"+table+(query?"?"+query:""))}
function insert(table,row,prefer){return api("/rest/v1/"+table,{method:"POST",
 headers:{"Prefer":prefer||"return=representation"},body:JSON.stringify(row)})}
function patch(table,query,row){return api("/rest/v1/"+table+"?"+query,{method:"PATCH",
 headers:{"Prefer":"return=representation"},body:JSON.stringify(row)})}
function del(table,query){return api("/rest/v1/"+table+"?"+query,{method:"DELETE"})}
var profile=null;
function me(){var a=auth();return a&&a.user?a.user:null}
function loadProfile(){
 if(!me()){profile=null;return Promise.resolve(null)}
 return rest("techunlock_profiles","id=eq."+me().id+"&select=*").then(function(rows){
  if(rows&&rows[0]){profile=rows[0];return profile}
  var name=(me().user_metadata&&me().user_metadata.display_name)||me().email.split("@")[0];
  return insert("techunlock_profiles",{id:me().id,display_name:name,email:me().email})
   .then(function(r){profile=r[0];return profile});
 }).catch(function(){profile=null;return null});
}
function toast(msg){var t=document.getElementById("tuToast");
 if(!t){t=document.createElement("div");t.id="tuToast";t.className="tu-toast";document.body.appendChild(t)}
 t.textContent=msg;t.classList.add("on");setTimeout(function(){t.classList.remove("on")},3400)}
function needLogin(){toast("আগে login করুন — profile থেকে account খুলুন");location.hash="#profile"}
function initial(name){return esc((name||"T").trim().charAt(0).toUpperCase())}
function fmtDate(d){try{return new Date(d).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}catch(e){return ""}}

/* ---------- auth actions ---------- */
function signup(name,email,pass){
 return api("/auth/v1/signup",{method:"POST",body:JSON.stringify({email:email,password:pass,data:{display_name:name}})})
 .then(function(d){
   if(d&&d.access_token){setAuth(d);return loadProfile()}
   return login(email,pass);
 });
}
function login(email,pass){
 return api("/auth/v1/token?grant_type=password",{method:"POST",body:JSON.stringify({email:email,password:pass})})
 .then(function(d){setAuth(d);return loadProfile()});
}
function logout(){setAuth(null);profile=null;toast("Logout হয়েছে");renderProfile()}

/* ---------- profile view ---------- */
function pointsRules(){
 return '<div class="tu-card tu-rules"><h3>⭐ Points কীভাবে পাবেন</h3><ul>'
 +'<li><b>Post approve হলে</b> — <b>+50 points</b></li>'
 +'<li><b>আপনার post-এ like পেলে</b> — <b>+2 points</b></li>'
 +'<li><b>Comment করলে</b> — <b>+1 point</b> (দিনে সর্বোচ্চ 10)</li></ul>'
 +'<p class="tu-note">Points ledger-এ সব হিসাব থাকে। Site established হলে admin points অনুযায়ী payment দিতে পারবেন — তখন payout status এখানেই দেখা যাবে।</p></div>';
}
function renderProfile(){
 var el=document.getElementById("view-profile");if(!el)return;
 if(!me()){
  el.innerHTML='<div class="page-head"><h1 class="page-title">Your<br><span class="o">Profile</span></h1>'
  +'<p class="page-sub">Account খুলুন, নিজের trick post করুন, points জমান!</p></div>'
  +'<div class="tu-card"><div class="tu-tabs"><button id="tabLogin" class="active">Login</button><button id="tabSignup">Account খুলুন</button></div>'
  +'<form id="authForm" class="tu-form">'
  +'<label id="nameRow" style="display:none">আপনার নাম<input id="authName" type="text" placeholder="যেমন: Pranta" autocomplete="name"></label>'
  +'<label>Email<input id="authEmail" type="email" required placeholder="you@example.com" autocomplete="email"></label>'
  +'<label>Password<input id="authPass" type="password" required minlength="6" placeholder="কমপক্ষে 6 অক্ষর" autocomplete="current-password"></label>'
  +'<button class="btn orange tu-wide" id="authSubmit" type="submit">Login করুন</button>'
  +'<p class="tu-note" id="authMsg"></p></form></div>'+pointsRules();
  var mode="login";
  function setMode(m){mode=m;
   document.getElementById("tabLogin").classList.toggle("active",m==="login");
   document.getElementById("tabSignup").classList.toggle("active",m==="signup");
   document.getElementById("nameRow").style.display=m==="signup"?"block":"none";
   document.getElementById("authSubmit").textContent=m==="signup"?"Account খুলুন":"Login করুন";}
  document.getElementById("tabLogin").onclick=function(){setMode("login")};
  document.getElementById("tabSignup").onclick=function(){setMode("signup")};
  document.getElementById("authForm").onsubmit=function(e){e.preventDefault();
   var email=document.getElementById("authEmail").value.trim(),
       pass=document.getElementById("authPass").value,
       name=document.getElementById("authName").value.trim();
   var msg=document.getElementById("authMsg");msg.textContent="একটু অপেক্ষা করুন...";
   (mode==="signup"?signup(name||email.split("@")[0],email,pass):login(email,pass))
    .then(function(){toast("স্বাগতম, "+(profile?profile.display_name:"")+"! 🎉");renderProfile()})
    .catch(function(err){msg.textContent="হলো না: "+err.message});
  };
  return;
 }
 el.innerHTML='<div class="tu-card tu-profile-head"><span class="tu-avatar">'+initial(profile?profile.display_name:me().email)+'</span>'
  +'<div><h2>'+esc(profile?profile.display_name:me().email)+'</h2><p>'+esc(me().email)+(profile&&profile.is_admin?' • <b class="tu-admin-badge">ADMIN</b>':'')+'</p></div>'
  +'<div class="tu-points"><b>'+(profile?profile.points:0)+'</b><span>POINTS</span></div></div>'
  +'<div class="tu-actions"><a class="btn orange" href="#submit">✍️ Trick Post করুন</a>'
  +(profile&&profile.is_admin?'<a class="btn tu-btn-light" href="#admin">🛡️ Admin Review</a>':'')
  +'<button class="btn tu-btn-light" id="logoutBtn">Logout</button></div>'
  +'<div class="sec-head"><h2>আমার <span class="u-orange">Posts</span></h2></div><div id="myPosts" class="grid"><p class="tu-note">Loading...</p></div>'
  +'<div class="sec-head"><h2>Points <span class="u-orange">Ledger</span></h2></div><div id="myLedger" class="tu-card"><p class="tu-note">Loading...</p></div>'
  +pointsRules();
 document.getElementById("logoutBtn").onclick=logout;
 rest("techunlock_posts","author_id=eq."+me().id+"&select=*&order=created_at.desc").then(function(rows){
  var box=document.getElementById("myPosts");if(!box)return;
  box.innerHTML=rows.length?rows.map(function(p){return userPostCard(p,true)}).join("")
   :'<div class="empty"><p>এখনো কোনো post করেননি। প্রথম trick-টা post করুন, approve হলে +50 points!</p></div>';
 }).catch(function(){});
 rest("techunlock_points_ledger","user_id=eq."+me().id+"&select=*&order=created_at.desc&limit=30").then(function(rows){
  var box=document.getElementById("myLedger");if(!box)return;
  box.innerHTML=rows.length?rows.map(function(r){
   return '<div class="tu-ledger-row"><span>'+esc(reasonLabel(r.reason))+'<small>'+fmtDate(r.created_at)+' • '+esc(r.payout_status)+'</small></span><b class="'+(r.delta>=0?"plus":"minus")+'">'+(r.delta>=0?"+":"")+r.delta+'</b></div>';
  }).join(""):'<p class="tu-note">এখনো points আসেনি। Post approve হলে এখানে দেখা যাবে।</p>';
 }).catch(function(){});
}
function reasonLabel(r){return {post_approved:"✅ Post approved",like_received:"❤️ Like পেয়েছেন",comment:"💬 Comment"}[r]||r}
function statusBadge(s){return {pending:'<span class="tu-status pending">⏳ Review-তে আছে</span>',
 approved:'<span class="tu-status approved">✅ Published</span>',
 rejected:'<span class="tu-status rejected">❌ Rejected</span>'}[s]||""}
function userPostCard(p,showStatus){
 return '<article class="card tu-user-card"><div class="card-body" style="padding-right:0">'
 +'<div class="meta"><span class="badge">'+esc(p.category)+'</span>'+(showStatus?statusBadge(p.status):"")+'</div>'
 +'<a href="#upost/'+p.id+'"><h3>'+esc(p.title)+'</h3></a>'
 +'<p class="ex">'+esc(p.body.slice(0,120))+(p.body.length>120?"...":"")+'</p>'
 +'<div class="card-foot"><span class="card-date">'+fmtDate(p.created_at)+'</span></div>'
 +'</div></article>';
}

/* ---------- submit view ---------- */
function renderSubmit(){
 var el=document.getElementById("view-submit");if(!el)return;
 if(!me()){el.innerHTML='<div class="page-head"><h1 class="page-title">Submit<br><span class="o">Trick</span></h1></div>'
  +'<div class="empty"><p>Trick post করতে আগে account খুলুন / login করুন। Approve হলে +50 points!</p><p style="margin-top:14px"><a class="btn orange" href="#profile">Profile-এ যান</a></p></div>';return}
 el.innerHTML='<div class="page-head"><h1 class="page-title">Submit<br><span class="o">Trick</span></h1>'
 +'<p class="page-sub">নিজের জানা free trick/resource share করুন। Quality verify করে publish করা হবে — approve হলে <b>+50 points</b>!</p></div>'
 +'<form id="submitForm" class="tu-card tu-form">'
 +'<label>Title<input id="subTitle" required minlength="5" maxlength="140" placeholder="যেমন: Free-তে PDF compress করার সহজ উপায়"></label>'
 +'<label>Category<select id="subCat">'+CATS.map(function(c){return '<option>'+c+'</option>'}).join("")+'</select></label>'
 +'<label>বিস্তারিত লিখুন (step by step)<textarea id="subBody" required minlength="30" rows="7" placeholder="কীভাবে করবেন, ধাপে ধাপে নিজের ভাষায় লিখুন..."></textarea></label>'
 +'<label>Official link (থাকলে)<input id="subLink" type="url" placeholder="https://..."></label>'
 +'<p class="tu-warn">⚠️ শুধু সত্যিই free resource/trick দিন। Piracy, cracked app, premium account trick, activation key — এগুলো reject হবে। অন্যের লেখা copy করবেন না, নিজের ভাষায় লিখুন।</p>'
 +'<button class="btn orange tu-wide" type="submit">Review-এর জন্য পাঠান</button>'
 +'<p class="tu-note" id="subMsg"></p></form>';
 document.getElementById("submitForm").onsubmit=function(e){e.preventDefault();
  var msg=document.getElementById("subMsg");msg.textContent="পাঠানো হচ্ছে...";
  insert("techunlock_posts",{author_id:me().id,
   title:document.getElementById("subTitle").value.trim(),
   category:document.getElementById("subCat").value,
   body:document.getElementById("subBody").value.trim(),
   link_url:document.getElementById("subLink").value.trim()||null})
  .then(function(){toast("Post পাঠানো হয়েছে! Review-এর পর publish হবে ⏳");location.hash="#profile"})
  .catch(function(err){msg.textContent="হলো না: "+err.message});
 };
}

/* ---------- community posts + dynamic post ---------- */
function renderCommunity(){
 var box=document.getElementById("communityGrid");if(!box)return;
 rest("techunlock_posts","status=eq.approved&select=*,techunlock_profiles(display_name)&order=approved_at.desc&limit=12")
 .then(function(rows){
  box.innerHTML=rows.length?rows.map(function(p){
   var c=userPostCard(p,false);
   return c.replace("</article>",'<div class="tu-author">👤 '+esc(p.techunlock_profiles?p.techunlock_profiles.display_name:"User")+'</div></article>');
  }).join(""):'<div class="empty"><p>এখনো community post নেই। প্রথমটা আপনিই post করুন!</p></div>';
 }).catch(function(){box.innerHTML='<div class="empty"><p>Community post load হলো না।</p></div>'});
}
function renderUserPost(id){
 var el=document.getElementById("view-upost");if(!el)return;
 el.innerHTML='<p class="tu-note">Loading...</p>';
 rest("techunlock_posts","id=eq."+id+"&select=*,techunlock_profiles(display_name)").then(function(rows){
  if(!rows.length){el.innerHTML='<div class="empty"><p>Post পাওয়া যায়নি।</p></div>';return}
  var p=rows[0];
  el.innerHTML='<a class="see-all" href="#home">← Home</a>'
   +'<span class="cat-sticker">⚡ '+esc(p.category)+'</span>'+statusBadge(p.status)
   +'<h1 class="post-title">'+esc(p.title)+'</h1>'
   +'<div class="byline"><span class="avatar tu-avatar-sm">'+initial(p.techunlock_profiles?p.techunlock_profiles.display_name:"U")+'</span>'
   +'<span class="who"><b>'+esc(p.techunlock_profiles?p.techunlock_profiles.display_name:"User")+'</b><span>Community contributor</span></span>'
   +'<span class="meta-pill">'+fmtDate(p.created_at)+'</span></div>'
   +'<article class="article">'+p.body.split(/\n+/).map(function(x){return "<p>"+esc(x)+"</p>"}).join("")+'</article>'
   +(p.link_url?'<a class="btn orange official-btn" href="'+esc(p.link_url)+'" target="_blank" rel="noopener noreferrer">Official Link →</a>':"")
   +'<div class="tu-engage" data-engage="upost:'+p.id+'" data-owner="'+p.author_id+'"></div>';
  mountEngagement(el.querySelector("[data-engage]"));
 }).catch(function(e){el.innerHTML='<div class="empty"><p>Load হলো না: '+esc(e.message)+'</p></div>'});
}

/* ---------- admin review ---------- */
function renderAdmin(){
 var el=document.getElementById("view-admin");if(!el)return;
 if(!profile||!profile.is_admin){el.innerHTML='<div class="empty"><p>এই page শুধু admin-এর জন্য।</p></div>';return}
 el.innerHTML='<div class="page-head"><h1 class="page-title">Admin<br><span class="o">Review</span></h1>'
 +'<p class="page-sub">Pending post quality verify করে approve/reject করুন। Approve হলে author +50 points পাবেন।</p></div>'
 +'<div id="adminList" class="grid"><p class="tu-note">Loading...</p></div>'
 +'<div class="sec-head"><h2>Points <span class="u-orange">Balances</span></h2></div><div id="adminBalances" class="tu-card"><p class="tu-note">Loading...</p></div>';
 rest("techunlock_posts","status=eq.pending&select=*,techunlock_profiles(display_name,email)&order=created_at.asc")
 .then(function(rows){
  var box=document.getElementById("adminList");
  box.innerHTML=rows.length?rows.map(function(p){
   return '<article class="tu-card tu-admin-card"><div class="meta"><span class="badge">'+esc(p.category)+'</span>'
   +'<span class="tu-note">👤 '+esc(p.techunlock_profiles?p.techunlock_profiles.display_name:"")+' • '+fmtDate(p.created_at)+'</span></div>'
   +'<h3>'+esc(p.title)+'</h3><p class="tu-admin-body">'+esc(p.body)+'</p>'
   +(p.link_url?'<p><a class="see-all" href="'+esc(p.link_url)+'" target="_blank" rel="noopener noreferrer">'+esc(p.link_url)+'</a></p>':"")
   +'<div class="tu-actions"><button class="btn orange" data-approve="'+p.id+'">✅ Approve (+50)</button>'
   +'<button class="btn tu-btn-danger" data-reject="'+p.id+'">❌ Reject</button></div></article>';
  }).join(""):'<div class="empty"><p>Pending post নেই। 🎉</p></div>';
  box.querySelectorAll("[data-approve]").forEach(function(b){b.onclick=function(){
   patch("techunlock_posts","id=eq."+b.getAttribute("data-approve"),{status:"approved"})
   .then(function(){toast("Approved! Author +50 points পেয়েছেন");renderAdmin()})
   .catch(function(e){toast("হলো না: "+e.message)});}});
  box.querySelectorAll("[data-reject]").forEach(function(b){b.onclick=function(){
   patch("techunlock_posts","id=eq."+b.getAttribute("data-reject"),{status:"rejected"})
   .then(function(){toast("Rejected");renderAdmin()})
   .catch(function(e){toast("হলো না: "+e.message)});}});
 }).catch(function(e){document.getElementById("adminList").innerHTML='<div class="empty"><p>'+esc(e.message)+'</p></div>'});
 rest("techunlock_profiles","select=display_name,email,points&order=points.desc&limit=50").then(function(rows){
  var box=document.getElementById("adminBalances");if(!box)return;
  box.innerHTML=rows.map(function(r){return '<div class="tu-ledger-row"><span>'+esc(r.display_name)+'<small>'+esc(r.email||"")+'</small></span><b class="plus">'+r.points+' pts</b></div>'}).join("")
   +'<p class="tu-note" style="margin-top:10px">Payment দেওয়ার সময় হলে ledger-এ payout_status paid mark করা যাবে (Supabase থেকে)।</p>';
 }).catch(function(){});
}

/* ---------- like / share / comment ---------- */
function mountEngagement(box){
 if(!box||box.dataset.mounted)return;box.dataset.mounted="1";
 var ref=box.getAttribute("data-engage"),owner=box.getAttribute("data-owner")||null;
 box.innerHTML='<div class="tu-engage-bar">'
  +'<button class="tu-like-btn" type="button">🤍 <span>Like</span> <b class="like-count">0</b></button>'
  +'<button class="tu-share-btn" type="button">↗ Share</button></div>'
  +'<div class="sec-head"><h2>Comments <span class="u-orange">মন্তব্য</span></h2></div>'
  +'<div class="tu-comments"><p class="tu-note">Loading...</p></div>'
  +'<form class="tu-comment-form"><input type="text" maxlength="1000" placeholder="মন্তব্য লিখুন... (+1 point)">'
  +'<button class="btn orange" type="submit">Post</button></form>';
 var likeBtn=box.querySelector(".tu-like-btn"),countEl=box.querySelector(".like-count");
 function refreshLikes(){
  rest("techunlock_likes","post_ref=eq."+encodeURIComponent(ref)+"&select=user_id").then(function(rows){
   countEl.textContent=rows.length;
   var mine=me()&&rows.some(function(r){return r.user_id===me().id});
   likeBtn.classList.toggle("liked",!!mine);
   likeBtn.firstChild.textContent=mine?"❤️ ":"🤍 ";
  }).catch(function(){});
 }
 likeBtn.onclick=function(){
  if(!me())return needLogin();
  if(likeBtn.classList.contains("liked")){
   del("techunlock_likes","user_id=eq."+me().id+"&post_ref=eq."+encodeURIComponent(ref))
    .then(refreshLikes).catch(function(e){toast(e.message)});
  }else{
   insert("techunlock_likes",{user_id:me().id,post_ref:ref,post_owner:owner},"return=minimal")
    .then(function(){toast("Like দিয়েছেন ❤️");refreshLikes()}).catch(function(e){toast(e.message)});
  }
 };
 box.querySelector(".tu-share-btn").onclick=function(){
  var data={title:document.title,url:location.href};
  if(navigator.share)navigator.share(data).catch(function(){});
  else if(navigator.clipboard)navigator.clipboard.writeText(location.href).then(function(){toast("Link copy হয়েছে!")});
 };
 function refreshComments(){
  rest("techunlock_comments","post_ref=eq."+encodeURIComponent(ref)+"&select=*,techunlock_profiles(display_name)&order=created_at.asc&limit=100")
  .then(function(rows){
   var c=box.querySelector(".tu-comments");
   c.innerHTML=rows.length?rows.map(function(r){
    return '<div class="tu-comment"><span class="tu-avatar-sm">'+initial(r.techunlock_profiles?r.techunlock_profiles.display_name:"U")+'</span>'
    +'<div><b>'+esc(r.techunlock_profiles?r.techunlock_profiles.display_name:"User")+'</b> <small>'+fmtDate(r.created_at)+'</small><p>'+esc(r.body)+'</p></div></div>';
   }).join(""):'<p class="tu-note">এখনো comment নেই। প্রথম comment-টা করুন!</p>';
  }).catch(function(){});
 }
 box.querySelector(".tu-comment-form").onsubmit=function(e){e.preventDefault();
  if(!me())return needLogin();
  var input=e.target.querySelector("input"),v=input.value.trim();if(!v)return;
  insert("techunlock_comments",{user_id:me().id,post_ref:ref,body:v},"return=minimal")
   .then(function(){input.value="";toast("Comment হয়েছে (+1 point) 💬");refreshComments();loadProfile()})
   .catch(function(err){toast("হলো না: "+err.message)});
 };
 refreshLikes();refreshComments();
}
function mountAllEngagement(){
 document.querySelectorAll("[data-engage]").forEach(mountEngagement);
}

/* ---------- routing ---------- */
var EXTRA=["profile","submit","admin","upost"];
function routeExtra(){
 var h=(location.hash||"#home").replace("#","").split("?")[0];
 var parts=h.split("/"),view=parts[0];
 if(EXTRA.indexOf(view)<0)return false;
 document.body.setAttribute("data-view",view);
 document.querySelectorAll(".view").forEach(function(v){v.classList.toggle("on",v.id==="view-"+view)});
 document.querySelectorAll("[data-nav]").forEach(function(a){
  a.classList.toggle("active",a.getAttribute("data-nav")===view)});
 loadProfile().then(function(){
  if(view==="profile")renderProfile();
  if(view==="submit")renderSubmit();
  if(view==="admin")renderAdmin();
  if(view==="upost")renderUserPost(parts[1]);
 });
 window.scrollTo(0,0);
 return true;
}
window.addEventListener("hashchange",routeExtra);
document.addEventListener("DOMContentLoaded",function(){
 loadProfile().then(function(){routeExtra();renderCommunity();mountAllEngagement()});
});
if(document.readyState!=="loading"){loadProfile().then(function(){routeExtra();renderCommunity();mountAllEngagement()})}
window.TUCommunity={renderCommunity:renderCommunity,routeExtra:routeExtra};
})();
