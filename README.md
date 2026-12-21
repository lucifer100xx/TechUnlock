# TechUnlock

**Live: https://techunlock.tech**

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
