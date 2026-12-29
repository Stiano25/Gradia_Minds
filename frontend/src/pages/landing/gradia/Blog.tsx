import { Link } from 'react-router-dom'
import { PageMeta } from '@/components/seo/PageMeta'
import { SEO_ROUTES } from '@/lib/seoConfig'
import { buildBreadcrumbListSchema } from '@/lib/seoSchema'
import { POSTS } from './posts'
import { SitePage } from './SitePage'

const BLOG_JSON_LD = buildBreadcrumbListSchema([
  { name: 'Home', path: '/' },
  { name: 'Blog', path: '/blog' },
])

export function Blog() {
  return (
    <SitePage>
      <PageMeta {...SEO_ROUTES.blog} jsonLd={BLOG_JSON_LD} />
      <section className="pg-top">
        <h1>Blog</h1>
        <p className="lead">How Gradia works, written plainly for parents and learners.</p>
      </section>
      <ul className="posts">
        {POSTS.map((p) => (
          <li key={p.slug}>
            <Link to={`/blog/${p.slug}`}>
              <h2>{p.title}</h2>
              <p>{p.summary}</p>
              <span className="mins">{p.minutes} min read</span>
            </Link>
          </li>
        ))}
      </ul>
    </SitePage>
  )
}
