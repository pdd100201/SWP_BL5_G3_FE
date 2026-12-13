import { useState } from 'react'
import { Panel } from '../../../shared/ui/UI.jsx'
import { parseCatalogItem } from '../catalog.js'
import { formatTranscript, transcriptRows, youtubeVideoId } from '../shadowingTranscript.js'

export default function ShadowingEditor({ value, onSave, onCancel, saving }) {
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
      setError('Chọn file .txt mã hóa UTF-8, dung lượng tối đa 512 KB.')
      input.value = ''
      return
    }
    setReading(true)
    try {
      const text = await file.text()
      if (text.includes('\0') || text.includes('\uFFFD')) throw new Error('Tệp cần được lưu bằng mã hóa UTF-8.')
      update(text)
    } catch (cause) {
      setError(cause.message || 'Không đọc được file. Hãy dán phụ đề vào ô nhập.')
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
    if (!videoId) { setError('Nhập đường dẫn YouTube hợp lệ: youtube.com/watch, youtu.be hoặc YouTube Shorts.'); return }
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
      <h2>{value ? 'Chỉnh sửa video Shadowing' : 'Thêm video Shadowing mới'}</h2>
      <p>Nhập liên kết YouTube và phụ đề tương ứng để tạo bài luyện tiếng Hàn.</p>
    </header>
    <aside className="shadowing-transcript-guide" id="shadowing-transcript-guide">
      <strong>Hướng dẫn sao chép phụ đề từ YouTube</strong>
      <ol>
        <li>Mở video trên YouTube, tìm mục <b>Hiện bản chép lời</b> trong phần mô tả hoặc menu của video.</li>
        <li>Sao chép phụ đề kèm mốc thời gian, ví dụ <b>0:00</b>, <b>0:03</b>.</li>
        <li>Dán phụ đề tiếng Hàn bên dưới. Nếu có bản dịch tiếng Việt, dùng các mốc thời gian tương ứng.</li>
      </ol>
    </aside>
    <form className="form" onSubmit={submit}>
      <fieldset className="shadowing-editor-fields" disabled={saving || reading}>
        <label><span>Đường dẫn video YouTube <span aria-hidden="true">*</span></span>
          <input name="videoUrl" required maxLength={2048} inputMode="url" placeholder="https://www.youtube.com/watch?v=…" defaultValue={value ? `https://www.youtube.com/watch?v=${value.videoId}` : ''} />
        </label>
        <label>Tên bài học
          <input name="title" maxLength={140} placeholder="Ví dụ: Luyện chào hỏi bằng tiếng Hàn" defaultValue={value?.title} />
          <small>Để trống để dùng tên “Shadowing · mã video”.</small>
        </label>
        <div className="shadowing-transcript-field">
          <div className="shadowing-transcript-label"><label htmlFor="shadowing-korean">Phụ đề tiếng Hàn <span aria-hidden="true">*</span> <small>(có mốc thời gian)</small></label>
            <label className="shadowing-import">Nhập file .txt<input type="file" accept=".txt,text/plain" aria-label="Nhập phụ đề tiếng Hàn từ file txt" onChange={event => importText(event, setKorean)} /></label>
          </div>
          <textarea id="shadowing-korean" required rows={7} maxLength={150000} value={korean} onChange={event => setKorean(event.target.value)} aria-describedby="shadowing-transcript-guide" placeholder={'0:00\n안녕하세요.\n\n0:03\n만나서 반가워요.'} />
        </div>
        <div className="shadowing-transcript-field">
          <div className="shadowing-transcript-label"><label htmlFor="shadowing-vietnamese">Phụ đề tiếng Việt <small>(tùy chọn)</small></label>
            <label className="shadowing-import">Nhập file .txt<input type="file" accept=".txt,text/plain" aria-label="Nhập phụ đề tiếng Việt từ file txt" onChange={event => importText(event, setVietnamese)} /></label>
          </div>
          <textarea id="shadowing-vietnamese" rows={7} maxLength={150000} value={vietnamese} onChange={event => setVietnamese(event.target.value)} placeholder={'0:00\nXin chào.\n\n0:03\nRất vui được gặp bạn.'} />
        </div>
        <div className="catalog-field-grid">
          <label>Kênh hoặc tác giả <small>(tùy chọn)</small><input name="author" maxLength={100} defaultValue={value?.author} placeholder="Để trống để ghi nguồn YouTube" /></label>
          <label><span>Kết thúc luyện ở giây <span aria-hidden="true">*</span></span><input name="end" type="number" required min={1} max={86400} defaultValue={value?.end} placeholder="Ví dụ: 30" /><small>Phải lớn hơn mốc phụ đề cuối cùng.</small></label>
        </div>
      </fieldset>
      {reading && <p role="status">Đang đọc phụ đề…</p>}
      {error && <p className="shadowing-editor-error" role="alert">{error}</p>}
      <div className="actions"><button disabled={saving || reading}>{saving ? 'Đang lưu…' : 'Lưu bản nháp'}</button><button type="button" className="secondary" disabled={saving} onClick={onCancel}>Hủy</button></div>
    </form>
  </Panel>
}
