import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import react from '@vitejs/plugin-react'
import { build } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const frontendDir = path.resolve(__dirname, '..')
const distDir = path.join(frontendDir, 'dist')
const ssrOutDir = path.join(frontendDir, 'node_modules', '.cache', 'prerender-ssr')
const templatePath = path.join(distDir, 'index.html')

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function escapeText(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function replaceOrThrow(html, pattern, replacement, label) {
  assert.ok(pattern.test(html), `Template missing expected pattern for ${label}`)
  return html.replace(pattern, () => replacement)
}

function injectHeadAndBody(template, result, route) {
  const { html: appHtml, meta, canonicalUrl, ogImage, ogImageAlt, jsonLd } = result
  let out = template

  // Title
  out = replaceOrThrow(out, /<title>[\s\S]*?<\/title>/, `<title>${escapeText(meta.title)}</title>`, 'title')

  // Core meta & canonical
  out = replaceOrThrow(
    out,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`,
    'meta description',
  )
  out = replaceOrThrow(
    out,
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/,
    `<meta name="robots" content="${escapeAttr(meta.robots ?? 'index, follow')}" />`,
    'meta robots',
  )
  out = replaceOrThrow(
    out,
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`,
    'canonical link',
  )

  // Open Graph
  out = replaceOrThrow(
    out,
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:type" content="${escapeAttr(meta.ogType ?? 'website')}" />`,
    'og:type',
  )
  out = replaceOrThrow(
    out,
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`,
    'og:title',
  )
  out = replaceOrThrow(
    out,
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`,
    'og:description',
  )
  out = replaceOrThrow(
    out,
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`,
    'og:url',
  )
  out = replaceOrThrow(
    out,
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:image" content="${escapeAttr(ogImage)}" />`,
    'og:image',
  )
  out = replaceOrThrow(
    out,
    /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:image:alt" content="${escapeAttr(ogImageAlt)}" />`,
    'og:image:alt',
  )

  // Twitter / X Card
  out = replaceOrThrow(
    out,
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`,
    'twitter:title',
  )
  out = replaceOrThrow(
    out,
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`,
    'twitter:description',
  )
  out = replaceOrThrow(
    out,
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:image" content="${escapeAttr(ogImage)}" />`,
    'twitter:image',
  )
  out = replaceOrThrow(
    out,
    /<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:image:alt" content="${escapeAttr(ogImageAlt)}" />`,
    'twitter:image:alt',
  )

  // Route-scoped JSON-LD (marked with data-seo-jsonld="true" so PageMeta replaces cleanly on client mount)
  const jsonLdTags = jsonLd
    .map(
      (obj) =>
        `    <script type="application/ld+json" data-seo-jsonld="true">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`,
    )
    .join('\n')
  out = replaceOrThrow(out, /<\/head>/, `${jsonLdTags}\n  </head>`, 'closing head')

  // Pre-rendered HTML inside #app
  // dist/index.html is also the server's fallback for /login, /learner and so on. Empty it there,
  // so those pages don't show the home page (with buttons that do nothing) while the app loads.
  const guard =
    route === '/'
      ? `<script>if(location.pathname!=='/')document.getElementById('app').innerHTML=''</script>`
      : ''
  out = replaceOrThrow(out, /<div id="app"><\/div>/, `<div id="app">${appHtml}</div>${guard}`, 'app root')

  return out
}

async function run() {
  assert.ok(fs.existsSync(templatePath), 'dist/index.html not found — run vite build first')
  const template = fs.readFileSync(templatePath, 'utf8')

  fs.rmSync(ssrOutDir, { recursive: true, force: true })

  // Keep a clean copy of the original SPA fallback shell for private routes if ever needed,
  // though createRoot replaces the pre-rendered #app cleanly on client boot.
  await build({
    root: frontendDir,
    configFile: false,
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.join(frontendDir, 'src'),
      },
    },
    logLevel: 'warn',
    build: {
      ssr: path.join(frontendDir, 'src', 'entry-prerender.tsx'),
      outDir: ssrOutDir,
      emptyOutDir: true,
      rollupOptions: {
        output: {
          entryFileNames: 'entry-prerender.mjs',
        },
      },
    },
  })

  try {
    const entryPath = path.join(ssrOutDir, 'entry-prerender.mjs')
    const mod = await import(`${pathToFileURL(entryPath).href}?t=${Date.now()}`)
    const routes = mod.getPrerenderRoutes()

    for (const route of routes) {
      const result = mod.renderRoute(route)
      const html = injectHeadAndBody(template, result, route)
      const outPath =
        route === '/'
          ? path.join(distDir, 'index.html')
          : path.join(distDir, route.replace(/^\/+/, ''), 'index.html')

      fs.mkdirSync(path.dirname(outPath), { recursive: true })
      fs.writeFileSync(outPath, html, 'utf8')
      console.log(`Prerendered ${route} -> ${path.relative(frontendDir, outPath)} (${html.length} bytes)`)
    }
  } finally {
    fs.rmSync(ssrOutDir, { recursive: true, force: true })
  }
}

run().catch((err) => {
  console.error('Prerender failed:', err)
  process.exit(1)
})
