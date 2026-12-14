import { catalogKinds } from './catalogFields.js'

function Field({ label, value, onChange, type = 'text', required = false }) {
  return <label className="extended-field"><span>{label}{required ? ' *' : ''}</span>
    {type === 'textarea'
      ? <textarea rows={4} value={value ?? ''} onChange={event => onChange(event.target.value)} required={required} />
      : <input type={type} value={value ?? ''} onChange={event => onChange(event.target.value)} required={required} />}
  </label>
}

function StringRows({ title, values = [], onChange, label = 'Nội dung' }) {
  return <fieldset className="extended-rows"><legend>{title}</legend>
    {values.map((value, index) => <div className="extended-string-row" key={index}>
      <Field label={label + ' ' + (index + 1)} value={value} required onChange={text => onChange(values.map((entry, at) => at === index ? text : entry))} />
      <button className="secondary" type="button" aria-label={'Xóa ' + label.toLowerCase() + ' ' + (index + 1)} onClick={() => onChange(values.filter((_, at) => at !== index))}>Xóa</button>
    </div>)}
    {!values.length && <p>Chưa có mục nào.</p>}
    <button className="secondary" type="button" onClick={() => onChange([...values, ''])}>Thêm {label.toLowerCase()}</button>
  </fieldset>
}

function ObjectRows({ title, values = [], fields, create, onChange, children }) {
  return <fieldset className="extended-rows"><legend>{title}</legend>
    {values.map((value, index) => {
      const update = patch => onChange(values.map((entry, at) => at === index ? { ...entry, ...patch } : entry))
      return <div className="extended-nested-row" key={index}>
        <strong>{title} {index + 1}</strong>
        {fields.map(([key, label, type]) => <Field key={key} label={label} type={type === 'textarea' ? type : 'text'} required={type === 'required'} value={value[key]} onChange={text => update({ [key]: text })} />)}
        {children?.(value, update, index)}
        <button className="secondary" type="button" onClick={() => onChange(values.filter((_, at) => at !== index))}>Xóa mục {index + 1}</button>
      </div>
    })}
    {!values.length && <p>Chưa có mục nào.</p>}
    <button className="secondary" type="button" onClick={() => onChange([...values, create()])}>Thêm mục</button>
  </fieldset>
}

export default function ExtendedCatalogEditor({ kind, editor, onChange, onSave, onCancel, busy }) {
  const { data } = editor
  const update = patch => onChange({ ...editor, data: { ...data, ...patch }, dirty: true })
  return <form className="extended-editor panel" onSubmit={event => { event.preventDefault(); onSave() }}>
    <h2>{editor.isNew ? 'Tạo bản nháp' : 'Chỉnh sửa bản nháp'}</h2>
    <p>Bản đang công bố được giữ đến khi công bố bản nháp mới. Các trường có * là bắt buộc.</p>
    <fieldset disabled={busy} className="extended-editor-fields">
      <label className="extended-field"><span>Mã học liệu *</span>
        <input value={editor.id} readOnly={!editor.isNew} required maxLength={80} pattern="[A-Za-z0-9_-]{1,80}" onChange={event => onChange({ ...editor, id: event.target.value, dirty: true })} />
        <small>1–80 chữ Latin, chữ số, dấu gạch ngang hoặc gạch dưới. Không đổi mã sau khi tạo.</small>
      </label>
      <div className="extended-field-grid">{catalogKinds[kind].fields.map(([key, label, type]) => <Field key={key} label={label} type={type === 'textarea' || type === 'url' ? type : 'text'} required={type === 'required'} value={data[key]} onChange={text => update({ [key]: text })} />)}</div>
      {kind === 'grammar' && <ObjectRows title="Ví dụ" values={data.examples} fields={[[ 'korean', 'Tiếng Hàn', 'required' ], [ 'translation', 'Bản dịch', 'required' ]]} create={() => ({ korean: '', translation: '' })} onChange={examples => update({ examples })} />}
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
          <label className="extended-field"><span>Đáp án đúng cho câu {index + 1} *</span>
            <select value={question.correct} required onChange={event => change({ correct: Number(event.target.value) })}>
              {(question.options ?? []).map((option, at) => <option key={at} value={at}>{at + 1}. {option || '(chưa nhập)'}</option>)}
            </select>
          </label>
        </>}
      </ObjectRows>}
      {kind === 'blog' && <>
        <StringRows title="Ảnh bìa" label="Ảnh bìa" values={data.cover} onChange={cover => update({ cover })} />
        <ObjectRows title="Phần bài viết" values={data.sections} fields={[[ 'title', 'Tiêu đề phần', 'required' ], [ 'text', 'Nội dung', 'textarea' ]]} create={() => ({ title: '', text: '' })} onChange={sections => update({ sections })} />
        <fieldset className="extended-rows"><legend>Hoạt động liên quan</legend>
          <label className="extended-checkbox"><input type="checkbox" checked={data.activity != null} onChange={event => update({ activity: event.target.checked ? { path: '', label: '' } : null })} />Thêm liên kết hoạt động</label>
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
    <div className="extended-actions">
      <button type="submit" disabled={busy}>{busy ? 'Đang xử lý…' : 'Lưu bản nháp'}</button>
      <button type="button" className="secondary" disabled={busy} onClick={onCancel}>Đóng biểu mẫu</button>
      <span>{editor.dirty ? 'Có thay đổi chưa lưu' : 'Chưa có thay đổi mới'}</span>
    </div>
  </form>
}
