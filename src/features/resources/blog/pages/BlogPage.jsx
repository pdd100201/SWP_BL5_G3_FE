import { useEffect, useRef, useState } from 'react'
import { LinkButton, Panel } from '../../../../shared/ui/UI.jsx'
import { posts } from '../posts.js'
import { usePublicCatalog, usePublicRequest } from '../../hooks/usePublicCatalog.js'
import { createComment, deleteComment, readComments, toggleCommentLike } from '../blogApi.js'
import { getAuthSession } from '../../../authentication/index.js'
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
      {post.coverImage ? <img src={post.coverImage} alt="" /> : post.cover.map(item => <span key={item}>{item}</span>)}
    </div>
    <div className="blog-card-content">
      <p className="eyebrow">{post.category}</p>
      <h2>{post.title}</h2>
      <p>{post.preview}</p>
      <a href={'#/blog/' + post.slug} aria-label={'Đọc tiếp: ' + post.title}>Đọc tiếp <span aria-hidden="true">→</span></a>
    </div>
  </article>
}

function Comments({ slug, apiEnabled }) {
  const [comments, setComments] = useState([])
  const [content, setContent] = useState('')
  const [session, setSession] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const reload = () => readComments(slug).then(setComments).catch(() => setError('Không tải được bình luận.'))
  useEffect(() => { if (!apiEnabled) return; reload(); getAuthSession().then(setSession).catch(() => {}) }, [slug, apiEnabled])
  async function submit(event) {
    event.preventDefault(); if (!content.trim()) return
    setBusy(true); setError('')
    try { await createComment(slug, content.trim()); setContent(''); await reload() }
    catch (problem) { setError(problem.message || 'Không gửi được bình luận.') }
    finally { setBusy(false) }
  }
  async function like(comment) {
    try { const next = await toggleCommentLike(slug, comment.id, comment.liked); setComments(next) }
    catch (problem) { setError(problem.message || 'Không cập nhật được lượt thích.') }
  }
  async function remove(comment) {
    if (!window.confirm('Xóa bình luận này?')) return
    try { await deleteComment(slug, comment.id); await reload() }
    catch (problem) { setError(problem.message || 'Không xóa được bình luận.') }
  }
  if (!apiEnabled) return null
  const canComment = session?.authenticated && session.role === 'learner'
  const canModerate = session?.role === 'manager' || session?.role === 'admin'
  return <section className="blog-comments" aria-labelledby="blog-comments-title">
    <h2 id="blog-comments-title">Bình luận ({comments.length})</h2>
    {canComment ? <form onSubmit={submit} className="blog-comment-form"><textarea value={content} maxLength={1000} placeholder="Chia sẻ suy nghĩ của bạn…" onChange={event => setContent(event.target.value)} /><button type="submit" disabled={busy || !content.trim()}>{busy ? 'Đang gửi…' : 'Gửi bình luận'}</button></form> : <p>Đăng nhập tài khoản learner để bình luận và thả tim.</p>}
    {error && <p role="alert">{error}</p>}
    <div className="blog-comment-list">{comments.map(comment => <article className="blog-comment" key={comment.id}><div><strong>{comment.authorName}</strong><small>{new Date(comment.createdAt).toLocaleString('vi-VN')}</small></div><p>{comment.content}</p><button type="button" className={comment.liked ? 'liked' : ''} onClick={() => like(comment)} disabled={!canComment}>♥ {comment.likeCount}</button>{canModerate && <button type="button" onClick={() => remove(comment)}>Xóa</button>}</article>)}</div>
  </section>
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
        <Comments slug={currentPost.slug} apiEnabled={apiEnabled} />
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
