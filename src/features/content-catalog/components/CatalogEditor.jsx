import { useState } from 'react'
import { Panel } from '../../../shared/components/UI.jsx'
import { parseCatalogItem } from '../catalog.js'

function initialRows(kind, value) {
  if (kind === 'shadowing') return value?.cues ?? [{ start: '', korean: '', romanization: '', meaning: '' }]
  if (kind === 'topik') return value?.questions.map(question => ({
    section: question.section, prompt: question.prompt, source: question.audio ?? question.korean,
    options: question.options.join('\n'), correct: question.correct + 1,
  })) ?? [{ section: 'Đọc', prompt: '', source: '', options: '', correct: 1 }]
  return []
}

export default function CatalogEditor({ kind, value, onSave, onCancel, saving }) {
  const [rows, setRows] = useState(() => initialRows(kind, value))
  const [error, setError] = useState('')

  function field(index, name) {
    return {
      value: rows[index][name],
      onChange: event => {
        const next = event.target.value
        setRows(items => items.map((item, i) => i === index ? { ...item, [name]: next } : item))
      },
    }
  }

  return <Panel className="catalog-editor">
    <h2>{value ? 'Chỉnh sửa học liệu' : 'Thêm học liệu'}</h2>
    <form className="form" onSubmit={event => {
      event.preventDefault()
      const result = parseCatalogItem(kind, new FormData(event.currentTarget), rows)
      if (result.error) setError(result.error)
      else onSave(result.data)
    }}>
      {kind === 'hangul' ? <>
        <div className="catalog-field-grid">
          <label>Chữ Hangul<input name="text" required maxLength={1} defaultValue={value?.text} /></label>
          <label>Âm đọc<input name="sound" required maxLength={40} defaultValue={value?.sound} /></label>
          <label>Từ ví dụ<input name="word" required maxLength={80} defaultValue={value?.word} /></label>
          <label>Nghĩa tiếng Việt<input name="meaning" required maxLength={140} defaultValue={value?.meaning} /></label>
        </div>
        <label>Hướng dẫn viết<textarea name="note" required rows={2} maxLength={400} defaultValue={value?.note} /></label>
        <label>Nét SVG trên khung 300 × 300, mỗi nét một dòng
          <textarea name="paths" required rows={4} maxLength={4000} placeholder="M130 55 L130 245" defaultValue={value?.paths.join('\n')} />
        </label>
      </> : <>
        <label>Tiêu đề<input name="title" required maxLength={140} defaultValue={value?.title} /></label>
        {kind === 'shadowing' ? <div className="catalog-field-grid">
          <label>Kênh hoặc tác giả<input name="author" required maxLength={100} defaultValue={value?.author} /></label>
          <label>Mã video YouTube<input name="videoId" required maxLength={11} defaultValue={value?.videoId} /></label>
          <label>Kết thúc luyện ở giây<input name="end" type="number" required min={1} max={86400} defaultValue={value?.end} /></label>
        </div> : <div className="catalog-field-grid">
          <label>Cấp độ<select name="level" defaultValue={value?.level}><option>TOPIK I</option><option>TOPIK II</option></select></label>
          <label>Thời lượng (phút)<input name="duration" type="number" required min={1} max={300} defaultValue={value?.duration ?? 10} /></label>
        </div>}
        {rows.map((_, index) => <fieldset key={index} className="catalog-editor-row">
          <legend>{kind === 'shadowing' ? 'Mốc câu' : 'Câu hỏi'} {index + 1}</legend>
          {kind === 'shadowing' ? <div className="catalog-field-grid">
            <label>Mốc (giây)<input type="number" required min={0} {...field(index, 'start')} /></label>
            <label>Câu tiếng Hàn<input required maxLength={300} {...field(index, 'korean')} /></label>
            <label>Phiên âm<input maxLength={300} {...field(index, 'romanization')} /></label>
            <label>Bản dịch<input required maxLength={300} {...field(index, 'meaning')} /></label>
          </div> : <>
            <div className="catalog-field-grid">
              <label>Phần thi<select {...field(index, 'section')}><option>Đọc</option><option>Nghe</option></select></label>
              <label>Số thứ tự đáp án đúng<input type="number" min={1} max={4} required {...field(index, 'correct')} /></label>
            </div>
            <label>Đề bài<input required maxLength={400} {...field(index, 'prompt')} /></label>
            <label>{rows[index].section === 'Nghe' ? 'Lời đọc mẫu tiếng Hàn' : 'Đoạn đọc tiếng Hàn'}<textarea required rows={2} maxLength={1200} {...field(index, 'source')} /></label>
            <label>Lựa chọn, mỗi đáp án một dòng<textarea required rows={4} maxLength={1200} {...field(index, 'options')} /></label>
          </>}
          {rows.length > 1 && <button type="button" className="secondary"
            onClick={() => setRows(items => items.filter((_, i) => i !== index))}>Bỏ dòng {index + 1}</button>}
        </fieldset>)}
        <button type="button" className="secondary" onClick={() => setRows(items => [...items, ...initialRows(kind)])}>
          {kind === 'shadowing' ? 'Thêm mốc câu' : 'Thêm câu hỏi'}
        </button>
      </>}
      {error && <p role="alert">{error}</p>}
      <div className="actions"><button type="submit" disabled={saving}>{saving ? 'Đang lưu…' : 'Lưu bản nháp'}</button><button type="button" className="secondary" disabled={saving} onClick={onCancel}>Hủy</button></div>
    </form>
  </Panel>
}
