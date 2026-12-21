# TechUnlock 🔓

**Live: https://techunlock.tech**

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
