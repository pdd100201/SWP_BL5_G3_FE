import { useEffect, useRef, useState } from 'react'
import { LinkButton, Panel } from '../../../../shared/ui/UI.jsx'
import { posts } from '../posts.js'
import { usePublicCatalog, usePublicRequest } from '../../hooks/usePublicCatalog.js'
import './blog.css'

const suggestions = [
  { label: 'Giáo trình sơ cấp', query: 'sơ cấp 1' },
  { label: 'Sách đọc cho người mới', query: 'Easy Korean Reading' },
  { label: 'Sách từ vựng', query: '500 Korean Words' },
]

function BookSearch() {
  const [keyword, setKeyword] = useState('')

  return <Panel className="blog-books">
    <h2>Sách học tiếng Hàn</h2>
    <form role="search" onSubmit={event => {
      event.preventDefault()
      const query = keyword.trim()
      window.location.hash = '/books' + (query ? '?q=' + encodeURIComponent(query) : '')
    }}>
      <label htmlFor="blog-book-query">Tìm trong mục Sách bản quyền</label>
      <div>
        <input id="blog-book-query" type="search" value={keyword}
          placeholder="Tên sách, đơn vị phát hành hoặc nhà bán…"
          onChange={event => setKeyword(event.target.value)} />
        <button type="submit">Tìm sách</button>
      </div>
    </form>
    <ul aria-label="Gợi ý tìm sách">
      {suggestions.map(({ label, query }) => <li key={query}>
        <a href={'#/books?q=' + encodeURIComponent(query)}>{label}</a>
      </li>)}
    </ul>
  </Panel>
}

function PostCard({ post }) {
  return <article className="blog-card panel">
    <div className="blog-cover" lang="ko" aria-hidden="true">
      {post.cover.map(item => <span key={item}>{item}</span>)}
    </div>
    <div className="blog-card-content">
      <p className="eyebrow">{post.category}</p>
      <h2>{post.title}</h2>
      <p>{post.preview}</p>
      <a href={'#/blog/' + post.slug} aria-label={'Đọc tiếp: ' + post.title}>Đọc tiếp <span aria-hidden="true">→</span></a>
    </div>
  </article>
}

export default function BlogPage({ post, items = posts, slug, apiEnabled = false }) {
  const heading = useRef(null)
  const catalog = usePublicCatalog('blog', { apiEnabled })
  const article = usePublicRequest(apiEnabled && slug ? '/api/v1/blog/articles/' + encodeURIComponent(slug) : null)
  const currentPost = apiEnabled ? article.data : post ?? (slug ? items.find(item => item.slug === slug) : null)
  const visibleItems = apiEnabled ? catalog.items : items
  useEffect(() => {
    heading.current?.focus()
  }, [slug])

  return <section className="blog-page">
    {currentPost ? <>
      <LinkButton to="/blog" secondary>← Về Blog</LinkButton>
      <article className="blog-article">
        <p className="eyebrow">{currentPost.category}</p>
        <h1 ref={heading} tabIndex={-1}>{currentPost.title}</h1>
        <p className="lede">{currentPost.preview}</p>
        {currentPost.sections.map(section => <section key={section.title}>
          <h2>{section.title}</h2>
          <p>{section.text}</p>
        </section>)}
        {currentPost.activity?.path && <LinkButton to={currentPost.activity.path}>{currentPost.activity.label} →</LinkButton>}
      </article>
    </> : slug ? <><LinkButton to="/blog" secondary>← Về Blog</LinkButton><p role={article.error ? 'alert' : 'status'}>{article.loading ? 'Đang tải bài viết…' : article.error ? 'Không tải được bài viết.' : 'Không tìm thấy bài viết.'}</p></> : <>
      <header>
        <h1 ref={heading} tabIndex={-1}>Blog</h1>
        <p className="lede">Bài viết và mẹo thực hành tiếng Hàn từ Dami.</p>
      </header>
      <div className="blog-grid">
        {visibleItems.map(item => <PostCard key={item.slug} post={item} />)}
      </div>
      {apiEnabled && catalog.loading && <p role="status">Đang tải bài viết…</p>}
      {apiEnabled && catalog.error && <p role="alert">Không tải được danh sách Blog.</p>}
    </>}
    <BookSearch />
  </section>
}
