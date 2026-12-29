import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const frontendDir = path.resolve(__dirname, '..')
const cacheDir = path.join(frontendDir, 'node_modules', '.cache')
fs.mkdirSync(cacheDir, { recursive: true })
const tmpOut = path.join(cacheDir, 'gradia-schema-validate.mjs')

const entrySource = `
export {
  buildEducationalOrganizationSchema,
  buildWebSiteSchema,
  buildWebApplicationSchema,
  buildFaqPageSchema,
  buildBreadcrumbListSchema,
  buildBlogPostingSchema,
  buildHomeSchemas,
} from './src/lib/seoSchema.ts'
export { FAQ_QUESTIONS } from './src/pages/landing/gradia/Faq.tsx'
export { POSTS } from './src/pages/landing/gradia/posts.ts'
`

await build({
  stdin: {
    contents: entrySource,
    resolveDir: frontendDir,
    loader: 'ts',
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: tmpOut,
  alias: {
    '@': path.join(frontendDir, 'src'),
  },
  external: ['react', 'react-dom', 'react/jsx-runtime'],
})

let mod
try {
  mod = await import(`${pathToFileURL(tmpOut).href}?t=${Date.now()}`)
} finally {
  fs.rmSync(tmpOut, { force: true })
}

function checkNoForbiddenOrUndefined(value, label) {
  const json = JSON.stringify(value)
  assert.ok(json && json.length > 2, `${label}: empty JSON`)
  assert.ok(!json.includes('undefined'), `${label}: contains undefined string`)
  assert.ok(!json.includes('aggregateRating'), `${label}: must not contain aggregateRating`)
  assert.ok(!json.includes('"review"'), `${label}: must not contain fabricated review`)
  assert.ok(!json.includes('"offers"'), `${label}: must not contain unverified offers`)
  assert.ok(!json.includes('localhost'), `${label}: contains localhost URL`)
  const parsed = JSON.parse(json)
  assert.equal(parsed['@context'], 'https://schema.org', `${label}: @context must be https://schema.org`)
  assert.ok(parsed['@type'], `${label}: missing @type`)
  return parsed
}

// Home schemas
const homeSchemas = mod.buildHomeSchemas(mod.FAQ_QUESTIONS)
assert.equal(homeSchemas.length, 4, 'Home should emit 4 JSON-LD blocks')

const org = checkNoForbiddenOrUndefined(homeSchemas[0], 'EducationalOrganization')
assert.equal(org['@type'], 'EducationalOrganization')
assert.equal(org.name, 'Gradia Minds')
assert.equal(org.url, 'https://gradiaminds.co.ke/')
assert.equal(org.email, 'info@gradiaminds.co.ke')

const site = checkNoForbiddenOrUndefined(homeSchemas[1], 'WebSite')
assert.equal(site['@type'], 'WebSite')
assert.equal(site.inLanguage, 'en-KE')

const app = checkNoForbiddenOrUndefined(homeSchemas[2], 'WebApplication')
assert.equal(app['@type'], 'WebApplication')
assert.equal(app.applicationCategory, 'EducationalApplication')

const faq = checkNoForbiddenOrUndefined(homeSchemas[3], 'FAQPage')
assert.equal(faq['@type'], 'FAQPage')
assert.equal(faq.mainEntity.length, mod.FAQ_QUESTIONS.length, 'FAQPage count must match visible FAQ_QUESTIONS')
for (const q of faq.mainEntity) {
  assert.equal(q['@type'], 'Question')
  assert.ok(q.name && q.acceptedAnswer?.text, 'Every FAQ item needs question and answer text')
}

// Static route breadcrumbs
for (const [label, pathVal] of [
  ['About', '/about'],
  ['Blog', '/blog'],
  ['Privacy', '/privacy'],
]) {
  const bc = checkNoForbiddenOrUndefined(
    mod.buildBreadcrumbListSchema([
      { name: 'Home', path: '/' },
      { name: label, path: pathVal },
    ]),
    `Breadcrumb:${label}`,
  )
  assert.equal(bc['@type'], 'BreadcrumbList')
  assert.equal(bc.itemListElement.length, 2)
  assert.equal(bc.itemListElement[1].position, 2)
}

// Blog posts
for (const post of mod.POSTS) {
  const bp = checkNoForbiddenOrUndefined(mod.buildBlogPostingSchema(post), `BlogPosting:${post.slug}`)
  assert.equal(bp['@type'], 'BlogPosting')
  assert.equal(bp.headline, post.title)
  assert.equal(bp.description, post.summary)
  assert.equal(bp.url, `https://gradiaminds.co.ke/blog/${post.slug}`)
  assert.equal(bp.inLanguage, 'en-KE')
  assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(bp.datePublished), `BlogPosting:${post.slug} missing valid datePublished`)
  assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(bp.dateModified), `BlogPosting:${post.slug} missing valid dateModified`)

  const bc = checkNoForbiddenOrUndefined(
    mod.buildBreadcrumbListSchema([
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
      { name: post.title, path: `/blog/${post.slug}` },
    ]),
    `Breadcrumb:Blog:${post.slug}`,
  )
  assert.equal(bc.itemListElement.length, 3)
}

console.log(`Schema validation PASSED: 4 home schemas (${faq.mainEntity.length} FAQs), 3 static breadcrumbs, ${mod.POSTS.length} BlogPosting + breadcrumb pairs.`)
