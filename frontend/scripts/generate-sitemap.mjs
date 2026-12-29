import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const SITE_URL = 'https://gradiaminds.co.ke'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const frontendDir = path.resolve(__dirname, '..')
const postsFile = path.join(frontendDir, 'src', 'pages', 'landing', 'gradia', 'posts.ts')
const outFile = path.join(frontendDir, 'public', 'sitemap.xml')

function formatDate(date) {
  return date.toISOString().slice(0, 10)
}

function fileMtimeDate(relativePath) {
  const fullPath = path.join(frontendDir, relativePath)
  if (!fs.existsSync(fullPath)) return formatDate(new Date())
  return formatDate(fs.statSync(fullPath).mtime)
}

function xmlEscape(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/**
 * Extracts blog post slugs and optional updatedAt/publishedAt dates directly from posts.ts
 * so the sitemap stays in sync with the single source of truth without external dependencies.
 */
function readBlogPosts() {
  const source = fs.readFileSync(postsFile, 'utf8')
  const fallbackDate = fileMtimeDate('src/pages/landing/gradia/posts.ts')
  const posts = []

  const slugRegex = /slug:\s*['"]([^'"]+)['"]/g
  const matches = [...source.matchAll(slugRegex)]

  for (let i = 0; i < matches.length; i++) {
    const start = matches[i].index ?? 0
    const end = i + 1 < matches.length ? (matches[i + 1].index ?? source.length) : source.length
    const chunk = source.slice(start, end)
    const slug = matches[i][1]
    const updatedMatch = chunk.match(/updatedAt:\s*['"](\d{4}-\d{2}-\d{2})['"]/)
    const publishedMatch = chunk.match(/publishedAt:\s*['"](\d{4}-\d{2}-\d{2})['"]/)
    const lastmod = updatedMatch?.[1] || publishedMatch?.[1] || fallbackDate
    posts.push({ slug, lastmod })
  }

  return posts
}

function buildSitemap() {
  const blogPosts = readBlogPosts()
  const latestPostDate = blogPosts.reduce((latest, p) => (p.lastmod > latest ? p.lastmod : latest), '2026-01-01')

  const staticRoutes = [
    {
      loc: `${SITE_URL}/`,
      lastmod: fileMtimeDate('src/pages/landing/gradia/GradiaLanding.tsx'),
      changefreq: 'weekly',
      priority: '1.0',
    },
    {
      loc: `${SITE_URL}/about`,
      lastmod: fileMtimeDate('src/pages/landing/gradia/About.tsx'),
      changefreq: 'monthly',
      priority: '0.8',
    },
    {
      loc: `${SITE_URL}/blog`,
      lastmod: latestPostDate,
      changefreq: 'weekly',
      priority: '0.8',
    },
    {
      loc: `${SITE_URL}/privacy`,
      lastmod: fileMtimeDate('src/pages/legal/Privacy.tsx'),
      changefreq: 'yearly',
      priority: '0.4',
    },
  ]

  const postRoutes = blogPosts.map((post) => ({
    loc: `${SITE_URL}/blog/${post.slug}`,
    lastmod: post.lastmod,
    changefreq: 'monthly',
    priority: '0.7',
  }))

  const urls = [...staticRoutes, ...postRoutes]

  const body = urls
    .map(
      (u) => `  <url>
    <loc>${xmlEscape(u.loc)}</loc>
    <lastmod>${xmlEscape(u.lastmod)}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
    )
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`
}

const xml = buildSitemap()
fs.mkdirSync(path.dirname(outFile), { recursive: true })
fs.writeFileSync(outFile, xml, 'utf8')
console.log(`Generated sitemap.xml with ${(xml.match(/<url>/g) || []).length} URLs at ${outFile}`)
