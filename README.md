# behzadian.info — 100% Static GitHub Pages Site

Pure static HTML + CSS + vanilla JS — zero build step, zero frameworks, zero Jekyll processing (`.nojekyll` included).

## Files Included

- `.nojekyll` — Disables Jekyll on GitHub Pages so static files deploy directly and fast
- `CNAME` — Custom domain (`behzadian.info`)
- `index.html` — Ali Behzadian's personal homepage (`https://behzadian.info/`)
- `what-breaks-first/index.html` — Dedicated book hub (`https://behzadian.info/what-breaks-first/`)
- `404.html` — Clean custom 404 page
- `robots.txt` & `sitemap.xml` — Search-engine indexing files for `behzadian.info`
- `assets/css/style.css` & `assets/js/main.js` — Shared editorial styling and lightweight interactivity
- `assets/img/` — Web-optimized portrait, book covers, and SVG favicon
- `downloads/what-breaks-first-free-sampler.pdf` — Direct 1-click free 102-page sample PDF (zero signup gate)

## Deploy to GitHub Pages

1. Clone your GitHub Pages repo (e.g., `alibehzadian.github.io`), replace its contents with the files in `C:\work\behzadian-info\` (keep `.git/`).
2. Commit and push to your publishing branch (`main` / `master`).
3. In GitHub repo **Settings → Pages**, verify Custom Domain is `behzadian.info` with **Enforce HTTPS** checked.

## Local Preview

```powershell
cd C:\work\behzadian-info
python -m http.server 8765
```

Open `http://localhost:8765/` and `http://localhost:8765/what-breaks-first/`.
