import { useState } from 'react'
import { Panel } from '../../../shared/components/UI.jsx'

export default function PodcastCard({ episode }) {
  const { channel, title, description, platform, videoId, url } = episode
  const [copyStatus, setCopyStatus] = useState('')

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('manual')
    }
  }

  return <article>
    <Panel className="podcast-card">
      <div className="podcast-card-heading">
        <span className="podcast-thumbnail" aria-hidden="true" style={videoId ? {
          backgroundImage: `url(https://i.ytimg.com/vi/${videoId}/default.jpg)`,
        } : undefined}>{videoId ? '' : '♫'}</span>
        <div>
          <h2>{channel}</h2>
          <span className="podcast-platform">{platform}</span>
        </div>
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      <div className="podcast-card-actions">
        <a href={url} target="_blank" rel="noreferrer">
          <span aria-hidden="true">▶ </span>{videoId ? 'Xem video' : 'Nghe podcast'}<span className="podcast-visually-hidden"> · {title} (mở tab mới)</span>
        </a>
        <button className="secondary" type="button" onClick={copyLink} aria-label={`Sao chép liên kết: ${title}`}>Sao chép liên kết</button>
      </div>
      <div role="status">
        {copyStatus === 'copied' && 'Đã sao chép liên kết.'}
        {copyStatus === 'manual' && 'Hãy sao chép liên kết bên dưới.'}
      </div>
      {copyStatus === 'manual' && <input aria-label={`Liên kết: ${title}`} readOnly value={url} onFocus={event => event.target.select()} />}
    </Panel>
  </article>
}
