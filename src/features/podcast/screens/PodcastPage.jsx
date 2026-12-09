import { useState } from 'react'
import { Page } from '../../../shared/components/UI.jsx'
import PodcastCard from '../components/PodcastCard.jsx'
import { findEpisodes } from '../podcasts.js'
import './podcast.css'

export default function PodcastPage({ items }) {
  const [query, setQuery] = useState('')
  const [order, setOrder] = useState('default')
  const episodes = findEpisodes(query, order, items)

  return <Page title="Kênh & Podcast" description="Video học tiếng Hàn và podcast luyện nghe.">
    <div className="podcast-tools" role="search">
      <label>
        <span className="podcast-visually-hidden">Tìm kênh, video hoặc podcast</span>
        <input type="search" value={query} onChange={event => setQuery(event.target.value)}
          placeholder="Tìm kênh, video hoặc podcast..." />
      </label>
      <label>
        <span className="podcast-visually-hidden">Sắp xếp</span>
        <select value={order} onChange={event => setOrder(event.target.value)}>
          <option value="default">Mặc định</option>
          <option value="channel">Tên kênh A–Z</option>
        </select>
      </label>
    </div>
    <p className={episodes.length ? 'podcast-visually-hidden' : 'lede'} role="status">
      {episodes.length ? `${episodes.length} kết quả` : 'Không tìm thấy nội dung phù hợp. Hãy thử từ khóa khác.'}
    </p>
    <div className="podcast-grid">
      {episodes.map(episode => <PodcastCard key={episode.url} episode={episode} />)}
    </div>
  </Page>
}
