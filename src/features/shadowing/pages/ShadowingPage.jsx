import { LinkButton, Page, Panel } from '../../../shared/ui/UI.jsx'
import { getAuthSession } from '../../authentication/api/authApi.js'
import ShadowingPlayer from '../components/ShadowingPlayer.jsx'
import { useEffect, useState } from 'react'
import './shadowing.css'

function youtubeId(url) {
  return url?.match(/[?&]v=([^&]+)/)?.[1] ?? url?.match(/youtu\.be\/([^?]+)/)?.[1] ?? ''
}

function normalizeCommunity(video) {
  return { ...video, videoId: youtubeId(video.videoUrl), end: 360 }
}

function parseTranscript(text) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
  const cues = []
  for (let index = 0; index < lines.length; index += 1) {
    const match = lines[index].match(/^(?:(\d+):)?(\d{1,2}):(\d{2})$/)
    if (!match || !lines[index + 1]) continue
    const minutes = Number(match[1] ?? 0)
    const seconds = Number(match[2]) * 60 + Number(match[3])
    cues.push({ start: minutes * 60 + seconds, korean: lines[index + 1], romanization: '', meaning: '' })
    index += 1
  }
  return cues
}

export default function ShadowingPage({ path, videos, lesson, saved, onSave }) {
  const community = path.startsWith('/community-shadowing')
  const listPath = community ? '/community-shadowing' : '/learn/shadowing'
  const isList = path === listPath
  const [communityVideos, setCommunityVideos] = useState([])
  const [showSubmit, setShowSubmit] = useState(false)
  const [form, setForm] = useState({ title: '', videoUrl: '', koreanSubtitles: '', vietnameseSubtitles: '' })
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!community || !isList) return
    fetch('/api/v1/community/shadowing').then(response => response.ok ? response.json() : []).then(items => setCommunityVideos(items.map(normalizeCommunity)))
  }, [community, isList])

  async function submit(event) {
    event.preventDefault()
    setMessage('')
    try {
      const cues = parseTranscript(form.koreanSubtitles)
      if (!cues.length) throw new Error('Nhập phụ đề theo mẫu: 0:00 rồi đến câu tiếng Hàn ở dòng kế tiếp.')
      const translations = parseTranscript(form.vietnameseSubtitles)
      cues.forEach((cue, index) => { cue.meaning = translations[index]?.korean ?? '' })
      const session = await getAuthSession()
      if (!session.authenticated) throw new Error('Vui lòng đăng nhập để gửi video.')
      const response = await fetch('/api/v1/community/shadowing/submissions', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', [session.csrfHeader]: session.csrfToken },
        body: JSON.stringify({ title: form.title, videoUrl: form.videoUrl, cues })
      })
      if (!response.ok) throw new Error(response.status === 401 ? 'Vui lòng đăng nhập để gửi video.' : 'Không thể gửi video.')
      setForm({ title: '', videoUrl: '', koreanSubtitles: '', vietnameseSubtitles: '' })
      setShowSubmit(false)
      setMessage('Đã gửi video. Bài đang chờ quản lý duyệt.')
    } catch (error) { setMessage(error.message) }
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
          <label>Phụ đề tiếng Hàn *<textarea required rows={7} placeholder={'0:00\n안녕하세요.\n\n0:03\n만나서 반가워요.'} value={form.koreanSubtitles} onChange={event => setForm({ ...form, koreanSubtitles: event.target.value })} /></label>
          <label>Bản dịch tiếng Việt<textarea rows={7} placeholder={'0:00\nXin chào.\n\n0:03\nRất vui được gặp bạn.'} value={form.vietnameseSubtitles} onChange={event => setForm({ ...form, vietnameseSubtitles: event.target.value })} /></label>
          <small>Mỗi mốc thời gian đặt trên một dòng, câu tương ứng đặt ở dòng kế tiếp.</small>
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
