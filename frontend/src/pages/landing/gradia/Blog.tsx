import { Link } from 'react-router-dom'
import { PageMeta } from '@/components/seo/PageMeta'
import { SEO_ROUTES } from '@/lib/seoConfig'
import { POSTS } from './posts'
import { SitePage } from './SitePage'

export function Blog() {
  return (
    <SitePage>
      <PageMeta {...SEO_ROUTES.blog} />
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
