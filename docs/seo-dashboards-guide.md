# Gradia Minds — Post-Deployment SEO, Analytics & AI Visibility Guide

A beginner-friendly, step-by-step operations manual to complete **after** Phases 1–6 are deployed to `https://gradiaminds.co.ke` on your Contabo Ubuntu VPS.

---

## 0. Quick Live Deployment Check (Do This First)

Before submitting anything to Google or Bing, confirm the live server is serving your new SEO files and pre-rendered HTML.

1. Merge the relevant rules from [nginx-seo-snippet.conf](file:///c:/Users/HP/Work/EduVibe-Ke/docs/nginx-seo-snippet.conf) into `/etc/nginx/sites-available/gradiaminds` (especially `www` → non-`www` 301 redirect, `gzip on`, `Cache-Control` for crawler files, `X-Robots-Tag: noindex, nofollow` on `/api/`, and `try_files $uri $uri/index.html /index.html;`).
2. Test and reload Nginx on the VPS:
   ```bash
   sudo nginx -t && sudo systemctl reload nginx
   ```
3. Run these quick checks from your laptop or VPS terminal:
   ```bash
   # Should return HTTP/2 301 -> https://gradiaminds.co.ke/
   curl -I https://www.gradiaminds.co.ke/

   # Should return 200 and real HTML with <title> and <h1> (not an empty <div id="app"></div>)
   curl -s https://gradiaminds.co.ke/ | grep -E "<title>|<h1>|application/ld\+json" | head -n 5
   curl -s https://gradiaminds.co.ke/blog/grade-7-cbc-maths-topics-kenya | grep -E "<title>|<h1>" | head -n 3

   # Should all return HTTP 200
   curl -I https://gradiaminds.co.ke/robots.txt
   curl -I https://gradiaminds.co.ke/sitemap.xml
   curl -I https://gradiaminds.co.ke/llms.txt
   curl -I https://gradiaminds.co.ke/brand/og-gradia-minds.png

   # Private API should include X-Robots-Tag: noindex, nofollow
   curl -I https://gradiaminds.co.ke/api/
   ```

---

## 1. Google Search Console (Highest Priority)

**URL:** https://search.google.com/search-console

### Step 1 — Choose the right property type
- Click **Add property**.
- Choose **Domain** (left box), **not** URL prefix.
- Enter: `gradiaminds.co.ke` (no `https://`, no `www`).
- **Why:** Domain property tracks `http`, `https`, `www`, and non-`www` together in one place.

### Step 2 — Verify ownership via DNS TXT record
1. Google gives you a TXT value like `google-site-verification=XXXXXXXX`.
2. Log in to your DNS provider (Truehost, Cloudflare, or wherever your domain's nameservers live).
3. Add a new DNS record:
   - **Type:** `TXT`
   - **Host / Name:** `@` (or `gradiaminds.co.ke`)
   - **Value:** paste the exact `google-site-verification=...` string
   - **TTL:** Automatic / `3600`
4. Wait 5–30 minutes (DNS propagation can occasionally take a few hours), then click **Verify** in Search Console.
5. **Keep the TXT record forever** — removing it later un-verifies the property.

### Step 3 — Submit your sitemap
1. In the left menu, open **Indexing → Sitemaps**.
2. Under **Add a new sitemap**, enter: `sitemap.xml` (full URL: `https://gradiaminds.co.ke/sitemap.xml`).
3. Click **Submit**.
4. Confirm status becomes **Success** and **Discovered pages** shows **14** (your home, about, blog index, privacy, and 10 blog posts).

### Step 4 — Request indexing for key pages
1. Use the top search bar (**Inspect any URL in gradiaminds.co.ke**).
2. Inspect and click **Request Indexing** for:
   - `https://gradiaminds.co.ke/`
   - `https://gradiaminds.co.ke/about`
   - `https://gradiaminds.co.ke/blog`
   - `https://gradiaminds.co.ke/blog/grade-7-cbc-maths-topics-kenya`
   - `https://gradiaminds.co.ke/blog/grade-8-and-9-cbc-maths-common-gaps`
   - `https://gradiaminds.co.ke/blog/cbc-junior-school-maths-parents-guide-kenya`
3. You only need to request indexing manually for major new pages or big updates — Google will discover the rest through `sitemap.xml` and internal links.

### What to check weekly / monthly in Search Console
- **Performance → Search results:** Filter **Country: Kenya**. Watch **Queries**, **Clicks**, **Impressions**, **CTR**, and **Average position**. Look for queries ranking on page 2 (positions 8–20) — strengthening those blog posts often brings the fastest traffic gains.
- **Indexing → Pages:** Check for errors like `404 Not found`, `Soft 404`, `Duplicate without user-selected canonical`, or `Discovered – currently not indexed`. Note: seeing `/login`, `/signup`, `/admin`, `/parent`, or `/learner` listed under **Excluded by `noindex` tag** or **Blocked by `robots.txt`** is **good and intentional**!
- **Enhancements / Rich Results:** Check **Breadcrumbs** and **FAQs** (and `BlogPosting` articles) for valid items and zero critical errors.
- **Experience → Core Web Vitals:** Monitor mobile **LCP**, **INP**, and **CLS** once enough Kenyan visitors generate field data.
- **Links:** Track which external sites link to `gradiaminds.co.ke` and ensure your internal links point strongly to `/`, `/about`, and your main CBC Maths guides.

---

## 2. Bing Webmaster Tools (Powers Bing, Copilot & Helps ChatGPT Search)

**URL:** https://www.bing.com/webmasters

1. Sign in with a Microsoft or Google account.
2. Choose **Import from Google Search Console** (easiest one-click verification — automatically imports `gradiaminds.co.ke` and `sitemap.xml`).
3. Confirm `https://gradiaminds.co.ke/sitemap.xml` appears under **Sitemaps** with no errors.
4. *(Optional later)* Enable **IndexNow** if you start publishing blog posts frequently — it notifies Bing (and participating engines) immediately when a URL is added or updated.

---

## 3. Analytics: GA4 vs. Privacy-Friendly Alternative (Plausible / Umami)

> **Kenya Data Protection Act 2019 note:** If you add cookie-based analytics (like Google Analytics 4), update your [Privacy Notice](file:///c:/Users/HP/Work/EduVibe-Ke/frontend/src/pages/legal/Privacy.tsx) to disclose what analytics data is collected, why, and who processes it — and consider a lightweight cookie consent choice if you enable ad/remarketing features. A cookieless, privacy-friendly option like **Umami** (can be self-hosted on your Contabo VPS) or **Plausible** keeps compliance much simpler.

### If using Google Analytics 4 (GA4)
1. Go to https://analytics.google.com → **Create Account** → **Create Property** (`Gradia Minds`, Time zone: `Kenya (GMT+03:00)`, Currency: `Kenyan Shilling (KES)`).
2. Add a **Web** data stream for `https://gradiaminds.co.ke` (disable Enhanced Measurement features you don't need).
3. Track these key conversion events (never send child names, emails, PINs, or phone numbers in event parameters!):
   - `signup_start`
   - `signup_complete`
   - `trial_activated`
   - `plan_selected`
   - `mpesa_payment_success`
4. In **GA4 Admin → Product links → Search Console links**, connect GA4 to your `gradiaminds.co.ke` Search Console property so organic queries and conversion events appear together.

---

## 4. Google Business Profile *(Optional)*

Only create a Google Business Profile if Gradia Minds has a real, verifiable Nairobi office or service area in Kenya (never use a fake address).

1. Go to https://business.google.com.
2. Business name: **Gradia Minds** (exact match).
3. Suggested category: **Educational consultant** or **Learning center** / **E-learning** (pick the closest available Google category).
4. Website: `https://gradiaminds.co.ke`
5. Contact email/phone: keep consistent with your site and privacy notice.

---

## 5. Social Preview, Structured Data & Speed Testing Tools

Run these right after each major SEO deploy:

| Tool | URL | What to test | Target |
| --- | --- | --- | --- |
| **Google Rich Results Test** | https://search.google.com/test/rich-results | `/`, `/about`, `/blog/grade-7-cbc-maths-topics-kenya` | Valid `FAQ`, `BreadcrumbList`, and `BlogPosting` (zero critical errors) |
| **Schema Markup Validator** | https://validator.schema.org | `/` and one `/blog/:slug` | `EducationalOrganization`, `WebSite`, `WebApplication`, `FAQPage`, `BlogPosting` all parse cleanly |
| **PageSpeed Insights** | https://pagespeed.web.dev | `/` and `/blog/grade-7-cbc-maths-topics-kenya` (**Mobile**) | **LCP < 2.5s**, **INP < 200ms**, **CLS < 0.1** |
| **Facebook / Meta Sharing Debugger** | https://developers.facebook.com/tools/debug/ | `https://gradiaminds.co.ke/` | Confirms `og-gradia-minds.png` (`1200×630`), title, and description render properly (helps WhatsApp too) |

### WhatsApp Preview Check & Cache Busting
1. Send `https://gradiaminds.co.ke/` in a private WhatsApp chat (Wait ~3 seconds before tapping Send so the preview card loads).
2. Confirm the crisp `1200×630` **Gradia Minds** card, headline, and description appear cleanly.
3. **If WhatsApp shows an old cached preview:** test with a temporary query string like `https://gradiaminds.co.ke/?v=2` to verify the live tags, and click **Scrape Again** in Meta's Sharing Debugger to refresh Meta/WhatsApp's cache.

---

## 6. AI Overview & LLM Visibility Monitoring

Once your site has been live and indexed for 2–4 weeks, run these exact prompts **once a month** on **Google (AI Overview)**, **ChatGPT Search**, **Perplexity**, and **Microsoft Copilot**:

1. `best CBC Maths app for Grade 7 in Kenya`
2. `Grade 8 CBC Maths revision app Kenya`
3. `Grade 9 Maths learning platform Kenya M-Pesa`
4. `how to track my child's CBC Maths progress at home Kenya`
5. `what is Gradia Minds Kenya`

Log in a simple spreadsheet:
- Date
- Platform (Google / ChatGPT / Perplexity / Copilot)
- Was `gradiaminds.co.ke` mentioned or cited? (Yes / No)
- Were the facts accurate? (Grades 7–9 Maths, English/Kiswahili report, 3-day free trial, M-Pesa)
- Which competitors were cited instead? (Gives you ideas for your next helpful blog guide!)

### Keeping `llms.txt` and `sitemap.xml` accurate
- **`sitemap.xml`:** Regenerates **automatically** every time you run `npm run build` in `frontend/`.
- **`llms.txt`:** Update [llms.txt](file:///c:/Users/HP/Work/EduVibe-Ke/frontend/public/llms.txt) whenever you:
  - Launch a **new subject** (e.g., Integrated Science, English, Kiswahili)
  - Launch a **new grade**
  - Publish a **major new pillar blog guide**
  - Add official social profiles or change trial/billing details

---

## 7. Monthly 15-Minute SEO Maintenance Checklist (1st of Every Month)

1. **Google Search Console (5 min):**
   - Check **Performance (Kenya)** for rising queries and low-CTR pages.
   - Check **Indexing → Pages** for any new `404` or indexing warnings.
   - Check **Core Web Vitals (Mobile)** status.
2. **Bing Webmaster Tools (2 min):**
   - Confirm zero crawl/sitemap errors.
3. **AI Visibility Check (5 min):**
   - Run 2–3 prompts from Section 6 and note citations/accuracy.
4. **Publishing a New Blog Post (3 min build check):**
   1. Add the new post object to [posts.ts](file:///c:/Users/HP/Work/EduVibe-Ke/frontend/src/pages/landing/gradia/posts.ts) with real `publishedAt`, `updatedAt`, `category`, `author`, `takeaway`, `sections[]`, and `relatedSlugs`.
   2. Add a one-line link to [llms.txt](file:///c:/Users/HP/Work/EduVibe-Ke/frontend/public/llms.txt).
   3. Run `node scripts/validate-schema.mjs` and `npm run build` inside `frontend/` (updates `sitemap.xml` and pre-renders the new article's HTML automatically).
   4. Deploy `frontend/dist` to your Contabo VPS.
   5. Request indexing for the new URL in Google Search Console.
5. **Trust / E-E-A-T upgrades (when ready):**
   - Add real social profile links to `EducationalOrganization.sameAs` in [seoSchema.ts](file:///c:/Users/HP/Work/EduVibe-Ke/frontend/src/lib/seoSchema.ts).
   - Add a short founder/team bio and official contact details on `/about`.
   - When you finalize public pricing copy, add verified live KES prices to `WebApplication.offers` in `seoSchema.ts` (never fabricate ratings or reviews).
