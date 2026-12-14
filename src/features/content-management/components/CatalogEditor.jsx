import { useState } from 'react'
import { Panel } from '../../../shared/ui/UI.jsx'
import { parseCatalogItem } from '../catalog.js'
import { practiceLetters } from '../../hangul/index.js'
import ShadowingEditor from './ShadowingEditor.jsx'

function canonicalLetter(text) {
  return practiceLetters.find(letter => letter.text === text)
}

export default function CatalogEditor(props) {
  return props.kind === 'shadowing' ? <ShadowingEditor {...props} /> : <StructuredCatalogEditor {...props} />
}

function initialRows(kind, value) {
  if (kind === 'topik') return value?.questions.map(question => ({
    section: question.section, prompt: question.prompt, source: question.audio ?? question.korean,
    options: question.options.join('\n'), correct: question.correct + 1,
  })) ?? [{ section: 'Đọc', prompt: '', source: '', options: '', correct: 1 }]
  if (kind === 'recognition') return []
  return []
}

function StructuredCatalogEditor({ kind, value, onSave, onCancel, saving }) {
  const [rows, setRows] = useState(() => initialRows(kind, value))
  const [error, setError] = useState('')
  const [hangulText, setHangulText] = useState(value?.text ?? '')
  const [hangulPaths, setHangulPaths] = useState(() => value?.paths ?? [])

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
          <label>Chữ Hangul<input name="text" required maxLength={1} placeholder="Ví dụ: ㅠ" value={hangulText} onChange={event => {
            const text = event.target.value
            setHangulText(text)
            const sample = canonicalLetter(text)
            setHangulPaths(sample?.paths ?? [])
          }} /></label>
          <label>Âm đọc (viết bằng Hangul)<input name="sound" required maxLength={80} placeholder="Ví dụ: 유, không nhập yu" defaultValue={value?.sound} /></label>
          <label>Từ ví dụ (tiếng Hàn)<input name="word" required maxLength={80} placeholder="Ví dụ: 우유" defaultValue={value?.word} /></label>
          <label>Nghĩa tiếng Việt<input name="meaning" required maxLength={140} placeholder="Ví dụ: Sữa" defaultValue={value?.meaning} /></label>
        </div>
        <label>Hướng dẫn viết<textarea name="note" required rows={2} maxLength={400} placeholder="Mô tả bằng lời, ví dụ: Viết nét ngang trước, rồi hai nét dọc từ trên xuống." defaultValue={value?.note} /></label>
        <div className="stroke-template-notice" role="status">
          {canonicalLetter(hangulText)
            ? <>Đã tự điền mẫu nét chuẩn cho <strong lang="ko">{hangulText}</strong> ({hangulPaths.length} nét).</>
            : 'Nhập một chữ Hangul có trong thư viện mẫu để tự điền nét chuẩn.'}
          <input type="hidden" name="paths" value={hangulPaths.join('\n')} />
        </div>
      </> : kind === 'recognition' ? <>
        <label>Tiêu đề<input name="title" required maxLength={140} defaultValue={value?.title} placeholder="Ví dụ: Nhận diện chữ ㅏ" /></label>
        <div className="catalog-field-grid">
          <label>Kiểu câu hỏi<select name="mode" defaultValue={value?.mode ?? 'MEANING'}><option value="MEANING">Nhìn chữ, chọn âm/ý nghĩa</option><option value="LISTENING">Nghe âm, chọn chữ</option></select></label>
          <label>Đáp án đúng (số thứ tự)<input name="correct" type="number" min={1} max={6} required defaultValue={(value?.correct ?? 0) + 1} /></label>
        </div>
        <label>Chữ hoặc âm tiếng Hàn<input name="prompt" required maxLength={120} defaultValue={value?.prompt} placeholder="Ví dụ: ㅏ hoặc 아" /></label>
        <label>Giải thích<textarea name="explanation" required rows={2} maxLength={400} defaultValue={value?.explanation} placeholder="Ví dụ: ㅏ phát âm là a." /></label>
        <label>Lựa chọn, mỗi đáp án một dòng<textarea name="options" required rows={5} maxLength={800} defaultValue={value?.options?.join('\n')} placeholder={'ㅏ\nㅓ\nㅗ'} /></label>
      </> : <>
        <label>Tiêu đề<input name="title" required maxLength={140} defaultValue={value?.title} /></label>
        <div className="catalog-field-grid">
          <label>Cấp độ<select name="level" defaultValue={value?.level}><option>TOPIK I</option><option>TOPIK II</option></select></label>
          <label>Thời lượng (phút)<input name="duration" type="number" required min={1} max={300} defaultValue={value?.duration ?? 10} /></label>
        </div>
        {rows.map((_, index) => <fieldset key={index} className="catalog-editor-row">
          <legend>Câu hỏi {index + 1}</legend>
            <div className="catalog-field-grid">
              <label>Phần thi<select {...field(index, 'section')}><option>Đọc</option><option>Nghe</option></select></label>
              <label>Số thứ tự đáp án đúng<input type="number" min={1} max={4} required {...field(index, 'correct')} /></label>
            </div>
            <label>Đề bài<input required maxLength={400} {...field(index, 'prompt')} /></label>
            <label>{rows[index].section === 'Nghe' ? 'Lời đọc mẫu tiếng Hàn' : 'Đoạn đọc tiếng Hàn'}<textarea required rows={2} maxLength={1200} {...field(index, 'source')} /></label>
            <label>Lựa chọn, mỗi đáp án một dòng<textarea required rows={4} maxLength={1200} {...field(index, 'options')} /></label>
          {rows.length > 1 && <button type="button" className="secondary"
            onClick={() => setRows(items => items.filter((_, i) => i !== index))}>Bỏ dòng {index + 1}</button>}
        </fieldset>)}
        <button type="button" className="secondary" onClick={() => setRows(items => [...items, ...initialRows(kind)])}>
          Thêm câu hỏi
        </button>
      </>}
      {error && <p role="alert">{error}</p>}
      <div className="actions"><button type="submit" disabled={saving}>{saving ? 'Đang lưu…' : 'Lưu bản nháp'}</button><button type="button" className="secondary" disabled={saving} onClick={onCancel}>Hủy</button></div>
    </form>
  </Panel>
}
