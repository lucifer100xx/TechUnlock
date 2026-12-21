# TechUnlock

**Live: https://techunlock.tech**

Free tools, tech tricks আর free resources — Bangla-English mix-এ, বাংলাদেশি audience-এর জন্য।
প্রতিটা resource যাচাই করা সত্যিই free (official free tier / open source / legit free course)।

## Design
Neo-brutalist comic style: cream `#FFF5E3`, orange `#FF5900`, black `#101010`,
thick outlines, hard-offset shadows, sticker badges, Archivo Black display type.
Pages: Home / Categories / Saved / Search / Article — reference-matched mobile-first.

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

© 2026 TechUnlock
