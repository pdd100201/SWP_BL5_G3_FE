import { Panel } from '../../../../shared/ui/UI.jsx'
import { safeWebUrl } from '../../safeLinks.js'

export default function BookCard({ book }) {
  const { title, publisher, seller, url } = book
  const href = safeWebUrl(url)

  return <article>
    <Panel className="book-card">
      <div className="book-card-heading">
        <span className="book-mark" aria-hidden="true">책</span>
        <div>
          <h2>{title}</h2>
          <p>{publisher}</p>
          <span className="book-seller">{seller}</span>
        </div>
      </div>
      {href ? <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Xem ${title} tại ${seller} (mở tab mới)`}>
        Xem tại {seller} <span aria-hidden="true">↗</span>
      </a> : <p>Liên kết không khả dụng.</p>}
    </Panel>
  </article>
}
