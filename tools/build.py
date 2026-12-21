import json, os, html, sys, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else 'tools')
from posts import POSTS, CATEGORIES
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://techunlock.tech"
DATE = "2026-12-21"
def slugify(s): return re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')
CAT_DESC = {"Free Tools":"Apps, sites & utilities","AI Tricks":"ChatGPT, Gemini & more",
 "Android Tricks":"Hidden settings & hacks","PC Tricks":"Windows, speed & fixes",
 "Free Courses":"Learn skills for free","Internet Tricks":"Browsing, Wi-Fi & safety"}
cat_color = {c[0]: c[2] for c in CATEGORIES}
cat_slug = {c[0]: slugify(c[0]) for c in CATEGORIES}
posts = []
for (slug,title,cat,read,icon,color,ex,intro,steps,tip,ll,lu,kw) in POSTS:
    posts.append(dict(slug=slug,title=title,cat=cat,read=read,icon=icon,color=color,
                      ex=ex,intro=intro,steps=steps,tip=tip,linkLabel=ll,linkUrl=lu,kw=kw,date=DATE))
cats = [dict(name=n,slug=slugify(n),icon=i,color=c,desc=CAT_DESC.get(n,d),
             count=sum(1 for p in posts if p['cat']==n)) for n,i,c,d in CATEGORIES]

with open(f"{ROOT}/js/data.js","w") as f:
    f.write("window.TU_POSTS="+json.dumps(posts,ensure_ascii=False)+";\n")
    f.write("window.TU_CATS="+json.dumps(cats,ensure_ascii=False)+";\n")

ILL = "/assets/illustrations"
def head(title,desc,url,og_type="website",extra=""):
    return f'''<!DOCTYPE html>
<html lang="bn"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<meta name="keywords" content="TechUnlock, free tools, tech tricks, ফ্রি টুল, টেক ট্রিক, free courses, AI tricks, Android tricks">
<meta name="robots" content="index, follow">
<link rel="canonical" href="{url}">
<meta property="og:type" content="{og_type}"><meta property="og:site_name" content="TechUnlock">
<meta property="og:title" content="{html.escape(title)}"><meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{BASE}/assets/icon-512.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#006a4e">
<link rel="icon" href="/assets/icon-192.png"><link rel="apple-touch-icon" href="/assets/icon-192.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="stylesheet" href="/css/style.css">{extra}
</head><body data-view="home">'''

def header():
    return f'''<header><div class="wrap">
<div class="masthead head-home">
<a href="/#home" class="logo-lock" aria-label="TechUnlock home"><img src="{ILL}/logo-padlock.svg" alt="TechUnlock"></a>
<div class="logo-stack"><a href="/#home"><span class="t">Tech</span> <span class="u">Unlock</span></a>
<div class="logo-sub">Free Tools <i>•</i> Tech Tricks</div></div>
<div class="head-actions">
<button class="icon-btn" id="bellBtn" aria-label="Notifications"><img src="{ILL}/icon-bell.svg" alt=""><span class="dot">3</span></button>
<a class="icon-btn profile" href="/#profile" aria-label="Your profile"><img src="{ILL}/icon-profile.svg" alt=""></a>
</div></div>
<div class="masthead inner head-inner">
<a href="/#home" class="logo-lock" aria-label="TechUnlock home"><img src="{ILL}/logo-padlock.svg" alt=""></a>
<a href="/#home" class="logo-line"><span class="ul">Tech</span> <span class="o">Unlock</span></a>
<div class="head-actions">
<button class="icon-btn" id="bellBtn2" aria-label="Notifications"><img src="{ILL}/icon-bell.svg" alt=""><span class="dot">3</span></button>
</div></div>
</div></header>'''

def nav(active):
    items=[("home","icon-home","Home","/#home"),("categories","icon-grid","Categories","/#categories"),
           ("saved","icon-bookmark","Saved","/#saved"),("search","icon-search","Search","/#search"),("profile","icon-profile","Profile","/#profile")]
    a="".join(f'<a href="{u}" data-nav="{k}" class="{"active" if k==active else ""}"><span class="ic"><img src="{ILL}/{i}.svg" alt=""></span>{t}</a>' for k,i,t,u in items)
    return f'<nav class="bottom-nav">{a}</nav>'

FOOTER='''<footer><div class="wrap">
<p><b>TechUnlock</b> — সব free resource আর tech trick, এক জায়গায়। প্রতিটা resource যাচাই করে দেওয়া; কোনোটা paid হয়ে গেলে জানাবেন, update করে দেব।</p>
<p style="margin-top:8px">© 2026 TechUnlock • Made in Bangladesh</p></div></footer>'''
SCRIPTS='<script src="/js/data.js"></script><script src="/js/config.js"></script><script src="/js/app.js"></script><script src="/js/community.js"></script></body></html>'

def searchbar(input_id, placeholder, btn_id, btn_class=""):
    return (f'<div class="searchbar"><label class="searchbox"><img src="{ILL}/icon-search.svg" alt="">'
      f'<input id="{input_id}" type="search" placeholder="{placeholder}" aria-label="Search"></label>'
      f'<button class="filter-btn {btn_class}" id="{btn_id}" aria-label="Filter categories">'
      f'<img src="{ILL}/icon-filter.svg" alt=""></button></div>')

index = head("TechUnlock — Free Tools, Tech Tricks & Free Resources",
  "TechUnlock: প্রতিদিনের free tools, AI tricks, Android ও PC tricks, free courses — সব যাচাই করা free resource এক জায়গায়।",
  BASE+"/",
  extra=f'<script type="application/ld+json">{{"@context":"https://schema.org","@type":"WebSite","name":"TechUnlock","alternateName":"টেকআনলক","url":"{BASE}/","inLanguage":"bn","description":"Free tools, tech tricks and free resources","potentialAction":{{"@type":"SearchAction","target":"{BASE}/#search?q={{query}}","query-input":"required name=query"}}}}</script>')
index += header() + f'''<main class="wrap">
<div class="install" id="installBar">TechUnlock app হিসেবে install করুন — offline-ও চলবে!<button class="btn orange" id="installBtn">Install</button></div>

<section class="view" id="view-home">
<div class="greeting"><h2>আসসালামু আলাইকুম! 👋</h2><p>আজ কোন ফ্রি টুলসটা শিখবে?</p></div>
{searchbar("homeSearch","Search tools, tricks...","filterBtn")}
<div class="pills" id="catPills"></div>
<div class="featured">
<img class="feat-art" src="{ILL}/featured-toolbox.svg" alt="">
<span class="starburst"><span>100%<br><b>FREE</b></span></span>
<div class="feat-tag">✦ ফ্রি টুলস কালেকশন</div>
<h1>Free Tools You Can Use <u>Right Now</u></h1>
<p>No cost. No hassle. শুধু কাজের টুলস — প্রতিদিন আপডেট!</p>
<a class="btn" href="#categories">Explore <span class="arr">→</span></a>
<div class="feat-foot"><span class="tools-ic"><span>✦</span><span>N</span><span>▣</span></span><span>{len(posts)}+ Tools</span><span class="sep"></span><span>Updated Daily</span></div>
</div>
<div class="sec-head"><h2>Trending Now <span class="u-orange">ট্রেন্ডিং</span></h2><a class="see-all" href="#categories">See All →</a></div>
<div class="hscroll" id="homeGrid"></div>
<div class="alert-banner"><span class="ab-ic"><img src="{ILL}/icon-bell.svg" alt=""></span>
<div><b>Daily Free Tool Alert পেতে চাও?</b><span>নতুন টুলস সবার আগে পাও — একদম ফ্রি!</span></div>
<a class="join" href="#categories">Join Free</a></div>
<div class="submit-cta"><div><b>✍️ নিজের trick share করুন!</b><span>Post approve হলে +50 points — পরে payment-ও পেতে পারেন।</span></div><a href="#submit">Post করুন</a></div>
<div class="sec-head"><h2>Community <span class="u-orange">ইউজার পোস্ট</span></h2><a class="see-all" href="#submit">আপনিও লিখুন →</a></div>
<div class="grid" id="communityGrid"></div>
<div class="sec-head"><h2>Latest <span class="u-orange">নতুন পোস্ট</span></h2></div>
<div class="grid" id="latestGrid"></div>
</section>

<section class="view" id="view-categories">
<div class="page-head">
<span class="head-sticker">UNLOCK YOUR<br>TECH GAME ⚡</span>
<h1 class="page-title"><span class="shadow-o">Categories</span></h1>
<p class="page-sub">Pick a topic. <u>Learn faster.</u> Do more.</p>
</div>
{searchbar("catSearch","Search tools, tricks...","filterBtn2","orange")}
<div class="cat-grid" id="catGrid"></div>
<div class="sec-head"><h2><img class="flame" src="{ILL}/icon-flame.svg" alt=""><span class="u-orange">Trending</span></h2><a class="see-all" href="#search">See All →</a></div>
<div class="trend hscroll" id="trendList"></div>
<div class="sec-head"><h2 id="catPostsTitle"><span class="u-orange">All</span> Posts</h2></div>
<div class="grid" id="catGrid2"></div>
</section>

<section class="view" id="view-saved">
<div class="page-head">
<h1 class="page-title">Saved<br><span class="o">Tricks</span></h1>
<div class="saved-sticker"><span class="n"><img src="{ILL}/icon-bookmark.svg" alt=""><span id="savedCount">0</span></span><span class="l">SAVED</span></div>
<p class="page-sub">Your bookmarked tips, tools<br>&amp; shortcuts — all in one place. ✦</p>
</div>
{searchbar("savedSearch","Search saved tricks...","filterBtn3")}
<div class="pills" id="savedPills"></div>
<div class="grid" id="savedGrid"></div>
</section>

<section class="view" id="view-search">
<div class="page-head">
<h1 class="page-title">Search<br><span class="o">Tricks</span></h1>
<p class="page-sub">যেমন: pdf, AI, storage, কোর্স — Bangla বা English, দুটোই চলবে।</p>
</div>
{searchbar("searchInput","Search tools, tricks...","filterBtn4","orange")}
<div class="pills" id="searchPills"></div>
<div class="grid" id="searchGrid"></div>
</section>

<section class="view" id="view-profile"></section>
<section class="view" id="view-submit"></section>
<section class="view" id="view-admin"></section>
<section class="view" id="view-upost"></section>
</main>''' + FOOTER + nav("home") + SCRIPTS
open(f"{ROOT}/index.html","w").write(index)

def highlight_title(title):
    # orange marker behind middle chunk like reference
    words = title.split()
    if len(words) >= 4:
        return html.escape(" ".join(words[:1])) + ' <span class="hl">' + html.escape(" ".join(words[1:4])) + '</span> ' + html.escape(" ".join(words[4:]))
    return html.escape(title)

for p in posts:
    url=f"{BASE}/post/{p['slug']}/"
    related=[q for q in posts if q['cat']==p['cat'] and q['slug']!=p['slug']][:2]
    if len(related)<2:
        related += [q for q in posts if q['slug']!=p['slug'] and q not in related][:2-len(related)]
    rel="".join(f'''<a class="rel-card" href="/post/{q['slug']}/">
<div class="rel-thumb"><img src="{ILL}/thumb-{cat_slug[q['cat']]}.svg" alt="" loading="lazy">
<span class="cat-tag" style="background:{cat_color[q['cat']]}">{q['cat']}</span></div>
<div class="rel-body"><h3>{html.escape(q['title'])}</h3>
<div class="rel-meta"><span class="read"><img src="{ILL}/icon-clock.svg" alt="">{q['read']} min read</span>
<span class="rel-go">→</span></div></div></a>''' for q in related)
    steps="".join(f'<li><span>{html.escape(s)}</span><span class="step-go">›</span></li>' for s in p['steps'])
    ld=json.dumps({"@context":"https://schema.org","@type":"Article","headline":p['title'],
      "description":p['ex'],"inLanguage":"bn","datePublished":DATE,"dateModified":DATE,
      "author":{"@type":"Organization","name":"TechUnlock"},"mainEntityOfPage":url},ensure_ascii=False)
    page=head(f"{p['title']} | TechUnlock",p['ex'],url,"article",
      f'<script type="application/ld+json">{ld}</script>')
    page=page.replace('data-view="home"','data-view="article"')
    page+=f'''<header><div class="wrap"><div class="art-head">
<a class="circle-btn" href="/" aria-label="Back to home"><img src="{ILL}/icon-arrow-left.svg" alt=""></a>
<a class="art-logo" href="/"><span style="color:var(--green)">Tech</span> Unlock</a>
<button class="circle-btn" data-save="{p['slug']}" aria-label="Save trick"><img src="{ILL}/icon-bookmark.svg" alt=""></button>
<button class="circle-btn" id="shareBtn" aria-label="Share"><img src="{ILL}/icon-share.svg" alt=""></button>
</div></div></header><main class="wrap">
<span class="cat-sticker">⚡ {p['cat']}</span>
<h1 class="post-title">{highlight_title(p['title'])}</h1>
<div class="byline"><span class="avatar"><img src="{ILL}/logo-padlock.svg" alt=""></span>
<span class="who"><b>TechUnlock Team</b><span>Free resources, verified</span></span>
<span class="meta-pill">21 Dec 2026</span>
<span class="meta-pill"><img src="{ILL}/icon-clock.svg" alt="">{p['read']} min read</span></div>
<div class="post-hero"><img src="{ILL}/hero-{'wide' if p['cat']=='AI Tricks' else cat_slug[p['cat']]}.svg" alt="{html.escape(p['cat'])} illustration">
<span class="hero-tag">100% Free • যাচাই করা resource</span></div>
<article class="article"><p>{html.escape(p['intro'])}</p>
<div class="tip"><span class="tip-label">★ PRO TIP</span><img class="bulb" src="{ILL}/icon-bulb.svg" alt="">{html.escape(p['tip'])}</div>
<h2>কীভাবে করবেন — Step by Step</h2><ol class="steps">{steps}</ol>
<p>Resource-টি official site থেকেই ব্যবহার করুন, third-party download site এড়িয়ে চলুন।</p></article>
<button class="save-big" data-save="{p['slug']}"><img src="{ILL}/icon-bookmark.svg" alt=""> Save This Trick <span class="arr">→</span></button>
<a class="btn orange official-btn" href="{p['linkUrl']}" target="_blank" rel="noopener">{html.escape(p['linkLabel'])} <span class="arr">→</span></a>
<div class="tu-engage" data-engage="post:{p['slug']}"></div>
<div class="sec-head"><h2><span class="u-orange">Related</span> posts</h2><a class="see-all" href="/#categories">See all →</a></div>
<div class="related-grid">{rel}</div></main>'''+FOOTER+nav("home")+SCRIPTS
    d=f"{ROOT}/post/{p['slug']}"; os.makedirs(d,exist_ok=True)
    open(f"{d}/index.html","w").write(page)

urls=[BASE+"/"]+[f"{BASE}/post/{p['slug']}/" for p in posts]
sm='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
for i,u in enumerate(urls):
    sm+=f"<url><loc>{u}</loc><lastmod>{DATE}</lastmod><changefreq>weekly</changefreq><priority>{'1.0' if i==0 else '0.8'}</priority></url>\n"
sm+="</urlset>\n"; open(f"{ROOT}/sitemap.xml","w").write(sm)
open(f"{ROOT}/robots.txt","w").write(f"User-agent: *\nAllow: /\nSitemap: {BASE}/sitemap.xml\n")
manifest={"name":"TechUnlock — Free Tools & Tech Tricks","short_name":"TechUnlock","lang":"bn",
 "start_url":"/","scope":"/","display":"standalone","background_color":"#ffffff","theme_color":"#006a4e",
 "description":"Free tools, tech tricks and free resources — সব যাচাই করা free।",
 "icons":[{"src":"/assets/icon-192.png","sizes":"192x192","type":"image/png","purpose":"any maskable"},
          {"src":"/assets/icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}],
 "shortcuts":[{"name":"Categories","url":"/#categories"},{"name":"Saved","url":"/#saved"}]}
open(f"{ROOT}/manifest.webmanifest","w").write(json.dumps(manifest,ensure_ascii=False,indent=1))
ill_files=[]
ill_dir=f"{ROOT}/assets/illustrations"
if os.path.isdir(ill_dir):
    ill_files=[f"/assets/illustrations/{f}" for f in sorted(os.listdir(ill_dir)) if f.endswith(".svg")]
precache=["/","/index.html","/css/style.css","/js/data.js","/js/app.js","/js/config.js","/js/community.js","/manifest.webmanifest",
          "/assets/icon-192.png","/assets/icon-512.png"]+ill_files+[f"/post/{p['slug']}/" for p in posts]
sw=f'''const CACHE="techunlock-v4-community";
const ASSETS={json.dumps(precache)};
self.addEventListener("install",e=>{{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))}});
self.addEventListener("activate",e=>{{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))}});
self.addEventListener("fetch",e=>{{if(e.request.method!=="GET")return;
e.respondWith(caches.match(e.request,{{ignoreSearch:true}}).then(hit=>hit||fetch(e.request).then(r=>{{const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return r}}).catch(()=>caches.match("/"))))}});
'''
open(f"{ROOT}/sw.js","w").write(sw)
open(f"{ROOT}/vercel.json","w").write(json.dumps({"cleanUrls":True,"trailingSlash":True},indent=1))
open(f"{ROOT}/README.md","w").write(f"""# TechUnlock

**Live: {BASE}**

Free tools, tech tricks আর free resources — Bangla-English mix-এ, বাংলাদেশি audience-এর জন্য।
প্রতিটা resource যাচাই করা সত্যিই free (official free tier / open source / legit free course)।

## Design
Design D green-red fresh style: white background, deep green `#006A4E` primary,
red `#F42A41` accents, rounded cards, soft shadows, Bangla-English mix.
Pages: Home / Categories / Saved / Search / Article — mobile-first.

## Structure
- `index.html` — Home / Categories / Saved / Search (SPA views, generated)
- `post/<slug>/index.html` — প্রতিটা post-এর আলাদা SEO page (generated)
- `css/style.css`, `js/app.js`, `js/data.js` (generated)
- `assets/illustrations/` — comic SVG illustrations, logo, icons
- `tools/posts.py` — post content source, `tools/build.py` — site generator
- PWA: `manifest.webmanifest` + `sw.js` (offline)

## নতুন post যোগ করা
1. `tools/posts.py`-তে POSTS list-এ নতুন entry যোগ করুন
2. `python3 tools/build.py` চালান
3. Deploy করুন (Vercel)

## Community (profile / points)
- Supabase tables `techunlock_*` (schema: `tools/community.sql`), RLS public read / own write
- Points: post approved +50, like received +2, comment +1 (ledger: `techunlock_points_ledger`, payout-ready)
- Admin review: `#admin` (profile.is_admin=true হলে)

© 2026 TechUnlock
""")
from PIL import Image, ImageDraw
os.makedirs(f"{ROOT}/assets",exist_ok=True)
for size in (192,512):
    img=Image.new("RGB",(size,size),(0,106,78)); d=ImageDraw.Draw(img); s=size/512
    d.pieslice([330*s,-140*s,650*s,180*s],start=0,end=360,fill=(0,179,107))
    d.polygon([(0,420*s),(512*s,380*s),(512*s,512*s),(0,512*s)],fill=(244,42,65))
    d.arc([156*s,86*s,356*s,286*s],start=180,end=360,fill=(255,255,255),width=int(38*s))
    d.rounded_rectangle([116*s,216*s,396*s,436*s],radius=36*s,fill=(255,255,255))
    d.ellipse([226*s,286*s,286*s,346*s],fill=(0,106,78))
    d.rectangle([246*s,326*s,266*s,376*s],fill=(0,106,78))
    img.save(f"{ROOT}/assets/icon-{size}.png")
print("posts",len(posts),"cats",[(c['name'],c['count']) for c in cats],"ill",len(ill_files))
