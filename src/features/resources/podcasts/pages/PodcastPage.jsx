import { Page } from '../../../../shared/ui/UI.jsx'
import PodcastCard from '../components/PodcastCard.jsx'
import { findEpisodes } from '../podcasts.js'
import { usePublicCatalog } from '../../hooks/usePublicCatalog.js'
import { PublicCatalogPagination, PublicCatalogStatus } from '../../components/PublicCatalog.jsx'
import './podcast.css'

export default function PodcastPage({ items, apiEnabled = true }) {
  const catalog = usePublicCatalog('podcasts', { apiEnabled })
  const { query, setQuery, order, setOrder } = catalog
  const episodes = apiEnabled ? catalog.items : findEpisodes(query, order, items)

  return <Page title="Kênh & Podcast" description="Video học tiếng Hàn và podcast luyện nghe.">
    <div className="podcast-tools" role="search">
      <label>
        <span className="podcast-visually-hidden">Tìm kênh, video hoặc podcast</span>
        {/* Moi lan nguoi dung nhap, gui tu khoa moi vao hook danh muc. */}
        <input type="search" maxLength={200} value={query} onChange={event => setQuery(event.target.value)}
          placeholder="Tìm kênh, video hoặc podcast..." />
      </label>
      <label>
        <span className="podcast-visually-hidden">Sắp xếp</span>
        <select value={order} onChange={event => setOrder(event.target.value)}>
          <option value="newest">{apiEnabled ? 'Mới nhất' : 'Mặc định'}</option>
          <option value="channel">Tên kênh A–Z</option>
        </select>
      </label>
    </div>
    <PublicCatalogStatus catalog={apiEnabled ? catalog : null} count={episodes.length}
      empty="Không tìm thấy nội dung phù hợp. Hãy thử từ khóa khác." />
    <div className="podcast-grid" aria-busy={apiEnabled && catalog.loading}>
      {episodes.map(episode => <PodcastCard key={episode.code ?? episode.url} episode={episode} />)}
    </div>
    <PublicCatalogPagination catalog={apiEnabled ? catalog : null} />
  </Page>
}
