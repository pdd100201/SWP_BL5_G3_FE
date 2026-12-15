import { useEffect, useRef, useState } from 'react'
import { Panel } from '../../../shared/ui/UI.jsx'
import { activeCueAt, formatTime } from '../lesson.js'
import { loadYouTubePlayer } from '../youtubePlayer.js'
import { accountRequest } from '../../../shared/api/accountRequest.js'
import { getAuthSession } from '../../authentication/index.js'

export default function ShadowingPlayer({ lesson, saved, onSave }) {
  const container = useRef(null)
  const player = useRef(null)
  const { videoId, cues } = lesson
  const [startIndex] = useState(() => saved?.videoId === videoId && !saved.complete && cues[saved.step] ? saved.step : 0)
  const [time, setTime] = useState(cues[startIndex].start)
  const [duration, setDuration] = useState(0)
  const [status, setStatus] = useState('loading')
  const [showRomanization, setShowRomanization] = useState(true)
  const [showTranslation, setShowTranslation] = useState(true)
  const [score, setScore] = useState(75)
  const [completion, setCompletion] = useState(null)
  const [completing, setCompleting] = useState(false)
  const activeIndex = activeCueAt(time, lesson)
  const cue = cues[activeIndex]
  const source = 'https://www.youtube.com/watch?v=' + videoId
  const notes = cues.map(item =>
    `${formatTime(item.start)}  ${item.korean}\n${item.romanization}\n${item.meaning}`,
  ).join('\n\n')

  async function completeLesson() {
    setCompleting(true)
    try {
      const session = await getAuthSession()
      const result = await accountRequest('/video/lessons/' + lesson.id + '/completion', session, 'POST', { score: Number(score) })
      setCompletion(result)
      onSave({ complete: true, videoId })
    } catch (error) { setCompletion({ error: error.message }) }
    finally { setCompleting(false) }
  }

  useEffect(() => {
    let disposed = false
    let instance
    let timer
    let readyTimeout
    const host = container.current
    const slot = document.createElement('div')
    host.append(slot)

    loadYouTubePlayer().then(YT => {
      if (disposed) return
      instance = new YT.Player(slot, {
        videoId,
        host: 'https://www.youtube-nocookie.com',
        playerVars: { start: cues[startIndex].start, playsinline: 1, origin: window.location.origin },
        events: {
          onReady: ({ target }) => {
            if (disposed) return
            window.clearTimeout(readyTimeout)
            player.current = target
            setStatus('ready')
            timer = window.setInterval(() => {
              setTime(target.getCurrentTime() ?? 0)
              setDuration(target.getDuration() ?? 0)
            }, 250)
          },
          onError: () => {
            if (disposed) return
            window.clearTimeout(readyTimeout)
            window.clearInterval(timer)
            player.current = null
            setStatus('error')
          },
        },
      })
      instance.getIframe().title = 'Video luyện shadowing tiếng Hàn'
      readyTimeout = window.setTimeout(() => setStatus('error'), 12000)
    }).catch(() => {
      if (!disposed) setStatus('error')
    })

    return () => {
      disposed = true
      window.clearInterval(timer)
      window.clearTimeout(readyTimeout)
      player.current = null
      instance?.destroy()
      slot.remove()
    }
  }, [videoId, cues, startIndex])

  function playCue(index) {
    const start = cues[index].start
    player.current.seekTo(start, true)
    player.current.playVideo()
    setTime(start)
  }

  return <>
    <div className="shadowing-tools">
      <a className="button secondary" href={`data:text/plain;charset=utf-8,${encodeURIComponent(notes)}`}
        download="shadowing-chao-hoi.txt">Tải lời luyện</a>
      <button type="button" className={showRomanization ? '' : 'secondary'} aria-pressed={showRomanization}
        onClick={() => setShowRomanization(!showRomanization)}>Phiên âm</button>
      <button type="button" className={showTranslation ? '' : 'secondary'} aria-pressed={showTranslation}
        onClick={() => setShowTranslation(!showTranslation)}>Bản dịch</button>
    </div>
    <div className="shadowing-workspace">
      <div className="shadowing-video-column">
        <div className="shadowing-video" ref={container} />
        {status === 'loading' && <p role="status">Đang tải video…</p>}
        {status === 'error' && <p role="status">Không thể phát video trong Dami. Bạn có thể mở video trên YouTube.</p>}
        <a href={source} target="_blank" rel="noreferrer">Mở video gốc trên YouTube ↗</a>
        <Panel className="shadowing-current">
          <h2>Câu đang luyện</h2>
          {cue ? <>
            {showRomanization && <p>{cue.romanization}</p>}
            <p className="shadowing-hangul" lang="ko">{cue.korean}</p>
            {showTranslation && <p>{cue.meaning}</p>}
            <button className="secondary" type="button" disabled={status !== 'ready'} onClick={() => playCue(activeIndex)}>Phát lại câu</button>
          </> : <p>Chọn một mốc để bắt đầu luyện nói theo video.</p>}
        </Panel>
      </div>
      <section aria-labelledby="shadowing-cues-heading">
        <div className="shadowing-cues-heading">
          <h2 id="shadowing-cues-heading">Danh sách câu ({cues.length})</h2>
          <span>{formatTime(time)}{duration > 0 && ' / ' + formatTime(duration)}</span>
        </div>
        <ol className="shadowing-cues">
          {cues.map((item, index) => <li key={item.start}>
            {status === 'error'
              ? <a href={`${source}&t=${item.start}s`} target="_blank" rel="noreferrer">{formatTime(item.start)} · <span lang="ko">{item.korean}</span></a>
              : <button type="button" className="secondary" aria-current={index === activeIndex ? 'true' : undefined}
                disabled={status !== 'ready'} onClick={() => {
                  playCue(index)
                  onSave({ complete: false, step: index, videoId })
                }}>
                <time>{formatTime(item.start)}</time>
                <span><strong lang="ko">{item.korean}</strong>{showTranslation && <small>{item.meaning}</small>}</span>
              </button>}
          </li>)}
        </ol>
        <div className="shadowing-tools">
          {saved?.complete || completion?.xp !== undefined ? <p role="status">Đã hoàn thành · +{completion?.xp ?? 0} XP</p> : <>
            <label className="shadowing-score">Điểm luyện (0–100)<input type="number" min="0" max="100" value={score} onChange={event => setScore(event.target.value)} /></label>
            <button type="button" disabled={completing} onClick={completeLesson}>{completing ? 'Đang lưu…' : 'Đánh dấu đã luyện xong'}</button>
          </>}
          {completion?.error && <p role="alert">{completion.error}</p>}
        </div>
      </section>
    </div>
  </>
}
