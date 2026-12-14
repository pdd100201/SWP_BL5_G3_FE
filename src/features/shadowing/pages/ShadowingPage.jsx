import { LinkButton, Page, Panel } from '../../../shared/ui/UI.jsx'
import ShadowingPlayer from '../components/ShadowingPlayer.jsx'
import { useEffect, useState } from 'react'
import './shadowing.css'

function youtubeId(url) {
  return url?.match(/[?&]v=([^&]+)/)?.[1] ?? url?.match(/youtu\.be\/([^?]+)/)?.[1] ?? ''
}

function normalizeCommunity(video) {
  return { ...video, videoId: youtubeId(video.videoUrl), end: 360 }
}

export default function ShadowingPage({ path, videos, lesson, saved, onSave }) {
  const community = path.startsWith('/community-shadowing')
  const listPath = community ? '/community-shadowing' : '/learn/shadowing'
  const isList = path === listPath
  const [communityVideos, setCommunityVideos] = useState([])
  const [showSubmit, setShowSubmit] = useState(false)
  const [form, setForm] = useState({ title: '', videoUrl: '', cues: '[{"start":0,"korean":"안녕하세요","romanization":"","meaning":"Xin chào."}]' })
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!community || !isList) return
    fetch('/api/v1/community/shadowing').then(response => response.ok ? response.json() : []).then(items => setCommunityVideos(items.map(normalizeCommunity)))
  }, [community, isList])

  async function submit(event) {
    event.preventDefault()
    setMessage('')
    try {
      const response = await fetch('/api/v1/community/shadowing/submissions', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin', body: JSON.stringify({ ...form, cues: JSON.parse(form.cues) })
      })
      if (!response.ok) throw new Error(response.status === 401 ? 'Vui lòng đăng nhập để gửi video.' : 'Không thể gửi video.')
      setForm({ title: '', videoUrl: '', cues: form.cues })
      setShowSubmit(false)
      setMessage('Đã gửi video. Bài đang chờ quản lý duyệt.')
    } catch (error) { setMessage(error.message === 'Unexpected end of JSON input' ? 'Định dạng phụ đề phải là JSON hợp lệ.' : error.message) }
  }

  const list = community ? communityVideos : videos
  const activeLesson = community ? communityVideos.find(item => String(item.id) === path.split('/').pop()) : lesson

  return <Page title={community ? 'Shadowing cộng đồng' : 'Shadowing video'}
    description={community ? 'Video do cộng đồng gửi và được quản lý duyệt.' : 'Xem video tiếng Hàn, chọn từng câu và nhắc lại theo giọng mẫu.'}>
    {isList ? <>
      <div className="page-tools"><button type="button" onClick={() => setShowSubmit(value => !value)}>{showSubmit ? 'Đóng biểu mẫu' : 'Gửi video shadowing'}</button></div>
      {message && <p role="status">{message}</p>}
      {showSubmit && <Panel className="shadowing-submit">
        <h2>Gửi video shadowing</h2>
        <p>Video sẽ chỉ hiển thị sau khi Manager hoặc Admin duyệt.</p>
        <form onSubmit={submit}>
          <label>Tên bài<input required value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} /></label>
          <label>Link YouTube<input required type="url" value={form.videoUrl} onChange={event => setForm({ ...form, videoUrl: event.target.value })} /></label>
          <label>Phụ đề dạng JSON<textarea required rows={5} value={form.cues} onChange={event => setForm({ ...form, cues: event.target.value })} /></label>
          <button type="submit">Gửi duyệt</button>
        </form>
      </Panel>}
      <div className="module-grid">{list.map(video => <Panel key={video.id} className="shadowing-lesson">
      <h2>{video.title}</h2>
      <p>{video.author} · {video.cues.length} câu luyện</p>
      <LinkButton to={listPath + '/' + video.id}>Học</LinkButton>
    </Panel>)}
      {!list.length && <p>Chưa có video cộng đồng được quản lý duyệt.</p>}
    </div></> : <>
      <div className="shadowing-lesson-heading">
        <LinkButton to={listPath} secondary>← Quay lại danh sách</LinkButton>
        <h2>{lesson.title}</h2>
      </div>
      {activeLesson ? <ShadowingPlayer lesson={activeLesson} saved={saved} onSave={onSave} /> : <p>Đang tải video cộng đồng…</p>}
    </>}
  </Page>
}
