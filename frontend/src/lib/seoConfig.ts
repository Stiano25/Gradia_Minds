import type { Post } from '@/pages/landing/gradia/posts'

export const SITE_NAME = 'Gradia Minds'
export const SITE_URL = 'https://gradiaminds.co.ke'
export const DEFAULT_OG_IMAGE = `${SITE_URL}/brand/og-gradia-minds.png`
export const DEFAULT_OG_IMAGE_WIDTH = '1200'
export const DEFAULT_OG_IMAGE_HEIGHT = '630'
export const DEFAULT_OG_IMAGE_ALT = 'Gradia Minds — CBC Maths learning for Grades 7–9 in Kenya'
export const SITE_LOCALE = 'en_KE'

export type JsonLdObject = Record<string, unknown>

export interface SeoMeta {
  title: string
  description: string
  /** Canonical path starting with "/", e.g. "/about". Omit for noindex routes. */
  path?: string
  robots?: string
  ogType?: 'website' | 'article'
  ogImage?: string
  ogImageAlt?: string
  jsonLd?: JsonLdObject | JsonLdObject[]
}

export const SEO_ROUTES = {
  home: {
    title: 'Gradia Minds — CBC Maths Learning for Grades 7–9 in Kenya',
    description:
      'CBC Maths learning for Grades 7–9 in Kenya. Step-by-step lessons, weekly parent reports in English & Kiswahili, M-Pesa billing, and a 3-day free trial.',
    path: '/',
    robots: 'index, follow',
    ogType: 'website',
  },
  about: {
    title: 'About Gradia Minds — How Our CBC Maths Platform Works',
    description:
      'Learn how Gradia Minds teaches Grades 7–9 CBC Maths in Kenya with short step-by-step screens, quick checks, and weekly Monday–Sunday parent reports.',
    path: '/about',
    robots: 'index, follow',
    ogType: 'website',
  },
  blog: {
    title: 'Gradia Minds Blog — Guides for Kenyan Parents & Learners',
    description:
      'Plain-English guides for Kenyan parents and Junior School learners explaining how Gradia Minds Maths lessons, weekly reports, and topic catch-up work.',
    path: '/blog',
    robots: 'index, follow',
    ogType: 'website',
  },
  privacy: {
    title: 'Privacy Notice — Gradia Minds Kenya (KDPA 2019)',
    description:
      'Read what family and child data Gradia Minds collects under the Kenya Data Protection Act 2019, who can see it, and how to delete profiles or accounts.',
    path: '/privacy',
    robots: 'index, follow',
    ogType: 'website',
  },
  notFound: {
    title: 'Page Not Found — Gradia Minds',
    description: 'The page you requested could not be found on Gradia Minds.',
    robots: 'noindex, nofollow',
    ogType: 'website',
  },
} satisfies Record<string, SeoMeta>

export function buildCanonicalUrl(path: string): string {
  if (path === '/') return `${SITE_URL}/`
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${SITE_URL}${normalized.replace(/\/+$/, '')}`
}

export function getBlogPostSeo(post: Post): SeoMeta {
  const fullTitle = `${post.title} — Gradia Minds`
  const title = fullTitle.length <= 65 ? fullTitle : post.title
  const fallbackSuffix = ' Read how Gradia Minds supports Grades 7–9 CBC Maths learners and parents in Kenya.'
  const description =
    post.summary.length >= 110
      ? post.summary.slice(0, 160)
      : `${post.summary}${fallbackSuffix}`.slice(0, 160)

  return {
    title,
    description,
    path: `/blog/${post.slug}`,
    robots: 'index, follow',
    ogType: 'article',
  }
}

export const PRIVATE_ROUTE_PREFIXES = [
  '/login',
  '/signup',
  '/profiles',
  '/parent',
  '/learner',
  '/admin',
  '/subscription-required',
] as const

export function isPrivatePath(pathname: string): boolean {
  return PRIVATE_ROUTE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
}

export function getPrivateRouteSeo(pathname: string): SeoMeta {
  let label = 'Account'
  if (pathname.startsWith('/login')) label = 'Sign In'
  else if (pathname.startsWith('/signup')) label = 'Create a Parent Account'
  else if (pathname.startsWith('/profiles')) label = 'Choose Profile'
  else if (pathname.startsWith('/parent')) label = 'Parent Dashboard'
  else if (pathname.startsWith('/learner')) label = 'Learner Area'
  else if (pathname.startsWith('/admin')) label = 'Admin'
  else if (pathname.startsWith('/subscription-required')) label = 'Subscription Required'

  return {
    title: `${label} — Gradia Minds`,
    description: SEO_ROUTES.home.description,
    robots: 'noindex, nofollow',
    ogType: 'website',
  }
}
