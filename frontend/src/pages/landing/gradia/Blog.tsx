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

function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number)
  if (!year || !month || !day) return iso
  return new Intl.DateTimeFormat('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(Date.UTC(year, month - 1, day)))
}

export function Blog() {
  return (
    <SitePage>
      <PageMeta {...SEO_ROUTES.blog} jsonLd={BLOG_JSON_LD} />
      <section className="pg-top">
        <h1>Blog</h1>
        <p className="lead">
          Plain-English guides for Kenyan parents and Junior School learners on CBC Maths, lessons, and weekly
          progress.
        </p>
      </section>
      <ul className="posts">
        {POSTS.map((p) => (
          <li key={p.slug}>
            <Link to={`/blog/${p.slug}`}>
              <span className="post-cat">{p.category}</span>
              <h2>{p.title}</h2>
              <p>{p.summary}</p>
              <span className="mins">
                <time dateTime={p.updatedAt}>{formatDate(p.updatedAt)}</time> · {p.minutes} min read
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </SitePage>
  )
}
