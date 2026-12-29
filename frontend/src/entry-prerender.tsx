import { renderToString } from 'react-dom/server'
import { Route, Routes, StaticRouter } from 'react-router-dom'
import {
  buildCanonicalUrl,
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  getBlogPostSeo,
  SEO_ROUTES,
  type JsonLdObject,
  type SeoMeta,
} from '@/lib/seoConfig'
import {
  buildBlogPostingSchema,
  buildBreadcrumbListSchema,
  buildHomeSchemas,
} from '@/lib/seoSchema'
import { About } from '@/pages/landing/gradia/About'
import { Blog } from '@/pages/landing/gradia/Blog'
import { BlogPost } from '@/pages/landing/gradia/BlogPost'
import { FAQ_QUESTIONS } from '@/pages/landing/gradia/Faq'
import { GradiaLanding } from '@/pages/landing/gradia/GradiaLanding'
import { POSTS } from '@/pages/landing/gradia/posts'
import { Privacy } from '@/pages/legal/Privacy'

export interface PrerenderResult {
  html: string
  meta: SeoMeta
  canonicalUrl: string
  ogImage: string
  ogImageAlt: string
  jsonLd: JsonLdObject[]
}

export function getPrerenderRoutes(): string[] {
  return ['/', '/about', '/blog', '/privacy', ...POSTS.map((p) => `/blog/${p.slug}`)]
}

function getRouteSeo(url: string): { meta: SeoMeta; jsonLd: JsonLdObject[] } {
  if (url === '/') {
    return {
      meta: SEO_ROUTES.home,
      jsonLd: buildHomeSchemas(FAQ_QUESTIONS),
    }
  }
  if (url === '/about') {
    return {
      meta: SEO_ROUTES.about,
      jsonLd: [
        buildBreadcrumbListSchema([
          { name: 'Home', path: '/' },
          { name: 'About', path: '/about' },
        ]),
      ],
    }
  }
  if (url === '/blog') {
    return {
      meta: SEO_ROUTES.blog,
      jsonLd: [
        buildBreadcrumbListSchema([
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
        ]),
      ],
    }
  }
  if (url === '/privacy') {
    return {
      meta: SEO_ROUTES.privacy,
      jsonLd: [
        buildBreadcrumbListSchema([
          { name: 'Home', path: '/' },
          { name: 'Privacy', path: '/privacy' },
        ]),
      ],
    }
  }
  if (url.startsWith('/blog/')) {
    const slug = url.slice('/blog/'.length)
    const post = POSTS.find((p) => p.slug === slug)
    if (!post) throw new Error(`Unknown blog post slug for prerender: ${slug}`)
    return {
      meta: getBlogPostSeo(post),
      jsonLd: [
        buildBlogPostingSchema(post),
        buildBreadcrumbListSchema([
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
          { name: post.title, path: `/blog/${post.slug}` },
        ]),
      ],
    }
  }
  throw new Error(`Unsupported prerender route: ${url}`)
}

export function renderRoute(url: string): PrerenderResult {
  const { meta, jsonLd } = getRouteSeo(url)
  const html = renderToString(
    <StaticRouter location={url}>
      <Routes>
        <Route path="/" element={<GradiaLanding />} />
        <Route path="/about" element={<About />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="/privacy" element={<Privacy />} />
      </Routes>
    </StaticRouter>,
  )

  return {
    html,
    meta,
    canonicalUrl: buildCanonicalUrl(meta.path ?? url),
    ogImage: meta.ogImage ?? DEFAULT_OG_IMAGE,
    ogImageAlt: meta.ogImageAlt ?? DEFAULT_OG_IMAGE_ALT,
    jsonLd,
  }
}
