import { useEffect } from 'react'
import {
  buildCanonicalUrl,
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  DEFAULT_OG_IMAGE_HEIGHT,
  DEFAULT_OG_IMAGE_WIDTH,
  SITE_LOCALE,
  SITE_NAME,
  type SeoMeta,
} from '@/lib/seoConfig'

const JSONLD_ATTR = 'data-seo-jsonld'

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setCanonicalLink(href: string | undefined) {
  const existing = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null
  if (!href) {
    existing?.remove()
    return
  }
  if (existing) {
    existing.setAttribute('href', href)
  } else {
    const link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    link.setAttribute('href', href)
    document.head.appendChild(link)
  }
}

export function usePageMeta(meta: SeoMeta) {
  const {
    title,
    description,
    path,
    robots = 'index, follow',
    ogType = 'website',
    ogImage = DEFAULT_OG_IMAGE,
    ogImageAlt = DEFAULT_OG_IMAGE_ALT,
    jsonLd,
  } = meta

  const jsonLdSerialized = jsonLd ? JSON.stringify(jsonLd) : ''

  useEffect(() => {
    if (typeof document === 'undefined') return

    document.title = title

    const canonicalUrl = path ? buildCanonicalUrl(path) : undefined
    setCanonicalLink(canonicalUrl)

    setMetaTag('name', 'description', description)
    setMetaTag('name', 'robots', robots)

    // Open Graph
    setMetaTag('property', 'og:type', ogType)
    setMetaTag('property', 'og:site_name', SITE_NAME)
    setMetaTag('property', 'og:locale', SITE_LOCALE)
    setMetaTag('property', 'og:title', title)
    setMetaTag('property', 'og:description', description)
    setMetaTag('property', 'og:image', ogImage)
    setMetaTag('property', 'og:image:width', DEFAULT_OG_IMAGE_WIDTH)
    setMetaTag('property', 'og:image:height', DEFAULT_OG_IMAGE_HEIGHT)
    setMetaTag('property', 'og:image:alt', ogImageAlt)
    if (canonicalUrl) {
      setMetaTag('property', 'og:url', canonicalUrl)
    } else {
      document.head.querySelector('meta[property="og:url"]')?.remove()
    }

    // Twitter / X Card
    setMetaTag('name', 'twitter:card', 'summary_large_image')
    setMetaTag('name', 'twitter:title', title)
    setMetaTag('name', 'twitter:description', description)
    setMetaTag('name', 'twitter:image', ogImage)
    setMetaTag('name', 'twitter:image:alt', ogImageAlt)

    // Route-scoped JSON-LD (always replace & clean up on unmount so schemas never duplicate)
    document.head.querySelectorAll(`script[${JSONLD_ATTR}="true"]`).forEach((node) => node.remove())
    const scripts: HTMLScriptElement[] = []
    if (jsonLdSerialized) {
      const parsed = JSON.parse(jsonLdSerialized)
      const items = Array.isArray(parsed) ? parsed : [parsed]
      for (const item of items) {
        const script = document.createElement('script')
        script.type = 'application/ld+json'
        script.setAttribute(JSONLD_ATTR, 'true')
        script.textContent = JSON.stringify(item)
        document.head.appendChild(script)
        scripts.push(script)
      }
    }

    return () => {
      scripts.forEach((script) => script.remove())
    }
  }, [title, description, path, robots, ogType, ogImage, ogImageAlt, jsonLdSerialized])
}

export function PageMeta(props: SeoMeta) {
  usePageMeta(props)
  return null
}
