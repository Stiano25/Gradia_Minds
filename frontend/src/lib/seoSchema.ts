import {
  buildCanonicalUrl,
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
  type JsonLdObject,
} from './seoConfig'
import { CONTACT_EMAIL } from '@/pages/landing/gradia/nav'
import type { Post } from '@/pages/landing/gradia/posts'

const ORGANIZATION_ID = `${SITE_URL}/#organization`
const WEBSITE_ID = `${SITE_URL}/#website`
const LOGO_URL = `${SITE_URL}/brand/favicon-512.png`

export interface BreadcrumbItem {
  name: string
  path: string
}

export interface FaqEntry {
  q: string
  a: string
}

export interface PostWithDates extends Post {
  publishedAt?: string
  updatedAt?: string
  author?: string
}

/** Removes any keys whose value is undefined so JSON-LD never leaks empty/undefined fields. */
function clean<T extends JsonLdObject>(obj: T): T {
  const out: JsonLdObject = {}
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined) continue
    out[k] = v
  }
  return out as T
}

export function buildEducationalOrganizationSchema(): JsonLdObject {
  return clean({
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    '@id': ORGANIZATION_ID,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: {
      '@type': 'ImageObject',
      url: LOGO_URL,
      width: 512,
      height: 512,
    },
    email: CONTACT_EMAIL,
    description:
      'Adaptive CBC Maths learning platform for Junior School learners in Kenya (Grades 7, 8, and 9), with weekly progress reports for parents.',
    areaServed: {
      '@type': 'Country',
      name: 'Kenya',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: CONTACT_EMAIL,
      areaServed: 'KE',
      availableLanguage: ['en', 'sw'],
    },
  })
}

export function buildWebSiteSchema(): JsonLdObject {
  return clean({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    inLanguage: 'en-KE',
    publisher: {
      '@id': ORGANIZATION_ID,
    },
  })
}

export function buildWebApplicationSchema(): JsonLdObject {
  // Intentionally omits aggregateRating, reviews, and offers until real verified values are supplied.
  return clean({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Web',
    inLanguage: 'en-KE',
    description:
      'Step-by-step CBC Maths lessons for Grades 7, 8, and 9 in Kenya, with quick check questions and weekly parent progress reports in English and Kiswahili.',
    provider: {
      '@id': ORGANIZATION_ID,
    },
    audience: {
      '@type': 'EducationalAudience',
      educationalRole: ['student', 'parent'],
      audienceType: 'Kenyan Junior School learners (Grades 7, 8, and 9) and parents',
    },
    availableLanguage: ['en', 'sw'],
  })
}

export function buildFaqPageSchema(questions: readonly FaqEntry[]): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  }
}

export function buildBreadcrumbListSchema(items: readonly BreadcrumbItem[]): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path),
    })),
  }
}

export function buildBlogPostingSchema(post: PostWithDates): JsonLdObject {
  const url = buildCanonicalUrl(`/blog/${post.slug}`)
  return clean({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.summary,
    image: DEFAULT_OG_IMAGE,
    inLanguage: 'en-KE',
    url,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    datePublished: post.publishedAt,
    dateModified: post.updatedAt ?? post.publishedAt,
    author: {
      '@type': 'Organization',
      name: post.author ?? `${SITE_NAME} Editorial Team`,
      url: `${SITE_URL}/about`,
    },
    publisher: {
      '@type': 'EducationalOrganization',
      '@id': ORGANIZATION_ID,
      name: SITE_NAME,
      logo: {
        '@type': 'ImageObject',
        url: LOGO_URL,
      },
    },
  })
}

export function buildHomeSchemas(faqQuestions: readonly FaqEntry[]): JsonLdObject[] {
  return [
    buildEducationalOrganizationSchema(),
    buildWebSiteSchema(),
    buildWebApplicationSchema(),
    buildFaqPageSchema(faqQuestions),
  ]
}
