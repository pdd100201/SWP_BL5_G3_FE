import { useState } from 'react'
import { Panel } from '../../../shared/ui/UI.jsx'
import { parseCatalogItem } from '../catalog.js'
import { formatTranscript, transcriptRows, youtubeVideoId } from '../shadowingTranscript.js'
import { useCatalogMessages } from '../catalogMessages.js'

export default function ShadowingEditor({ value, levels = [], onSave, onCancel, saving }) {
  const { copy } = useCatalogMessages()
  const [korean, setKorean] = useState(() => formatTranscript(value?.cues, 'korean'))
  const [vietnamese, setVietnamese] = useState(() => formatTranscript(value?.cues, 'meaning'))
  const [error, setError] = useState('')
  const [level, setLevel] = useState(value?.level ?? '')
  const [customLevel, setCustomLevel] = useState('')
  const options = level && !levels.includes(level) ? [level, ...levels] : levels

  function submit(event) {
    event.preventDefault()
    setError('')
    const fields = new FormData(event.currentTarget)
    if (level === '__other__') fields.set('level', customLevel.trim())
    const videoId = youtubeVideoId(String(fields.get('videoUrl') ?? ''))
    if (!videoId) { setError(copy.shadowing.invalidUrl); return }
    try {
      const rows = transcriptRows(korean, vietnamese, value?.cues)
      fields.set('videoId', videoId)
      fields.set('title', String(fields.get('title') ?? '').trim() || `Shadowing · ${videoId}`)
      // Nguồn và thời điểm kết thúc được suy ra tự động, không cần người quản trị nhập.
      fields.set('author', String(value?.author ?? '').trim() || 'YouTube')
      const lastCueStart = rows.length ? Math.max(...rows.map(row => Number(row.start) || 0)) : 0
      fields.set('end', String(Math.max(Number(value?.end) || 0, lastCueStart + 1, 30)))
      const result = parseCatalogItem('shadowing', fields, rows)
      if (result.error) { setError(result.error); return }
      onSave(result.data)
    } catch (cause) {
      setError(cause.message)
    }
  }

  return <Panel className="catalog-editor shadowing-editor">
    <header className="shadowing-editor-heading">
      <span className="eyebrow">VIDEO SHADOWING</span>
      <h2>{value ? copy.shadowing.edit : copy.shadowing.add}</h2>
      <p>{copy.shadowing.description}</p>
    </header>
    <aside className="shadowing-transcript-guide" id="shadowing-transcript-guide">
      <strong>{copy.shadowing.guide}</strong>
      <ol>
        <li>{copy.shadowing.step1}</li>
        <li>{copy.shadowing.step2}</li>
        <li>{copy.shadowing.step3}</li>
      </ol>
    </aside>
    <form className="form" onSubmit={submit}>
      <fieldset className="shadowing-editor-fields" disabled={saving}>
        <label><span>{copy.shadowing.url} <span aria-hidden="true">*</span></span>
          <input name="videoUrl" required maxLength={2048} inputMode="url" placeholder="https://www.youtube.com/watch?v=…" defaultValue={value ? `https://www.youtube.com/watch?v=${value.videoId}` : ''} />
        </label>
        <label>{copy.shadowing.lesson}
          <input name="title" maxLength={140} placeholder={copy.shadowing.titleExample} defaultValue={value?.title} />
          <small>{copy.shadowing.defaultTitle}</small>
        </label>
        <label>Cấp độ *
          <select name="level" required value={level} onChange={event => setLevel(event.target.value)}>
            <option value="">Chọn cấp độ</option>
            {options.map(option => <option key={option} value={option}>{option}</option>)}
            <option value="__other__">Khác (thêm cấp độ)</option>
          </select>
        </label>
        {level === '__other__' && <label>Cấp độ mới *
          <input required maxLength={80} value={customLevel} onChange={event => setCustomLevel(event.target.value)} placeholder="Nhập cấp độ mới" />
        </label>}
        <div className="shadowing-transcript-field">
          <div className="shadowing-transcript-label"><label htmlFor="shadowing-korean">{copy.shadowing.korean} <span aria-hidden="true">*</span> <small>({copy.shadowing.timestamped})</small></label></div>
          <textarea id="shadowing-korean" required rows={7} maxLength={150000} value={korean} onChange={event => setKorean(event.target.value)} aria-describedby="shadowing-transcript-guide" placeholder={'0:00\n안녕하세요.\n\n0:03\n만나서 반가워요.'} />
        </div>
        <div className="shadowing-transcript-field">
          <div className="shadowing-transcript-label"><label htmlFor="shadowing-vietnamese">{copy.shadowing.vietnamese} <small>({copy.shadowing.optional})</small></label></div>
          <textarea id="shadowing-vietnamese" rows={7} maxLength={150000} value={vietnamese} onChange={event => setVietnamese(event.target.value)} placeholder={'0:00\nXin chào.\n\n0:03\nRất vui được gặp bạn.'} />
        </div>
      </fieldset>
      {error && <p className="shadowing-editor-error" role="alert">{error}</p>}
      <div className="actions"><button disabled={saving}>{saving ? copy.common.saving : copy.common.save}</button><button type="button" className="secondary" disabled={saving} onClick={onCancel}>{copy.common.cancel}</button></div>
    </form>
  </Panel>
}
