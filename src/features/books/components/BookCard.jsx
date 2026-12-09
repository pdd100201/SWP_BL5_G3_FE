import { Panel } from '../../../shared/components/UI.jsx'

export default function BookCard({ book }) {
  const { title, publisher, seller, url } = book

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
      <a href={url} target="_blank" rel="noreferrer" aria-label={`Xem ${title} tại ${seller} (mở tab mới)`}>
        Xem tại {seller} <span aria-hidden="true">↗</span>
      </a>
    </Panel>
  </article>
}
