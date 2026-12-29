# Installable app (PWA), 29 Dec 2026

Parents and learners can add Gradia Minds to an Android or iPhone home screen and open it full screen.

## Changed
- `frontend/public/manifest.webmanifest` (new): name, icons, full-screen display.
- `frontend/index.html`: manifest link and two home-screen meta tags.
- `frontend/public/brand/favicon-192.png`, `favicon-512.png`: the old files were pictures of a broken-image icon; re-rendered from `favicon.svg`.
- `frontend/public/brand/icon-maskable-512.png` (new): same mark with more margin, for Android's round icons.

## Decisions
- No service worker. Chrome does not need one to install, and without one nothing new is cached, so updates cannot get stuck and API, login and payment responses are never stored.
- Lessons without internet are not built.

## For the server
- Must be served over HTTPS.
- `manifest.webmanifest` should be served as `application/manifest+json` (Vercel does this).
- `index.html` should be sent with `Cache-Control: no-cache`, so an update shows on the next open (Vercel's default already revalidates).

## Not checked
- Installing on a real Android phone or iPhone. The check done: Chromium reports no manifest or installability errors on the built app.

`design/brand/gradia/digital-kit/favicon/` still holds the two broken PNGs.
