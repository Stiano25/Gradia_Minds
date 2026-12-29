import { Link, Navigate, useParams } from 'react-router-dom'
import { PageMeta } from '@/components/seo/PageMeta'
import { getBlogPostSeo } from '@/lib/seoConfig'
import { POSTS } from './posts'
import { SitePage } from './SitePage'

export function BlogPost() {
  const { slug } = useParams()
  const i = POSTS.findIndex((p) => p.slug === slug)
  if (i < 0) return <Navigate to="/blog" replace />
  const post = POSTS[i]
  const next = POSTS[(i + 1) % POSTS.length]
  return (
    <SitePage>
      <PageMeta {...getBlogPostSeo(post)} />
      <article className="post">
        <Link className="back" to="/blog">
          Blog
        </Link>
        <h1>{post.title}</h1>
        <span className="mins">{post.minutes} min read</span>
        <div className="prose">
          {post.body.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </div>
        <Link className="nextp" to={`/blog/${next.slug}`}>
          <span>Next</span>
          {next.title}
        </Link>
      </article>
      <section className="pg-end">
        <Link className="btn p" to="/signup">
          Create a parent account
        </Link>
      </section>
    </SitePage>
  )
}
