import { LinkButton, Page, Panel } from '../../../shared/ui/UI.jsx'
import { getAuthSession } from '../../authentication/index.js'
import ShadowingPlayer from '../components/ShadowingPlayer.jsx'
import { useEffect, useState } from 'react'
import './shadowing.css'

// Tach ma video tu lien ket YouTube de dung cho trinh phat.
function youtubeId(url) {
  return url?.match(/[?&]v=([^&]+)/)?.[1] ?? url?.match(/youtu\.be\/([^?]+)/)?.[1] ?? ''
}

// Chuyen du lieu bai gui cong dong ve cau truc ma trinh phat can.
function normalizeCommunity(video) {
  return { ...video, videoId: youtubeId(video.videoUrl), end: 360 }
}

// Phu de tieng Han / Ban dich tieng Viet: Tach noi dung phu de thanh tung doan de gui kem video.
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

// Shadowing cong dong > Hoc / Quay lai danh sach: Duong dan xac dinh dang xem danh sach hay hoc mot video cu the.
export default function ShadowingPage({ path, videos, lesson, saved, onSave }) {
  const community = path.startsWith('/community-shadowing')
  const listPath = community ? '/community-shadowing' : '/learn/shadowing'
  const isList = path === listPath
  const [communityVideos, setCommunityVideos] = useState([])
  const [myVideos, setMyVideos] = useState([])
  const [loadingCommunity, setLoadingCommunity] = useState(false)
  const [communityError, setCommunityError] = useState('')
  const [communityTab, setCommunityTab] = useState('community')
  const [showSubmit, setShowSubmit] = useState(false)
  const [form, setForm] = useState({ title: '', videoUrl: '', koreanSubtitles: '', vietnameseSubtitles: '' })
  const [message, setMessage] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  // Tai video da duyet va lay them video cua ban khi mo trang danh sach.
  useEffect(() => {
    if (!community) return
    let cancelled = false
    setLoadingCommunity(true)
    setCommunityError('')
    // Video cong dong / Video shadowing cua ban: Tai song song video cong khai va bai cua ca nhan khi dang o trang danh sach.
    const load = async () => {
      try {
        const [publishedResponse, mineResponse] = await Promise.all([
          fetch('/api/v1/community/shadowing', { credentials: 'same-origin' }),
          isList ? fetch('/api/v1/community/shadowing/mine', { credentials: 'same-origin' }) : Promise.resolve(null),
        ])
        if (!publishedResponse.ok) throw new Error('Không tải được video Shadowing cộng đồng từ máy chủ.')
        const publishedItems = await publishedResponse.json()
        const mineItems = mineResponse
          ? (mineResponse.ok ? await mineResponse.json() : [])
          : []
        if (cancelled) return
        setCommunityVideos(Array.isArray(publishedItems) ? publishedItems.map(normalizeCommunity) : [])
        setMyVideos(Array.isArray(mineItems) ? mineItems.map(normalizeCommunity) : [])
      } catch (error) {
        if (!cancelled) {
          setCommunityVideos([])
          setMyVideos([])
          setCommunityError(error.message || 'Không tải được dữ liệu Shadowing cộng đồng.')
        }
      } finally {
        if (!cancelled) setLoadingCommunity(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [community, isList])

  // Gui video shadowing > Gui duyet: Gui video va phu de len hang cho duyet cua cong dong.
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
      const created = await response.json()
      setForm({ title: '', videoUrl: '', koreanSubtitles: '', vietnameseSubtitles: '' })
      setShowSubmit(false)
      setMyVideos(value => [normalizeCommunity(created), ...value])
      setMessage('Đã gửi video. Bài đang chờ quản lý duyệt.')
    } catch (error) { setMessage(error.message) }
  }

  const list = community ? communityVideos : videos
  // Video cong dong > Trang: tinh tong so trang theo danh sach dang chon.
  const pageCount = Math.max(1, Math.ceil(list.length / pageSize))
  const pagedList = list.slice((page - 1) * pageSize, page * pageSize)
  const changePageSize = value => { setPageSize(Number(value)); setPage(1) }
  const activeLesson = community ? communityVideos.find(item => String(item.id) === path.split('/').pop()) : lesson

  return <Page title={community ? 'Shadowing cộng đồng' : 'Shadowing video'}
    description={community && isList ? 'Video do cộng đồng gửi và được quản lý duyệt.' : 'Xem video tiếng Hàn, chọn từng câu và nhắc lại theo giọng mẫu.'}>
    {isList ? <>
      {community && <div className="page-tools shadowing-community-tools"><button type="button" onClick={() => setShowSubmit(true)}>↥ &nbsp;Gửi video shadowing</button></div>}
      {community && message && <p role="status">{message}</p>}
      {community && loadingCommunity && <p role="status">Đang tải video cộng đồng…</p>}
      {community && communityError && <p role="alert">{communityError} <button type="button" onClick={() => window.location.reload()}>Thử lại</button></p>}
      {community && showSubmit && <div className="shadowing-submit-backdrop" role="presentation" onClick={event => { if (event.target === event.currentTarget) setShowSubmit(false) }}>
        <Panel className="shadowing-submit shadowing-submit-modal" role="dialog" aria-modal="true" aria-labelledby="shadowing-submit-title">
          <button type="button" className="shadowing-submit-close" aria-label="Đóng biểu mẫu" onClick={() => setShowSubmit(false)}>×</button>
          <h2 id="shadowing-submit-title">Gửi video shadowing</h2>
          <p>Video sẽ chỉ hiển thị sau khi Manager hoặc Admin duyệt.</p>
          <form onSubmit={submit}>
            <label>Tên bài<input required value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} /></label>
            <label>Link YouTube<input required type="url" value={form.videoUrl} onChange={event => setForm({ ...form, videoUrl: event.target.value })} /></label>
            <label>Phụ đề tiếng Hàn *<textarea required rows={7} placeholder={'0:00\n안녕하세요.\n\n0:03\n만나서 반가워요.'} value={form.koreanSubtitles} onChange={event => setForm({ ...form, koreanSubtitles: event.target.value })} /></label>
            <label>Bản dịch tiếng Việt<textarea rows={7} placeholder={'0:00\nXin chào.\n\n0:03\nRất vui được gặp bạn.'} value={form.vietnameseSubtitles} onChange={event => setForm({ ...form, vietnameseSubtitles: event.target.value })} /></label>
            <small>Mỗi mốc thời gian đặt trên một dòng, câu tương ứng đặt ở dòng kế tiếp.</small>
            <button type="submit">Gửi duyệt</button>
          </form>
        </Panel>
      </div>}
      {community && <nav className="shadowing-community-tabs" aria-label="Nội dung Shadowing cộng đồng"><button type="button" className={communityTab === 'community' ? 'active' : ''} aria-pressed={communityTab === 'community'} onClick={() => setCommunityTab('community')}>Video cộng đồng</button><button type="button" className={communityTab === 'mine' ? 'active' : ''} aria-pressed={communityTab === 'mine'} onClick={() => setCommunityTab('mine')}>Video shadowing của bạn</button></nav>}
      {community && communityTab === 'mine' && <section className="shadowing-community-owned" aria-labelledby="my-shadowing-title">
        <h2 id="my-shadowing-title">Video shadowing của bạn</h2>
        {!myVideos.length ? <p>Bạn chưa gửi video shadowing nào.</p> : <div className="shadowing-community-list">{myVideos.map(video => <Panel key={video.id} className="shadowing-community-card">
          <div className="shadowing-community-thumb">{video.videoId ? <img src={'https://img.youtube.com/vi/' + video.videoId + '/hqdefault.jpg'} alt="" loading="lazy" /> : <><span aria-hidden="true">▷</span><i aria-hidden="true">▥</i></>}</div>
          <div className="shadowing-community-card-body"><h3>{video.title}</h3><p><span className={'shadowing-community-status status-' + video.status.toLowerCase()}>{({ PENDING_REVIEW: 'Chờ duyệt', PUBLISHED: 'Đã duyệt', HIDDEN: 'Đã ngừng công bố', REJECTED: 'Đã từ chối' }[video.status] ?? video.status)}</span> <span>· {video.cues.length} câu luyện</span></p>{video.reviewNote && <small>{video.reviewNote}</small>}</div>
        </Panel>)}</div>}
      </section>}
      {(!community || communityTab === 'community') && <><div className={'module-grid ' + (community ? 'shadowing-community-list' : 'shadowing-lesson-list')}>{pagedList.map(video => community ? <Panel key={video.id} className="shadowing-lesson shadowing-community-card">
      <div className="shadowing-community-thumb">{video.videoId ? <img src={'https://img.youtube.com/vi/' + video.videoId + '/hqdefault.jpg'} alt="" loading="lazy" /> : <><span aria-hidden="true">▷</span><i aria-hidden="true">▥</i></>}</div>
      <div className="shadowing-community-card-body"><h2>{video.title}</h2><p><span className="shadowing-community-author">◉</span> {video.author} <span aria-hidden="true">·</span> <span className="shadowing-community-cue-count">♧ {video.cues.length} câu luyện</span></p></div>
      <LinkButton to={listPath + '/' + video.id}>Học</LinkButton>
    </Panel> : <Panel key={video.id} className="shadowing-lesson"><h2>{video.title}</h2><p>{video.author} · {video.cues.length} câu luyện</p><LinkButton to={listPath + '/' + video.id}>Học</LinkButton></Panel>)}
      {!list.length && <p>{community ? 'Chưa có video cộng đồng được quản lý duyệt.' : 'Chưa có video Shadowing nào.'}</p>}
    </div><div className="shadowing-pagination"><span>Hiển thị {pagedList.length} trên {list.length} video · Trang {page} / {pageCount}</span><div className="shadowing-pagination-controls"><button type="button" disabled={page === 1} onClick={() => setPage(value => value - 1)} aria-label="Trang trước">‹</button><button type="button" className="selected" aria-current="page">{page}</button><button type="button" disabled={page === pageCount} onClick={() => setPage(value => value + 1)} aria-label="Trang sau">›</button><select value={pageSize} onChange={event => changePageSize(event.target.value)} aria-label="Số video mỗi trang"><option value="5">5 / trang</option><option value="10">10 / trang</option><option value="20">20 / trang</option></select></div></div></>}
    </> : <>
      <div className="shadowing-lesson-heading">
        <LinkButton to={listPath} secondary>← Quay lại danh sách</LinkButton>
      </div>
      <Panel className="shadowing-detail-header"><h2>{(activeLesson ?? lesson)?.title ?? 'Đang tải video cộng đồng…'}</h2></Panel>
      {activeLesson ? <ShadowingPlayer lesson={activeLesson} saved={saved} onSave={onSave} community={community} /> : <p>Đang tải video cộng đồng…</p>}
    </>}
  </Page>
}
