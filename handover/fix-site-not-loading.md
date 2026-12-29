# Fix: site loads but nothing works (PR #77 build)

**Symptom:** home page shows, the faces at the bottom of the hero are missing, buttons that need scripts do nothing.
Every app page was affected.

**Cause:** the `manualChunks` rule in `frontend/vite.config.ts` made `vendor-react` and `vendor-charts`
import each other. The app stopped at start with
`Cannot read properties of undefined (reading 'forwardRef')`. Because pages are now pre-rendered,
the home page still showed, so it looked half working.

**Changed**
- `frontend/vite.config.ts`: removed the custom `manualChunks` block. Recharts still loads only on admin analytics.
  First load went from 419 KB (before #77) to 323 KB gzipped.
- `frontend/scripts/prerender.mjs`: `/login`, `/learner` etc. fall back to `dist/index.html`, which now holds
  the home page. A small script empties it on any path other than `/`.

**Check after any build-config change:** open the built site (not the dev server) and look for console errors.
`npm run build` passes even when the app crashes on open.
