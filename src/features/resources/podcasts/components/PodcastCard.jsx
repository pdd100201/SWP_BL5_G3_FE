import { useState } from 'react'
import { Panel } from '../../../../shared/ui/UI.jsx'
import { safeWebUrl } from '../../safeLinks.js'

export default function PodcastCard({ episode }) {
  const { channel, title, description, platform, videoId, url } = episode
  const [copyStatus, setCopyStatus] = useState('')
  const href = safeWebUrl(url)
  const thumbnailId = typeof videoId === 'string' && /^[A-Za-z0-9_-]{11}$/.test(videoId) ? videoId : ''

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(href)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('manual')
    }
  }

  return <article>
    <Panel className="podcast-card">
      <div className="podcast-card-heading">
        <span className="podcast-thumbnail" aria-hidden="true" style={thumbnailId ? {
          backgroundImage: `url(https://i.ytimg.com/vi/${thumbnailId}/default.jpg)`,
        } : undefined}>{thumbnailId ? '' : '♫'}</span>
        <div>
          <h2>{channel}</h2>
          <span className="podcast-platform">{platform}</span>
        </div>
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      <div className="podcast-card-actions">
        {href ? <a href={href} target="_blank" rel="noopener noreferrer">
          <span aria-hidden="true">▶ </span>{videoId ? 'Xem video' : 'Nghe podcast'}<span className="podcast-visually-hidden"> · {title} (mở tab mới)</span>
        </a> : <p>Liên kết không khả dụng.</p>}
        <button className="secondary" type="button" disabled={!href} onClick={copyLink} aria-label={`Sao chép liên kết: ${title}`}>Sao chép liên kết</button>
      </div>
      <div role="status">
        {copyStatus === 'copied' && 'Đã sao chép liên kết.'}
        {copyStatus === 'manual' && 'Hãy sao chép liên kết bên dưới.'}
      </div>
      {copyStatus === 'manual' && <input aria-label={`Liên kết: ${title}`} readOnly value={href} onFocus={event => event.target.select()} />}
    </Panel>
  </article>
}
