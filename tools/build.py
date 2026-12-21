import json, os, html, sys
sys.path.insert(0, os.path.dirname(__file__))
from posts import POSTS, CATEGORIES
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://techunlock.tech"
DATE = "2026-12-21"
cat_color = {c[0]: c[2] for c in CATEGORIES}
posts = []
for (slug,title,cat,read,icon,color,ex,intro,steps,tip,ll,lu,kw) in POSTS:
    posts.append(dict(slug=slug,title=title,cat=cat,read=read,icon=icon,color=color,
                      ex=ex,intro=intro,steps=steps,tip=tip,linkLabel=ll,linkUrl=lu,kw=kw,date=DATE))
cats = [dict(name=n,icon=i,color=c,desc=d,count=sum(1 for p in posts if p['cat']==n)) for n,i,c,d in CATEGORIES]

# js/data.js
with open(f"{ROOT}/js/data.js","w") as f:
    f.write("window.TU_POSTS="+json.dumps(posts,ensure_ascii=False)+";\n")
    f.write("window.TU_CATS="+json.dumps(cats,ensure_ascii=False)+";\n")

LOCK = '<svg viewBox="0 0 24 24" fill="none"><path d="M7 11V8a5 5 0 0 1 9.9-1" stroke="#14100c" stroke-width="2.6" stroke-linecap="round"/><rect x="4.5" y="10.5" width="15" height="10" rx="2.5" fill="#fff6e9" stroke="#14100c" stroke-width="2.4"/><circle cx="12" cy="15" r="1.9" fill="#14100c"/><path d="M12 16.5v1.6" stroke="#14100c" stroke-width="2.2" stroke-linecap="round"/></svg>'
def head(title,desc,url,og_type="website",extra=""):
    return f'''<!DOCTYPE html>
<html lang="bn"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<meta name="keywords" content="TechUnlock, free tools, tech tricks, ফ্রি টুল, টেক ট্রিক, free courses, AI tricks, Android tricks">
<meta name="robots" content="index, follow">
<link rel="canonical" href="{url}">
<meta property="og:type" content="{og_type}"><meta property="og:site_name" content="TechUnlock">
<meta property="og:title" content="{html.escape(title)}"><meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{BASE}/assets/icon-512.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ff5a00">
<link rel="icon" href="/assets/icon-192.png"><link rel="apple-touch-icon" href="/assets/icon-192.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="stylesheet" href="/css/style.css">{extra}
</head><body>'''
def header():
    return f'''<header><div class="wrap"><div class="masthead">
<a href="/" class="lock" aria-label="TechUnlock home">{LOCK}</a>
<div><a href="/" class="logo">Tech<span class="o">Unlock</span></a>
<div class="logo-sub"><u>Free Tools</u> • Tech Tricks</div></div>
<div class="head-actions"><button class="icon-btn" id="bellBtn" aria-label="Notifications">🔔<span class="dot"></span></button>
<a class="icon-btn" href="/#saved" aria-label="Saved">🙂</a></div>
</div></div></header>'''
def nav(active):
    items=[("home","🏠","Home","/#home"),("categories","▦","Categories","/#categories"),
           ("saved","🔖","Saved","/#saved"),("search","🔍","Search","/#search")]
    a="".join(f'<a href="{u}" data-nav="{k}" class="{"active" if k==active else ""}"><span class="ic">{i}</span>{t}</a>' for k,i,t,u in items)
    return f'<nav class="bottom-nav">{a}</nav>'
FOOTER='''<footer><div class="wrap">
<p><b>TechUnlock</b> — সব free resource আর tech trick, এক জায়গায়। প্রতিটা resource যাচাই করে দেওয়া; কোনোটা paid হয়ে গেলে জানাবেন, update করে দেব।</p>
<p style="margin-top:8px">© 2026 TechUnlock • Made in Bangladesh 🇧🇩</p></div></footer>'''
SCRIPTS='<script src="/js/data.js"></script><script src="/js/app.js"></script></body></html>'

# index.html (SPA views: home/categories/saved/search)
index = head("TechUnlock — Free Tools, Tech Tricks & Free Resources",
  "TechUnlock: প্রতিদিনের free tools, AI tricks, Android ও PC tricks, free courses — সব যাচাই করা free resource এক জায়গায়।",
  BASE+"/",
  extra=f'<script type="application/ld+json">{{"@context":"https://schema.org","@type":"WebSite","name":"TechUnlock","alternateName":"টেকআনলক","url":"{BASE}/","inLanguage":"bn","description":"Free tools, tech tricks and free resources","potentialAction":{{"@type":"SearchAction","target":"{BASE}/#search?q={{query}}","query-input":"required name=query"}}}}</script>')
index += header() + '''<main class="wrap">
<div class="install" id="installBar">📱 TechUnlock app হিসেবে install করুন — offline-ও চলবে!<button class="btn orange" id="installBtn">Install</button></div>

<section class="view" id="view-home">
<div class="searchbar"><label class="searchbox"><span>🔍</span><input id="homeSearch" type="search" placeholder="Search tricks, tools, guides..." aria-label="Search"></label>
<button class="filter-btn" id="filterBtn" aria-label="Filter">⚙</button></div>
<div class="pills" id="catPills"></div>
<div class="featured">
<span class="sticker">100%<br><b>FREE</b></span>
<div class="feat-tag">FEATURED RESOURCE ✦</div>
<h1>Free Tools &amp; Tech Tricks <u>You Can Use</u> Right Now</h1>
<p>Boost work, study &amp; creativity — no paywall, no catch. সব resource যাচাই করা, সত্যিই free।</p>
<a class="btn" href="#categories">Explore Now <span class="arr">→</span></a>
</div>
<div class="sec-head"><h2><u>Trending</u> Tricks</h2><a class="see-all" href="#categories">See All →</a></div>
<div class="grid" id="homeGrid"></div>
<div class="sec-head"><h2><u>Latest</u> Posts</h2></div>
<div class="grid" id="latestGrid"></div>
</section>

<section class="view" id="view-categories">
<div class="sec-head"><h2><u>Categories</u></h2></div>
<div class="cat-grid" id="catGrid"></div>
<div class="sec-head"><h2><u>Trending</u> This Week</h2></div>
<div class="trend" id="trendList"></div>
<div class="sec-head"><h2 id="catPostsTitle"><u>All</u> Posts</h2></div>
<div class="grid" id="catGrid2"></div>
</section>

<section class="view" id="view-saved">
<div class="sec-head"><h2><u>Saved</u> Tricks</h2></div>
<div class="searchbar"><label class="searchbox"><span>🔍</span><input id="savedSearch" type="search" placeholder="Saved-এর মধ্যে খুঁজুন..." aria-label="Search saved"></label></div>
<div class="pills" id="savedPills"></div>
<div class="grid" id="savedGrid"></div>
</section>

<section class="view" id="view-search">
<div class="sec-head"><h2><u>Search</u> Tricks</h2></div>
<div class="searchbar"><label class="searchbox"><span>🔍</span><input id="searchInput" type="search" placeholder="যেমন: pdf, AI, storage, কোর্স..." aria-label="Search all"></label></div>
<div class="pills" id="searchPills"></div>
<div class="grid" id="searchGrid"></div>
</section>
</main>''' + FOOTER + nav("home") + SCRIPTS
open(f"{ROOT}/index.html","w").write(index)

# post pages
for p in posts:
    url=f"{BASE}/post/{p['slug']}/"
    related=[q for q in posts if q['cat']==p['cat'] and q['slug']!=p['slug']][:2]
    rel="".join(f'''<a class="card" href="/post/{q['slug']}/"><div class="thumb" style="background:{q['color']}">{q['icon']}<span class="cat-tag" style="background:{cat_color[q['cat']]}">{q['cat']}</span></div>
<div class="card-body"><h3>{html.escape(q['title'])}</h3><p class="ex">{html.escape(q['ex'])}</p>
<div class="meta"><span class="badge" style="background:{cat_color[q['cat']]}">{q['cat']}</span><span class="read">🕐 {q['read']} min read</span></div></div></a>''' for q in related)
    steps="".join(f"<li>{html.escape(s)}</li>" for s in p['steps'])
    ld=json.dumps({"@context":"https://schema.org","@type":"Article","headline":p['title'],
      "description":p['ex'],"inLanguage":"bn","datePublished":DATE,"dateModified":DATE,
      "author":{"@type":"Organization","name":"TechUnlock"},"mainEntityOfPage":url},ensure_ascii=False)
    page=head(f"{p['title']} | TechUnlock",p['ex'],url,"article",
      f'<script type="application/ld+json">{ld}</script>')
    page+=header()+f'''<main class="wrap">
<a class="back" href="/">← সব trick</a>
<div class="post-hero"><div class="thumb" style="background:{p['color']}">{p['icon']}
<span class="cat-tag" style="background:{cat_color[p['cat']]}">{p['cat']}</span></div></div>
<span class="badge" style="background:{cat_color[p['cat']]}">{p['cat']}</span>
<span class="badge" style="background:#ffd23f;color:#14100c">100% FREE</span>
<h1 class="post-title">{html.escape(p['title'])}</h1>
<div class="byline"><span class="avatar">🔓</span><span>TechUnlock Team</span><span>•</span>
<span>{DATE}</span><span>•</span><span>🕐 {p['read']} min read</span></div>
<article class="article"><p>{html.escape(p['intro'])}</p>
<h2>কীভাবে করবেন — Step by Step</h2><ol class="steps">{steps}</ol>
<div class="tip"><b>⚡ PRO TIP</b>{html.escape(p['tip'])}</div>
<p>Resource-টি official site থেকেই ব্যবহার করুন, third-party download site এড়িয়ে চলুন।</p></article>
<div class="post-actions">
<a class="btn orange" href="{p['linkUrl']}" target="_blank" rel="noopener">{html.escape(p['linkLabel'])} <span class="arr">→</span></a>
<button class="btn" data-save="{p['slug']}">🔖 Save this trick</button>
<button class="btn" id="shareBtn">↗ Share</button></div>
<div class="sec-head"><h2><u>Related</u> Tricks</h2></div>
<div class="grid">{rel}</div></main>'''+FOOTER+nav("home")+SCRIPTS
    d=f"{ROOT}/post/{p['slug']}"; os.makedirs(d,exist_ok=True)
    open(f"{d}/index.html","w").write(page)

# sitemap / robots / manifest / sw / vercel
urls=[BASE+"/"]+[f"{BASE}/post/{p['slug']}/" for p in posts]
sm='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
for i,u in enumerate(urls):
    sm+=f"<url><loc>{u}</loc><lastmod>{DATE}</lastmod><changefreq>weekly</changefreq><priority>{'1.0' if i==0 else '0.8'}</priority></url>\n"
sm+="</urlset>\n"; open(f"{ROOT}/sitemap.xml","w").write(sm)
open(f"{ROOT}/robots.txt","w").write(f"User-agent: *\nAllow: /\nSitemap: {BASE}/sitemap.xml\n")
manifest={"name":"TechUnlock — Free Tools & Tech Tricks","short_name":"TechUnlock","lang":"bn",
 "start_url":"/","scope":"/","display":"standalone","background_color":"#fff6e9","theme_color":"#ff5a00",
 "description":"Free tools, tech tricks and free resources — সব যাচাই করা free।",
 "icons":[{"src":"/assets/icon-192.png","sizes":"192x192","type":"image/png","purpose":"any maskable"},
          {"src":"/assets/icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}],
 "shortcuts":[{"name":"Categories","url":"/#categories"},{"name":"Saved","url":"/#saved"}]}
open(f"{ROOT}/manifest.webmanifest","w").write(json.dumps(manifest,ensure_ascii=False,indent=1))
precache=["/","/index.html","/css/style.css","/js/data.js","/js/app.js","/manifest.webmanifest",
          "/assets/icon-192.png","/assets/icon-512.png"]+[f"/post/{p['slug']}/" for p in posts]
sw=f'''const CACHE="techunlock-v1";
const ASSETS={json.dumps(precache)};
self.addEventListener("install",e=>{{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))}});
self.addEventListener("activate",e=>{{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))}});
self.addEventListener("fetch",e=>{{if(e.request.method!=="GET")return;
e.respondWith(caches.match(e.request,{{ignoreSearch:true}}).then(hit=>hit||fetch(e.request).then(r=>{{const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return r}}).catch(()=>caches.match("/"))))}});
'''
open(f"{ROOT}/sw.js","w").write(sw)
open(f"{ROOT}/vercel.json","w").write(json.dumps({"cleanUrls":True,"trailingSlash":True},indent=1))
open(f"{ROOT}/README.md","w").write(f"""# TechUnlock 🔓

**Live: {BASE}**

Free tools, tech tricks আর free resources — Bangla-English mix-এ, বাংলাদেশি audience-এর জন্য।
প্রতিটা resource যাচাই করা সত্যিই free (official free tier / open source / legit free course)।

## Structure
- `index.html` — Home / Categories / Saved / Search (SPA views)
- `post/<slug>/index.html` — প্রতিটা post-এর আলাদা SEO page (generated)
- `css/style.css` — Design 3: cream + orange-black, thick border, hard shadow
- `js/data.js` — post data (generated), `js/app.js` — search/save/routing
- `tools/posts.py` — post content source, `tools/build.py` — site generator
- PWA: `manifest.webmanifest` + `sw.js` (offline)

## নতুন post যোগ করা
1. `tools/posts.py`-তে POSTS list-এ নতুন entry যোগ করুন
2. `python3 tools/build.py` চালান
3. Deploy করুন (Vercel)

© 2026 TechUnlock
""")
# icons via PIL
from PIL import Image, ImageDraw
for size in (192,512):
    img=Image.new("RGB",(size,size),(255,90,0)); d=ImageDraw.Draw(img); s=size/512
    d.rounded_rectangle([26*s,26*s,486*s,486*s],radius=90*s,outline=(20,16,12),width=int(16*s))
    d.arc([156*s,86*s,356*s,286*s],start=180,end=360,fill=(20,16,12),width=int(38*s))
    d.rounded_rectangle([116*s,216*s,396*s,436*s],radius=36*s,fill=(255,246,233),outline=(20,16,12),width=int(16*s))
    d.ellipse([226*s,286*s,286*s,346*s],fill=(20,16,12))
    d.rectangle([246*s,326*s,266*s,376*s],fill=(20,16,12))
    img.save(f"{ROOT}/assets/icon-{size}.png")
print("posts",len(posts),"cats",[(c['name'],c['count']) for c in cats])
