import { catalogKinds } from './catalogFields.js'
import { useLandingLanguage, useText } from '../language-settings/index.js'

function Field({ label, value, onChange, type = 'text', required = false }) {
  const [language] = useLandingLanguage(); const t = useText(language)
  return <label className="extended-field"><span>{t(label)}{required ? ' *' : ''}</span>
    {type === 'textarea'
      ? <textarea rows={4} value={value ?? ''} onChange={event => onChange(event.target.value)} required={required} />
      : <input type={type} value={value ?? ''} onChange={event => onChange(event.target.value)} required={required} />}
  </label>
}

function StringRows({ title, values = [], onChange, label = 'Nội dung' }) {
  const [language] = useLandingLanguage(); const t = useText(language)
  return <fieldset className="extended-rows"><legend>{t(title)}</legend>
    {values.map((value, index) => <div className="extended-string-row" key={index}>
      <Field label={t(label) + ' ' + (index + 1)} value={value} required onChange={text => onChange(values.map((entry, at) => at === index ? text : entry))} />
      <button className="secondary" type="button" aria-label={t('Xóa') + ' ' + t(label).toLowerCase() + ' ' + (index + 1)} onClick={() => onChange(values.filter((_, at) => at !== index))}>{t('Xóa')}</button>
    </div>)}
    {!values.length && <p>{t('Chưa có mục nào.')}</p>}
    <button className="secondary" type="button" onClick={() => onChange([...values, ''])}>{t('Thêm')} {t(label).toLowerCase()}</button>
  </fieldset>
}

function ObjectRows({ title, values = [], fields, create, onChange, children }) {
  const [language] = useLandingLanguage(); const t = useText(language)
  return <fieldset className="extended-rows"><legend>{t(title)}</legend>
    {values.map((value, index) => {
      const update = patch => onChange(values.map((entry, at) => at === index ? { ...entry, ...patch } : entry))
      return <div className="extended-nested-row" key={index}>
        <strong>{t(title)} {index + 1}</strong>
        {fields.map(([key, label, type]) => <Field key={key} label={label} type={type === 'textarea' ? type : 'text'} required={type === 'required'} value={value[key]} onChange={text => update({ [key]: text })} />)}
        {children?.(value, update, index)}
        <button className="secondary" type="button" onClick={() => onChange(values.filter((_, at) => at !== index))}>{t('Xóa mục')} {index + 1}</button>
      </div>
    })}
    {!values.length && <p>{t('Chưa có mục nào.')}</p>}
    <button className="secondary" type="button" onClick={() => onChange([...values, create()])}>{t('Thêm mục')}</button>
  </fieldset>
}

export default function ExtendedCatalogEditor({ kind, editor, onChange, onSave, busy, error }) {
  const [language] = useLandingLanguage(); const t = useText(language)
  const { data } = editor
  const update = patch => onChange({ ...editor, data: { ...data, ...patch }, dirty: true })
  return <form className="extended-editor panel" onSubmit={event => { event.preventDefault(); onSave() }}>
    <h2>{t(editor.isNew ? 'Tạo bản nháp' : 'Chỉnh sửa bản nháp')}</h2>
    <p>{t('Bản đang công bố được giữ đến khi công bố bản nháp mới. Các trường có * là bắt buộc.')}</p>
    <fieldset disabled={busy} className="extended-editor-fields">
      {kind !== 'podcasts' && <label className="extended-field"><span>{t('Mã học liệu')} *</span>
        <input value={editor.id} readOnly={!editor.isNew} required maxLength={80} onChange={event => onChange({ ...editor, id: event.target.value, dirty: true })} />
        <small>{t('1–80 chữ Latin, chữ số, dấu gạch ngang hoặc gạch dưới. Không đổi mã sau khi tạo.')}</small>
      </label>}
      <div className="extended-field-grid">{catalogKinds[kind].fields.filter(([key]) => kind !== 'podcasts' || key !== 'videoId').map(([key, label, type]) => kind === 'podcasts' && key === 'url'
        ? <label className="extended-field" key={key}><span>{t('Liên kết podcast hoặc video')}</span><input type="url" placeholder="https://www.youtube.com/…" value={data.url ?? ''} onChange={event => update({ url: event.target.value })} /><small>{t('Dán đường link YouTube, Spotify hoặc nguồn khác. Mã video sẽ được lấy tự động khi cần.')}</small></label>
        : <Field key={key} label={t(kind === 'podcasts' && key === 'channel' ? 'Tên kênh' : label)} type={type === 'textarea' || type === 'url' ? type : 'text'} required={type === 'required'} value={data[key]} onChange={text => update({ [key]: text })} />)}</div>
      {kind === 'grammar' && <ObjectRows title={t('Ví dụ')} values={data.examples} fields={[[ 'korean', t('Tiếng Hàn'), 'required' ], [ 'translation', t('Bản dịch'), 'required' ]]} create={() => ({ korean: '', translation: '' })} onChange={examples => update({ examples })} />}
      {kind === 'pronunciation' && <StringRows title="Các âm trong bài" label="Mã âm" values={data.soundCodes} onChange={soundCodes => update({ soundCodes })} />}
      {kind === 'reading' && <ObjectRows title="Câu hỏi" values={data.questions} fields={[[ 'prompt', 'Câu hỏi', 'required' ], [ 'explanation', 'Giải thích', 'textarea' ]]} create={() => ({ prompt: '', options: ['', ''], correct: 0, explanation: '' })} onChange={questions => update({ questions })}>
        {(question, change, index) => <>
          <StringRows title="Lựa chọn" label="Đáp án" values={question.options} onChange={options => {
            // Removing a row before the correct answer shifts its index; deleting it selects the first remaining answer.
            let correct = question.correct
            if (options.length < question.options.length) {
              const removed = question.options.findIndex((option, at) => option !== options[at])
              if (removed < correct) correct -= 1
              else if (removed === correct) correct = 0
            }
            change({ options, correct: options.length ? Math.min(correct, options.length - 1) : 0 })
          }} />
          <label className="extended-field"><span>{t('Đáp án đúng cho câu')} {index + 1} *</span>
            <select value={question.correct} required onChange={event => change({ correct: Number(event.target.value) })}>
              {(question.options ?? []).map((option, at) => <option key={at} value={at}>{at + 1}. {option || t('(chưa nhập)')}</option>)}
            </select>
          </label>
        </>}
      </ObjectRows>}
      {kind === 'blog' && <>
        <StringRows title="Ảnh bìa" label="Ảnh bìa" values={data.cover} onChange={cover => update({ cover })} />
        <ObjectRows title="Phần bài viết" values={data.sections} fields={[[ 'title', 'Tiêu đề phần', 'required' ], [ 'text', 'Nội dung', 'textarea' ]]} create={() => ({ title: '', text: '' })} onChange={sections => update({ sections })} />
        <fieldset className="extended-rows"><legend>{t('Hoạt động liên quan')}</legend>
          <label className="extended-checkbox"><input type="checkbox" checked={data.activity != null} onChange={event => update({ activity: event.target.checked ? { path: '', label: '' } : null })} />{t('Thêm liên kết hoạt động')}</label>
          {data.activity != null && <>
            <Field label="Đường dẫn hoạt động" value={data.activity.path} required onChange={path => update({ activity: { ...data.activity, path } })} />
            <Field label="Nhãn liên kết" value={data.activity.label} required onChange={label => update({ activity: { ...data.activity, label } })} />
          </>}
        </fieldset>
      </>}
      {kind === 'tutors' && <>
        <StringRows title="Khu vực" label="Khu vực" values={data.locations} onChange={locations => update({ locations })} />
        <StringRows title="Chuyên môn" label="Chuyên môn" values={data.subjects} onChange={subjects => update({ subjects })} />
      </>}
    </fieldset>
    {error && <p className="extended-editor-error" role="alert">{t(error)}</p>}
    <div className="extended-actions">
      <button type="submit" disabled={busy}>{busy ? t('Đang xử lý…') : t('Lưu bản nháp')}</button>
      <span>{editor.dirty ? t('Có thay đổi chưa lưu') : t('Chưa có thay đổi mới')}</span>
    </div>
  </form>
}
