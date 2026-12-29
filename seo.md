# Gradia Minds — SEO & AI Search (GEO) Implementation Plan

> **How to use this file (instructions for the implementing AI model):**
>
> - Work through **one phase at a time**, in order (`Phase 1` → `Phase 7`).
> - At the end of each phase, run the phase's verification checks, summarize what changed with clickable file links, and **pause for user approval** before starting the next phase (unless the user explicitly asks to run multiple phases together).
> - Never fabricate metrics, testimonials, school partnerships, ratings, or review counts in copy or JSON-LD schema. Only mark up facts verified in this repository or supplied by the user.
> - Do **not** alter private app behavior (`/admin/*`, `/parent/*`, `/learner/*`, `/profiles`, `/login*`, `/signup`, `/subscription-required`) except adding `noindex, nofollow` metadata where instructed.
> - Keep the site fast, accessible, and true to Gradia Minds' calm, honest brand voice (Kenya CBC / Junior School Grades 7, 8, and 9 Maths, expanding as other subjects ship).

---

## 1. Current Codebase Snapshot (Verified Baseline)

- **Live domain (canonical):** `https://gradiaminds.co.ke` (`www.gradiaminds.co.ke` should 301-redirect to non-www)
- **Contact email:** `info@gradiaminds.co.ke` (`frontend/src/pages/landing/gradia/nav.ts`)
- **Hosting stack:** Contabo Ubuntu VPS + **Nginx** serving `frontend/dist` + PM2 Node API on `/api/` + Certbot HTTPS (no Vercel SSR)
- **Frontend stack:** React 19 + Vite 7 + React Router 7 + TypeScript (`frontend/`)
- **Public indexable routes:**
  - `/` — `frontend/src/pages/landing/gradia/GradiaLanding.tsx` (`Hero`, `PinnedStory`, `Faq`)
  - `/about` — `frontend/src/pages/landing/gradia/About.tsx`
  - `/blog` — `frontend/src/pages/landing/gradia/Blog.tsx`
  - `/blog/:slug` — `frontend/src/pages/landing/gradia/BlogPost.tsx` (content in `frontend/src/pages/landing/gradia/posts.ts`, currently 3 posts)
  - `/privacy` — `frontend/src/pages/legal/Privacy.tsx`
- **Private / non-indexable routes:** `/login`, `/login/*`, `/signup`, `/profiles`, `/parent/*`, `/learner/*`, `/admin/*`, `/subscription-required`
- **Known gaps today:**
  - `frontend/index.html` has only one static `<title>Gradia Minds</title>` and one generic meta description.
  - No `robots.txt`, no `sitemap.xml`, no `llms.txt`, no Open Graph / Twitter Card tags, no `og:image`, no canonical `<link>`, no JSON-LD structured data.
  - No per-route SEO head updates (`document.title`, description, canonical, schema).
  - Pure client-side SPA: social bots (WhatsApp, X, Facebook, LinkedIn) and most AI crawlers (`GPTBot`, `ClaudeBot`, `PerplexityBot`, `OAI-SearchBot`) do **not** reliably execute JavaScript, so they currently receive an empty `<div id="app"></div>`.
  - Blog posts are short (~2 min, no `publishedAt`, `updatedAt`, `author`, `category`, internal links, or FAQ/how-to structure).
  - No `www` → non-www canonical redirect or SEO-specific Nginx headers documented yet.

---

## 2. Target Audience & Search Strategy (Kenya + AI Overviews)

**Primary audience:** Kenyan parents of Junior School learners (Grades 7, 8, and 9) looking for CBC-aligned Maths help that works on a phone, explains concepts step by step, pays with M-Pesa, and gives simple weekly progress reports (English & Kiswahili).

**Core keyword clusters (target naturally — never keyword-stuff):**
1. **Brand:** Gradia Minds, Gradia Minds Kenya, gradiaminds.co.ke
2. **Core product / commercial:**
   - CBC Maths app Kenya
   - Grade 7 / Grade 8 / Grade 9 Maths revision Kenya
   - Junior School Maths learning app Kenya
   - online Maths tutor Kenya CBC
   - adaptive learning app for Kenyan students
   - home revision app for parents Kenya (M-Pesa)
3. **Problem-led / informational (ideal for Google AI Overviews & Featured Snippets):**
   - how to help my child with Grade 7/8/9 Maths CBC
   - what happens when a student misses Maths topics in Junior School
   - how to track my child's Maths progress at home Kenya
   - CBC Junior School Maths topics (integers, fractions, decimals, ratio, powers/roots, whole numbers)
   - how to prepare for KJSEA Maths (only mention once accurately verified against current curriculum positioning — ask the user before claiming exam prep)

**AI Search / GEO (Generative Engine Optimization) principles to bake into every phase:**
- **Server-readable HTML:** Crawlers must see real headings, body copy, FAQs, and JSON-LD **without running JavaScript**.
- **Answer-first structure:** Lead sections and blog posts with a clear 1–2 sentence direct answer before elaborating (AI Overviews and Perplexity quote crisp, self-contained definitions and lists).
- **Entity consistency:** Use the exact name `"Gradia Minds"`, URL `https://gradiaminds.co.ke`, email `info@gradiaminds.co.ke`, and location/curriculum `"Kenya"`, `"CBC (Competency-Based Curriculum)"`, `"Grades 7, 8, and 9 Maths"` consistently across `<title>`, copy, `llms.txt`, and JSON-LD.
- **Fact density over fluff:** Cite real product facts (short screens, one idea at a time, quick check between screens, weekly Monday–Sunday report in English & Kiswahili, 3-day free trial, M-Pesa payments, Kenya Data Protection Act 2019 privacy notice).
- **Clean machine-readable files:** `sitemap.xml`, `robots.txt`, `llms.txt`, and valid `schema.org` JSON-LD.

---

## Phase 1 — Technical Foundation (Crawlability, Head Defaults & Social Previews)

**Goal:** Every bot and browser gets valid baseline metadata, crawl rules, sitemap, AI summary file, and rich WhatsApp/social link previews.

**Tasks:**
1. Create **`frontend/public/robots.txt`**:
   - Allow `/` for standard search engines and AI search crawlers (`Googlebot`, `Bingbot`, `OAI-SearchBot`, `GPTBot`, `ClaudeBot`, `PerplexityBot`, `Applebot`, `WhatsApp`, `facebookexternalhit`).
   - Disallow private app paths: `/admin`, `/parent`, `/learner`, `/profiles`, `/subscription-required`, `/api/`.
   - Declare `Sitemap: https://gradiaminds.co.ke/sitemap.xml`.
   - *(Note: Ask the user once if they want AI training crawlers like `GPTBot` / `ClaudeBot` allowed for maximum AI visibility, or only search crawlers like `OAI-SearchBot` / `PerplexityBot`. Default recommendation: allow them so Gradia Minds appears in AI answers.)*
2. Create **`frontend/public/llms.txt`** (concise Markdown overview following the `llms.txt` convention):
   - Brand name, one-line summary, what is open today (Grades 7–9 CBC Maths in Kenya), how lessons work, weekly parent report (English & Kiswahili), 3-day free trial & M-Pesa billing, privacy (Kenya Data Protection Act 2019), contact email, and links to `/`, `/about`, `/blog`, each blog post, and `/privacy`.
3. Create **`frontend/public/site.webmanifest`** (PWA/brand identity metadata referencing existing `/brand/favicon-192.png` and `/brand/favicon-512.png`, `#05BE55` theme color, `en-KE`).
4. Create a crisp **`1200x630` Open Graph image** at `frontend/public/brand/og-gradia-minds.png` (check if existing assets or image generation is best; must look great inside WhatsApp previews since Kenyan parents share links on WhatsApp heavily!).
5. Upgrade **`frontend/index.html`**:
   - `<html lang="en-KE">`
   - Strong default `<title>`: `Gradia Minds — CBC Maths Learning for Grades 7–9 in Kenya`
   - Compelling meta description (150–160 chars) covering CBC Maths, Grades 7–9, step-by-step lessons, weekly parent report (English/Kiswahili), and 3-day free trial.
   - `<link rel="canonical" href="https://gradiaminds.co.ke/" />`
   - `<link rel="manifest" href="/site.webmanifest" />`
   - Open Graph (`og:type`, `og:site_name`, `og:locale` = `en_KE`, `og:title`, `og:description`, `og:url`, `og:image`, `og:image:width`, `og:image:height`, `og:image:alt`)
   - Twitter Card (`twitter:card` = `summary_large_image`, `twitter:title`, `twitter:description`, `twitter:image`)
   - Default `<meta name="robots" content="index, follow" />`
   - Verify font preloads (`/fonts/...`) stay clean and no render-blocking scripts are added.
6. Build a **sitemap generator script** (`frontend/scripts/generate-sitemap.mjs`) wired into `frontend/package.json` (`prebuild` or part of `npm run build`) that reads blog slugs/dates from `frontend/src/pages/landing/gradia/posts.ts` (or a shared JSON/TS list) and writes `frontend/public/sitemap.xml` with `<loc>`, `<lastmod>`, `<changefreq>`, and `<priority>` for `/`, `/about`, `/blog`, every `/blog/:slug`, and `/privacy`.
7. Add **Nginx canonicalization notes/config** (in a short snippet saved under `docs/nginx-seo-snippet.conf` or `docs/`):
   - 301 redirect `https://www.gradiaminds.co.ke` → `https://gradiaminds.co.ke$request_uri`
   - Explicit `Cache-Control` for `/sitemap.xml`, `/robots.txt`, `/llms.txt` (short TTL, e.g. `1h`)
   - Confirm gzip/brotli compression is enabled in Nginx for text, HTML, CSS, JS, SVG, XML, JSON
   - Confirm `/api/` returns `X-Robots-Tag: noindex`

**Verification:**
- `npm run build` inside `frontend/` succeeds and outputs `dist/robots.txt`, `dist/sitemap.xml`, `dist/llms.txt`, `dist/site.webmanifest`, `dist/brand/og-gradia-minds.png`.
- All URLs in `sitemap.xml` use `https://gradiaminds.co.ke` (zero `localhost`, zero private routes, valid XML).

---

## Phase 2 — Per-Route Metadata & `noindex` Protection

**Goal:** Every route sets its own unique `<title>`, `<meta name="description">`, canonical URL, OG/Twitter tags, and `robots` directive cleanly without adding heavy runtime bloat.

**Tasks:**
1. Create a lightweight, dependency-free **`usePageMeta` hook** (or `<PageMeta />` component) at `frontend/src/components/seo/PageMeta.tsx` (no `react-helmet-async` peer-dependency conflicts with React 19!). It should manage:
   - `document.title`
   - `<meta name="description">`
   - `<link rel="canonical">`
   - `<meta name="robots">` (`index, follow` for public pages; `noindex, nofollow` for private/auth pages)
   - `og:*` and `twitter:*` tags
   - Optional route-scoped `<script type="application/ld+json">` tag (cleaned up on unmount so schemas never duplicate across client-side navigations!)
2. Centralize SEO copy & route config in `frontend/src/lib/seoConfig.ts` (unique titles <= 60 chars, descriptions 140–160 chars, exact canonical paths):
   - `/` (`Gradia Minds — CBC Maths Learning for Grades 7–9 in Kenya`)
   - `/about` (`About Gradia Minds — How Our CBC Maths Platform Works`)
   - `/blog` (`Gradia Minds Blog — Guides for Kenyan Parents & Learners`)
   - `/blog/:slug` (dynamic per post from `posts.ts`)
   - `/privacy` (`Privacy Notice — Gradia Minds Kenya (KDPA 2019)`)
   - Private routes (`/login*`, `/signup`, `/profiles`, `/parent/*`, `/learner/*`, `/admin/*`, `/subscription-required`): `noindex, nofollow`.
3. Attach `<PageMeta />` to `GradiaLanding.tsx`, `About.tsx`, `Blog.tsx`, `BlogPost.tsx`, `Privacy.tsx`, and a single wrapper/effect for private routes (e.g. inside `ProtectedRoute`, `AccountRoute`, and auth pages in `App.tsx`).

**Verification:**
- `tsc && vite build` passes with zero errors.
- Navigating between `/`, `/about`, `/blog`, `/blog/...`, `/privacy`, and `/login` updates `<title>`, canonical, description, and `robots` tag cleanly with zero duplicate `<script type="application/ld+json">` elements.

---

## Phase 3 — Structured Data (JSON-LD) for Google Rich Results & AI Overviews

**Goal:** Give Google, Bing, and AI answer engines unambiguous structured facts about Gradia Minds.

**Tasks:**
1. Add global **site-level JSON-LD** on `/` (and shared helper builders in `frontend/src/lib/seoSchema.ts`):
   - `EducationalOrganization` (name: `Gradia Minds`, url: `https://gradiaminds.co.ke`, logo: `https://gradiaminds.co.ke/brand/favicon-512.png`, email: `info@gradiaminds.co.ke`, areaServed: `Kenya`, `sameAs`: only real social/profile URLs provided by the user)
   - `WebSite` (name, url, inLanguage: `en-KE`)
   - `SoftwareApplication` / `WebApplication` (name: `Gradia Minds`, applicationCategory: `EducationalApplication`, operatingSystem: `Web`, audience: Kenyan Junior School learners Grades 7–9 & parents — **do NOT include `aggregateRating` or fake reviews**; only include `offers` with real live KES prices supplied by the user!)
2. Add **`FAQPage` JSON-LD** on `/` generated **directly from the same `QUESTIONS` array** rendered in `frontend/src/pages/landing/gradia/Faq.tsx` (single source of truth so visible FAQ text and schema never drift!).
3. Add **`BlogPosting` + `BreadcrumbList` JSON-LD** on every `/blog/:slug` page (headline, description, datePublished, dateModified, author: `Gradia Minds Editorial Team` or real author name supplied by user, publisher, image, mainEntityOfPage, inLanguage: `en-KE`).
4. Add **`BreadcrumbList` JSON-LD** on `/about`, `/blog`, and `/privacy`.
5. Validate every schema builder output programmatically in a small test script (valid JSON, required schema.org fields present, no `undefined` values, no fake ratings).

**Verification:**
- Inspect rendered `<script type="application/ld+json">` on `/`, `/about`, `/blog`, and one `/blog/:slug`.
- Pass schema validation check (and note live Google Rich Results Test check for Phase 7).

---

## Phase 4 — Static Pre-Rendering (Critical for SPA + AI Crawlers!)

**Goal:** Make sure `curl https://gradiaminds.co.ke/`, `/about`, `/blog`, `/blog/:slug`, and `/privacy` return **real HTML containing the route's `<title>`, meta tags, canonical, OG tags, JSON-LD, headings, body copy, and internal links** — **without executing JavaScript**.

*(This is the single highest-impact technical change for WhatsApp previews, Google indexing speed, and AI Overviews / ChatGPT / Perplexity citations.)*

**Tasks:**
1. Add a lightweight Node post-build script `frontend/scripts/prerender.mjs` (choose the most reliable option for this Vite 7 + React 19 setup: either React `renderToStaticMarkup` / SSR entry or Playwright/Puppeteer if already installed — prefer a **zero-browser, fast Node build step** that works cleanly on the Contabo VPS without installing Chromium!).
   - *Cleanest VPS-safe approach:* generate per-route `dist/<route>/index.html` files by injecting:
     - exact per-route `<title>`, meta description, canonical, `robots`, OG/Twitter tags, and JSON-LD into `<head>`, AND
     - semantic `<noscript>` / initial SSR-safe HTML content inside `<div id="app">...</div>` (replaced cleanly when React mounts via `createRoot(...).render(...)`, keeping visual appearance identical and eliminating FOUC!).
     - Even better, if the public landing/about/blog/privacy components render cleanly with `vite build --ssr` + `renderToString`, use real React SSR static HTML for those 5+ routes! (Keep animations/`window` usage guarded behind `useEffect` / `typeof window !== 'undefined'`.)
2. Run prerendering automatically as part of `frontend/package.json` `build` script (`tsc && vite build && node scripts/generate-sitemap.mjs && node scripts/prerender.mjs` — note: sitemap before prerender or both after `vite build`).
3. Confirm Nginx serves pre-rendered files properly (`try_files $uri $uri/index.html /index.html;` in `/etc/nginx/sites-available/gradiaminds` so `/about` serves `dist/about/index.html` before falling back to SPA `dist/index.html`!).

**Verification:**
- Run `npm run build` inside `frontend/`.
- Check `dist/index.html`, `dist/about/index.html`, `dist/blog/index.html`, `dist/blog/how-a-gradia-lesson-works/index.html`, and `dist/privacy/index.html` directly — confirm each has its own `<title>`, canonical, OG tags, JSON-LD, and readable `<h1>` + body text inside `<div id="app">`.
- Confirm React hydrates/mounts smoothly with zero console errors or blank flashes.

---

## Phase 5 — On-Page Content, Semantic HTML & Blog SEO Expansion

**Goal:** Turn public pages and the blog into authoritative, parent-friendly, AI-citable resources for Kenyan CBC Junior School Maths.

**Tasks:**
1. **Semantic HTML & accessibility audit** on `/`, `/about`, `/blog`, `/blog/:slug`, `/privacy`:
   - Exactly **one `<h1>`** per page, logical `<h2>` → `<h3>` hierarchy (no skipped heading levels).
   - Meaningful `alt` text on every content image/illustration (empty `alt=""` on purely decorative icons).
   - Proper `<main>`, `<article>`, `<nav aria-label="...">`, `<header>`, `<footer>`, `<time dateTime="...">`.
   - Ensure internal links use descriptive anchor text (e.g., `"Read how a Gradia Maths lesson works"` instead of `"Click here"`).
2. **Strengthen `posts.ts` data model**:
   - Add `publishedAt`, `updatedAt`, `category`, `author`, `keywords` (internal/meta use), and optional `faq` / `takeaways` fields.
   - Update `BlogPost.tsx` to display publication/updated date (`<time>`), reading time, breadcrumb links (`Home / Blog / Post`), a concise **Key takeaway** summary box (AI Overview magnet!), related posts, and a subtle CTA to `/signup` (`Start the 3-day free trial`).
3. **Expand existing 3 blog posts** (keep honest, clear, practical, Kenyan context — no fluff) and propose **5–8 new high-intent pillar articles** for user approval before writing, such as:
   - *Complete Guide to Grade 7 CBC Maths Topics in Kenya (What Your Child Learns Term by Term)*
   - *Grade 8 & Grade 9 CBC Maths: Common Gaps and How to Catch Them Early*
   - *How to Help Your Child With Fractions, Decimals & Ratios at Home (Even If You Forgot Maths)*
   - *How to Track Your Child's Maths Progress in 5 Minutes a Week*
   - *Why Starting From the First Missed Topic Beats Endless Past Papers*
   - *CBC Junior School Maths in Kenya: A Parent's Plain-English Guide*
   - *Paying for Online Learning With M-Pesa: Simple Weekly & Monthly Family Plans*
4. **Expand `Faq.tsx`** (with user approval) with 3–5 high-value parent questions:
   - How much does Gradia Minds cost & can I pay with M-Pesa?
   - Is there a free trial? (3-day free trial, up to 6 children)
   - Can multiple children use one parent account?
   - What languages are the weekly parent reports in? (English & Kiswahili)
   - How is my child's data protected? (Kenya Data Protection Act 2019, links to `/privacy`)
5. **Internal linking:** Link `/` → `/about`, `/blog`, and `/privacy`; link `/about` → relevant blog guides; link blog posts → each other + `/` + `/signup`.

**Verification:**
- `npm run build` succeeds, sitemap automatically includes all new posts, prerender produces full HTML for every new post, and heading/alt/link audit passes cleanly.

---

## Phase 6 — Core Web Vitals, Mobile Performance & Local Trust Signals

**Goal:** Fast loading on Kenyan 3G/4G Android phones (Core Web Vitals directly affect Google rankings and parent conversion).

**Tasks:**
1. Check `frontend/dist/assets/` bundle sizes after build:
   - Confirm public landing routes (`/`, `/about`, `/blog`, `/privacy`) **do not** eagerly pull heavy app-only chunks (`recharts`, `katex`, `lottie-react`, admin pages, lesson player data) if unnecessary — lazy-load heavy routes if they leak into the initial landing bundle!
2. Audit images and fonts:
   - Compress/resize large PNGs in `frontend/public/brand/` and `frontend/public/illustrations/` where safe (keep crisp SVGs as SVGs).
   - Ensure `font-display: swap` on all `@font-face` rules and preload only the 2–3 critical above-the-fold fonts.
   - Ensure images have explicit `width` / `height` or aspect ratios to prevent CLS (Cumulative Layout Shift).
3. Verify Nginx serves compressed responses (`gzip` / `brotli`) and immutable caching on `/assets/`.
4. Verify mobile usability at `360px` and `390px` viewports (no horizontal scroll, legible body font >= 16px, tap targets >= 44px).
5. Note key E-E-A-T / trust improvements (ask user before adding external links): real social profiles (WhatsApp channel, Instagram, TikTok, YouTube, LinkedIn), founder/team bio on `/about`, and consistent Nairobi/Kenya contact details.

**Verification:**
- Report before/after landing JS bundle size, Lighthouse mobile checks (if available), and any remaining large assets.

---

## Phase 7 — Post-Implementation Dashboard & Operations Guide (REQUIRED DELIVERABLE)

**Goal:** Give the user a crystal-clear, beginner-friendly step-by-step manual for every external SEO, analytics, and AI-visibility dashboard **after** Phases 1–6 are live on `https://gradiaminds.co.ke`.

**Required deliverable:** Create **`docs/seo-dashboards-guide.md`** covering:
1. **Google Search Console (`https://search.google.com/search-console`)**:
   - Which property type to pick (**Domain property** `gradiaminds.co.ke` via DNS TXT record in Truehost/Cloudflare — recommended so it tracks `http`/`https`/`www`/non-www together).
   - How to verify ownership step by step.
   - How to submit `https://gradiaminds.co.ke/sitemap.xml`.
   - How to use **URL Inspection → Request Indexing** for `/`, `/about`, `/blog`, and key posts.
   - Which reports to check weekly/monthly: **Performance** (queries, CTR, average position, Kenya country filter), **Pages / Indexing** (fixing `404`, `Soft 404`, `Discovered - currently not indexed`), **Enhancements / Rich Results** (FAQ, Breadcrumbs, Article), **Core Web Vitals**, and **Links**.
2. **Bing Webmaster Tools (`https://www.bing.com/webmasters`)** *(powers Bing Search, Microsoft Copilot, and helps ChatGPT Search discovery!)*:
   - One-click **Import from Google Search Console** setup.
   - Submitting `sitemap.xml` and checking **IndexNow** (optional instant indexing ping when new blog posts publish).
3. **Google Analytics 4 (or privacy-friendly alternative like Plausible / Umami)**:
   - How to create a GA4 property (note Kenya Data Protection Act 2019 privacy notice / consent implications if tracking cookies are added!), configure events (`signup_start`, `signup_complete`, `trial_activated`, `plan_selected`, `mpesa_payment_success`), and link GA4 ↔ Search Console.
4. **Google Business Profile** *(optional if Gradia Minds has a Nairobi office or verified service area)*:
   - How to set up, category suggestions, link to `https://gradiaminds.co.ke`.
5. **Social Preview & Structured Data Testing Tools**:
   - Google **Rich Results Test** (`https://search.google.com/test/rich-results`)
   - **Schema Markup Validator** (`https://validator.schema.org`)
   - **WhatsApp / OpenGraph preview check** (exact steps + how to bust cached previews)
   - **PageSpeed Insights** (`https://pagespeed.web.dev`) — mobile target metrics (`LCP < 2.5s`, `INP < 200ms`, `CLS < 0.1`)
6. **AI Overview & LLM Visibility Monitoring**:
   - Exact test prompts to run monthly on **Google (AI Overview)**, **ChatGPT Search**, **Perplexity**, and **Microsoft Copilot** (e.g., *"best CBC Maths app for Grade 7 in Kenya"*, *"online maths lessons Grade 8 Kenya M-Pesa"*) and how to track whether `gradiaminds.co.ke` is cited accurately.
   - How to update `llms.txt` and `sitemap.xml` whenever a new subject or grade launches.
7. **Monthly SEO Maintenance Checklist** (15-minute routine for the founder):
   - What to check on the 1st of every month, how to publish a new blog post cleanly, and when to request re-indexing.

---

## 3. Suggested Next Command

When ready to begin next week, tell the AI model:

> **"Read `seo.md` and start Phase 1. Pause after Phase 1 verification so I can review before Phase 2."**
