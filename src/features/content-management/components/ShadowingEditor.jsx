import { useState } from 'react'
import { Panel } from '../../../shared/ui/UI.jsx'
import { parseCatalogItem } from '../catalog.js'
import { formatTranscript, transcriptRows, youtubeVideoId } from '../shadowingTranscript.js'
import { useCatalogMessages } from '../catalogMessages.js'

export default function ShadowingEditor({ value, onSave, onCancel, saving }) {
  const { copy } = useCatalogMessages()
  const [korean, setKorean] = useState(() => formatTranscript(value?.cues, 'korean'))
  const [vietnamese, setVietnamese] = useState(() => formatTranscript(value?.cues, 'meaning'))
  const [error, setError] = useState('')
  const [reading, setReading] = useState(false)

  async function importText(event, update) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return
    setError('')
    if (!/\.txt$/i.test(file.name) || file.size > 512 * 1024) {
      setError(copy.shadowing.invalidFile)
      input.value = ''
      return
    }
    setReading(true)
    try {
      const text = await file.text()
      if (text.includes('\0') || text.includes('\uFFFD')) throw new Error(copy.shadowing.encoding)
      update(text)
    } catch (cause) {
      setError(cause.message || copy.shadowing.readFailed)
    } finally {
      setReading(false)
      input.value = ''
    }
  }

  function submit(event) {
    event.preventDefault()
    setError('')
    const fields = new FormData(event.currentTarget)
    const videoId = youtubeVideoId(String(fields.get('videoUrl') ?? ''))
    if (!videoId) { setError(copy.shadowing.invalidUrl); return }
    try {
      const rows = transcriptRows(korean, vietnamese, value?.cues)
      fields.set('videoId', videoId)
      fields.set('title', String(fields.get('title') ?? '').trim() || `Shadowing · ${videoId}`)
      fields.set('author', String(fields.get('author') ?? '').trim() || 'YouTube')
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
      <fieldset className="shadowing-editor-fields" disabled={saving || reading}>
        <label><span>{copy.shadowing.url} <span aria-hidden="true">*</span></span>
          <input name="videoUrl" required maxLength={2048} inputMode="url" placeholder="https://www.youtube.com/watch?v=…" defaultValue={value ? `https://www.youtube.com/watch?v=${value.videoId}` : ''} />
        </label>
        <label>{copy.shadowing.lesson}
          <input name="title" maxLength={140} placeholder={copy.shadowing.titleExample} defaultValue={value?.title} />
          <small>{copy.shadowing.defaultTitle}</small>
        </label>
        <div className="shadowing-transcript-field">
          <div className="shadowing-transcript-label"><label htmlFor="shadowing-korean">{copy.shadowing.korean} <span aria-hidden="true">*</span> <small>({copy.shadowing.timestamped})</small></label>
            <label className="shadowing-import">{copy.shadowing.import}<input type="file" accept=".txt,text/plain" aria-label={`${copy.shadowing.import}: ${copy.shadowing.korean}`} onChange={event => importText(event, setKorean)} /></label>
          </div>
          <textarea id="shadowing-korean" required rows={7} maxLength={150000} value={korean} onChange={event => setKorean(event.target.value)} aria-describedby="shadowing-transcript-guide" placeholder={'0:00\n안녕하세요.\n\n0:03\n만나서 반가워요.'} />
        </div>
        <div className="shadowing-transcript-field">
          <div className="shadowing-transcript-label"><label htmlFor="shadowing-vietnamese">{copy.shadowing.vietnamese} <small>({copy.shadowing.optional})</small></label>
            <label className="shadowing-import">{copy.shadowing.import}<input type="file" accept=".txt,text/plain" aria-label={`${copy.shadowing.import}: ${copy.shadowing.vietnamese}`} onChange={event => importText(event, setVietnamese)} /></label>
          </div>
          <textarea id="shadowing-vietnamese" rows={7} maxLength={150000} value={vietnamese} onChange={event => setVietnamese(event.target.value)} placeholder={'0:00\nXin chào.\n\n0:03\nRất vui được gặp bạn.'} />
        </div>
        <div className="catalog-field-grid">
          <label>{copy.shadowing.author} <small>({copy.shadowing.optional})</small><input name="author" maxLength={100} defaultValue={value?.author} placeholder={copy.shadowing.authorHint} /></label>
          <label><span>{copy.shadowing.end} <span aria-hidden="true">*</span></span><input name="end" type="number" required min={1} max={86400} defaultValue={value?.end} placeholder="30" /><small>{copy.shadowing.endHint}</small></label>
        </div>
      </fieldset>
      {reading && <p role="status">{copy.shadowing.reading}</p>}
      {error && <p className="shadowing-editor-error" role="alert">{error}</p>}
      <div className="actions"><button disabled={saving || reading}>{saving ? copy.common.saving : copy.common.save}</button><button type="button" className="secondary" disabled={saving} onClick={onCancel}>{copy.common.cancel}</button></div>
    </form>
  </Panel>
}
