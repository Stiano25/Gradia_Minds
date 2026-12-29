import { Link, Navigate, useParams } from 'react-router-dom'
import { PageMeta } from '@/components/seo/PageMeta'
import { getBlogPostSeo } from '@/lib/seoConfig'
import { buildBlogPostingSchema, buildBreadcrumbListSchema } from '@/lib/seoSchema'
import { POSTS } from './posts'
import { SitePage } from './SitePage'

function formatPostDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number)
  if (!year || !month || !day) return iso
  return new Intl.DateTimeFormat('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(Date.UTC(year, month - 1, day)))
}

export function BlogPost() {
  const { slug } = useParams()
  const i = POSTS.findIndex((p) => p.slug === slug)
  if (i < 0) return <Navigate to="/blog" replace />
  const post = POSTS[i]
  const next = POSTS[(i + 1) % POSTS.length]
  const related = (post.relatedSlugs ?? [])
    .map((s) => POSTS.find((p) => p.slug === s))
    .filter((p): p is (typeof POSTS)[number] => Boolean(p))
  const jsonLd = [
    buildBlogPostingSchema(post),
    buildBreadcrumbListSchema([
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
      { name: post.title, path: `/blog/${post.slug}` },
    ]),
  ]

  return (
    <SitePage>
      <PageMeta {...getBlogPostSeo(post)} jsonLd={jsonLd} />
      <article className="post">
        <nav className="crumbs" aria-label="Breadcrumb">
          <ol>
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/blog">Blog</Link>
            </li>
            <li aria-current="page">{post.title}</li>
          </ol>
        </nav>

        <p className="cat-label">{post.category}</p>
        <h1>{post.title}</h1>
        <p className="post-meta">
          <span>{post.author}</span>
          <span aria-hidden="true"> · </span>
          <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>
          {post.updatedAt !== post.publishedAt && (
            <>
              <span aria-hidden="true"> · </span>
              <span>
                Updated <time dateTime={post.updatedAt}>{formatPostDate(post.updatedAt)}</time>
              </span>
            </>
          )}
          <span aria-hidden="true"> · </span>
          <span>{post.minutes} min read</span>
        </p>

        <aside className="takeaway" aria-label="Key takeaway">
          <p className="takeaway-lbl">Key takeaway</p>
          <p>{post.takeaway}</p>
        </aside>

        <div className="prose">
          {post.sections.map((section) => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              {section.paragraphs.map((text) => (
                <p key={text}>{text}</p>
              ))}
              {section.bullets && section.bullets.length > 0 && (
                <ul>
                  {section.bullets.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <p className="post-links">
          Explore more: <Link to="/about">how Gradia Minds works</Link>,{' '}
          <Link to="/privacy">our Kenya Data Protection Act 2019 privacy notice</Link>, or{' '}
          <Link to="/blog">all parent guides</Link>.
        </p>

        {related.length > 0 && (
          <nav className="related" aria-label="Related guides">
            <h2>Related guides</h2>
            <ul>
              {related.map((item) => (
                <li key={item.slug}>
                  <Link to={`/blog/${item.slug}`}>
                    <span className="r-title">{item.title}</span>
                    <span className="r-sum">{item.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <Link className="nextp" to={`/blog/${next.slug}`}>
          <span>Next guide</span>
          {next.title}
        </Link>
      </article>
      <section className="pg-end">
        <p className="b">Start with 3 free days — no money is taken until you choose a plan.</p>
        <Link className="btn p" to="/signup">
          Start the 3-day free trial
        </Link>
      </section>
    </SitePage>
  )
}
