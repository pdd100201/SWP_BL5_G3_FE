import { useEffect, useState } from 'react'
import { catalogKinds } from './catalogFields.js'
import { readCatalog, uploadBlogImage } from './catalogApi.js'
import { useLandingLanguage, useText } from '../language-settings/index.js'

function Field({ label, value, onChange, type = 'text', required = false }) {
  const [language] = useLandingLanguage(); const t = useText(language)
  return <label className={'extended-field' + (type === 'textarea' ? ' extended-field-wide' : '')}><span>{t(label)}{required ? ' *' : ''}</span>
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

function SoundRows({ values = [], onChange }) {
  const [language] = useLandingLanguage(); const t = useText(language)
  return <fieldset className="extended-rows"><legend>{t('Các âm trong chặng')}</legend>
    {values.map((value, index) => <div className="extended-nested-row" key={index}>
      <strong>{t('Âm')} {index + 1}</strong>
      <Field label="Âm tiếng Hàn" required value={value.hangul} onChange={hangul => onChange(values.map((entry, at) => at === index ? { ...entry, hangul } : entry))} />
      <Field label="Phiên âm" value={value.romanization} onChange={romanization => onChange(values.map((entry, at) => at === index ? { ...entry, romanization } : entry))} />
      <Field label="Ghi chú phát âm" type="textarea" value={value.guidance} onChange={guidance => onChange(values.map((entry, at) => at === index ? { ...entry, guidance } : entry))} />
      <button className="secondary" type="button" disabled={!value.hangul} onClick={() => { window.speechSynthesis?.cancel(); const utterance = new window.SpeechSynthesisUtterance(value.hangul); utterance.lang = 'ko-KR'; window.speechSynthesis?.speak(utterance) }}>{t('Nghe thử')}</button>
      <button className="secondary" type="button" aria-label={t('Xóa âm') + ' ' + (index + 1)} onClick={() => onChange(values.filter((_, at) => at !== index))}>{t('Xóa')}</button>
    </div>)}
    {!values.length && <p>{t('Chưa có âm nào.')}</p>}
    <button className="secondary" type="button" onClick={() => onChange([...values, { hangul: '', romanization: '', guidance: '' }])}>{t('Thêm âm')}</button>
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

function GrammarRows({ topics, values = [], onChange }) {
  const [language] = useLandingLanguage(); const t = useText(language)
  return <fieldset className="extended-rows"><legend>{t('Ngữ pháp trong bài')}</legend>
    {values.map((item, index) => <div className="extended-nested-row" key={index}>
      <strong>{t('Ngữ pháp')} {index + 1}</strong>
      <label className="extended-field"><span>{t('Chọn ngữ pháp')}</span><select required value={item.code} onChange={event => onChange(values.map((entry, at) => at === index ? { ...entry, code: event.target.value } : entry))}><option value="">{t('Chọn ngữ pháp')}</option>{topics.map(topic => <option key={topic.code} value={topic.code}>{topic.label} ({topic.code})</option>)}</select></label>
      <Field label={t('Ghi chú ngữ pháp')} type="textarea" value={item.note} onChange={note => onChange(values.map((entry, at) => at === index ? { ...entry, note } : entry))} />
      <button className="secondary" type="button" aria-label={t('Xóa ngữ pháp') + ' ' + (index + 1)} onClick={() => onChange(values.filter((_, at) => at !== index))}>{t('Xóa')}</button>
    </div>)}
    {!values.length && <p>{t('Chưa có mục nào.')}</p>}
    <button className="secondary" type="button" onClick={() => onChange([...values, { code: '', note: '' }])}>{t('Thêm mục')}</button>
  </fieldset>
}

export default function ExtendedCatalogEditor({ kind, editor, onChange, onSave, busy, error }) {
  const [language] = useLandingLanguage(); const t = useText(language)
  const { data } = editor
  const [grammarTopics, setGrammarTopics] = useState([])
  const [grammarCategories, setGrammarCategories] = useState([])
  const [grammarLevels, setGrammarLevels] = useState([])
  const [customGrammarCategory, setCustomGrammarCategory] = useState(false)
  const [readingCollections, setReadingCollections] = useState([])
  const [collectionsError, setCollectionsError] = useState(false)
  const [grammarError, setGrammarError] = useState(false)
  const [sounds, setSounds] = useState([])
  const [soundTopics, setSoundTopics] = useState([])
  const [customSoundGroup, setCustomSoundGroup] = useState(false)

  //   Blog
  const [blogCategories, setBlogCategories] = useState([])
  const [customBlogCategory, setCustomBlogCategory] = useState(false)
  useEffect(() => {
    if (kind !== 'grammar') return undefined
    const controller = new AbortController()
    async function loadCategories() {
      const first = await readCatalog('grammar', { status: 'ALL', size: 100 }, controller.signal)
      const pages = Math.ceil(first.total / 100)
      const rest = await Promise.all(Array.from({ length: Math.max(0, pages - 1) }, (_, index) => readCatalog('grammar', { status: 'ALL', size: 100, page: index + 1 }, controller.signal)))
      if (!controller.signal.aborted) {
        const items = [first, ...rest].flatMap(page => page.items)
        setGrammarCategories([...new Set(items.flatMap(item => [item.draft?.category, item.published?.category]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'vi')))
        setGrammarLevels([...new Set(items.flatMap(item => [item.draft?.level, item.published?.level]).map(Number).filter(level => Number.isInteger(level) && level > 0))].sort((a, b) => a - b))
      }
    }
    loadCategories().catch(() => {})
    return () => controller.abort()
  }, [kind])
  useEffect(() => {
    if (kind !== 'blog') return undefined
    const controller = new AbortController()
    readCatalog('blog', { status: 'ALL', size: 100 }, controller.signal)
      .then(result => { if (!controller.signal.aborted) setBlogCategories([...new Set(result.items.flatMap(item => [item.draft?.category, item.published?.category]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'vi'))) })
      .catch(() => {})
    return () => controller.abort()
  }, [kind])
  useEffect(() => {
    if (kind !== 'reading' && kind !== 'pronunciation' && kind !== 'sounds') return undefined
    const controller = new AbortController()
    async function load() {
      const first = await readCatalog('grammar', { status: 'PUBLISHED', size: 100 }, controller.signal)
      const pages = Math.ceil(first.total / 100)
      const rest = await Promise.all(Array.from({ length: Math.max(0, pages - 1) }, (_, index) => readCatalog('grammar', { status: 'PUBLISHED', size: 100, page: index + 1 }, controller.signal)))
      if (!controller.signal.aborted) setGrammarTopics([first, ...rest].flatMap(page => page.items).filter(item => item.published).map(item => ({ code: item.id, label: item.published.title || item.published.hangul || item.published.pattern || item.id })))
    }
    if (kind === 'reading') load().catch(() => { if (!controller.signal.aborted) setGrammarError(true) })
    async function loadCollections() {
      const first = await readCatalog('reading', { status: 'PUBLISHED', size: 100 }, controller.signal)
      const pages = Math.ceil(first.total / 100)
      const rest = await Promise.all(Array.from({ length: Math.max(0, pages - 1) }, (_, index) => readCatalog('reading', { status: 'PUBLISHED', size: 100, page: index + 1 }, controller.signal)))
      if (!controller.signal.aborted) setReadingCollections([...new Map([first, ...rest].flatMap(page => page.items).filter(item => item.published?.collectionCode).map(item => [item.published.collectionCode, { code: item.published.collectionCode, title: item.published.collectionTitle }])).values()])
    }
    if (kind === 'reading') loadCollections().catch(() => { if (!controller.signal.aborted) setCollectionsError(true) })
    async function loadSounds() {
      const first = await readCatalog('sounds', { status: 'PUBLISHED', size: 100 }, controller.signal)
      const pages = Math.ceil(first.total / 100)
      const rest = await Promise.all(Array.from({ length: Math.max(0, pages - 1) }, (_, index) => readCatalog('sounds', { status: 'PUBLISHED', size: 100, page: index + 1 }, controller.signal)))
      if (!controller.signal.aborted) {
        const items = [first, ...rest].flatMap(page => page.items).map(item => ({ code: item.id, ...(item.published || {}) }))
        setSounds(items)
        setSoundTopics([...new Set(items.map(item => item.group || item.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'vi')))
      }
    }
    if (kind === 'sounds') loadSounds().then(() => {}).catch(() => { if (!controller.signal.aborted) setCollectionsError(true) })
    return () => controller.abort()
  }, [kind])
  const update = patch => onChange({ ...editor, data: { ...data, ...patch }, dirty: true })
  const [uploadingImage, setUploadingImage] = useState(false)
  const [imageError, setImageError] = useState('')
  async function handleBlogImage(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) {
      setImageError('Chọn ảnh có dung lượng tối đa 10MB.')
      return
    }
    setImageError('')
    setUploadingImage(true)
    try { update({ coverImage: (await uploadBlogImage(file)).url }) }
    catch (problem) { setImageError(problem.message || 'Không tải được ảnh.') }
    finally { setUploadingImage(false) }
  }
  function previewHangul() {
    if (!data.hangul || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(data.hangul)
    utterance.lang = 'ko-KR'
    utterance.rate = 0.82
    window.speechSynthesis.speak(utterance)
  }
  return <form className="extended-editor panel" onSubmit={event => { event.preventDefault(); onSave() }}>
    <h2>{t(editor.isNew ? 'Tạo bản nháp' : 'Chỉnh sửa bản nháp')}</h2>
    <p>{t('Bản đang công bố được giữ đến khi công bố bản nháp mới. Các trường có * là bắt buộc.')}</p>
    <fieldset disabled={busy || uploadingImage} className="extended-editor-fields">
      {kind !== 'podcasts' && kind !== 'reading' && kind !== 'pronunciation' && kind !== 'sounds' && kind !== 'blog' && <label className="extended-field"><span>{t('Mã học liệu')} *</span>
        <input value={editor.id} readOnly={!editor.isNew} required maxLength={80} onChange={event => onChange({ ...editor, id: event.target.value, dirty: true })} />
        <small>{t('1–80 chữ Latin, chữ số, dấu gạch ngang hoặc gạch dưới. Không đổi mã sau khi tạo.')}</small>
      </label>}
      {kind === 'blog' && !editor.isNew && <p className="extended-field"><span>Đường dẫn bài viết</span><code>{editor.id}</code></p>}
      {kind === 'reading' && <><Field label="Tiêu đề" required value={data.title} onChange={title => update({ title })} />
        <label className="extended-field"><span>{t('Cấp độ')} *</span><select required value={data.level ?? ''} onChange={event => update({ level: Number(event.target.value) || '' })}><option value="">{t('Chọn cấp độ')}</option>{[1, 2, 3, 4, 5, 6].map(level => <option key={level} value={level}>TOPIK {level}</option>)}</select></label>
      </>}
      {kind === 'pronunciation' && <Field label="Tên chặng" required value={data.title} onChange={title => update({ title })} />}
      {kind === 'pronunciation' && <><label className="extended-field"><span>{t('Chặng số')} *</span><input type="number" min="1" max="999" required value={data.displayOrder ?? ''} onChange={event => update({ displayOrder: event.target.value === '' ? '' : Number(event.target.value) })} /></label><Field label="Mô tả chặng" type="textarea" value={data.description} onChange={description => update({ description })} /></>}
      <div className="extended-field-grid">{catalogKinds[kind].fields.filter(([key]) => (kind !== 'podcasts' || key !== 'videoId') && (kind !== 'sounds' || key !== 'audioUrl') && (kind !== 'reading' && kind !== 'pronunciation' || !['title', 'collectionCode', 'collectionTitle'].includes(key))).map(([key, label, type]) => kind === 'sounds' && key === 'hangul'
        ? <label className="extended-field" key={key}><span>{t(label)} *</span><div className="extended-inline-field"><input value={data[key] ?? ''} required onChange={event => update({ [key]: event.target.value })} /><button type="button" className="secondary" disabled={!data.hangul} onClick={previewHangul}>{t('Nghe thử')}</button></div></label>
        : kind === 'sounds' && key === 'group'
        ? <div key={key} className="extended-field"><label className="extended-field"><span>{t(label)} *</span><select required value={customSoundGroup || (data.group && !soundTopics.includes(data.group)) ? '__other__' : data.group ?? ''} onChange={event => { setCustomSoundGroup(event.target.value === '__other__'); update({ group: event.target.value === '__other__' ? '' : event.target.value }) }}><option value="">Chọn chủ đề</option>{soundTopics.map(topic => <option key={topic} value={topic}>{topic}</option>)}<option value="__other__">Khác</option></select></label>{(customSoundGroup || (data.group && !soundTopics.includes(data.group))) && <label className="extended-field"><span>Tên chủ đề khác *</span><input required maxLength={80} value={data.group ?? ''} onChange={event => update({ group: event.target.value })} /></label>}</div>
        : kind === 'podcasts' && key === 'url'
        ? <label className="extended-field" key={key}><span>{t('Liên kết podcast hoặc video')}</span><input type="url" placeholder="https://www.youtube.com/…" value={data.url ?? ''} onChange={event => update({ url: event.target.value })} /><small>{t('Dán đường link YouTube, Spotify hoặc nguồn khác. Mã video sẽ được lấy tự động khi cần.')}</small></label>
        : kind === 'blog' && key === 'category'
        ? <div key={key} className="extended-field"><label className="extended-field"><span>Phân loại</span><select value={customBlogCategory || data.category && !blogCategories.includes(data.category) ? '__other__' : data.category ?? ''} onChange={event => { setCustomBlogCategory(event.target.value === '__other__'); update({ category: event.target.value === '__other__' ? '' : event.target.value }) }}><option value="">Chọn phân loại</option>{blogCategories.map(category => <option key={category} value={category}>{category}</option>)}<option value="__other__">Phân loại mới…</option></select></label>{(customBlogCategory || data.category && !blogCategories.includes(data.category)) && <label className="extended-field"><span>Tên phân loại mới</span><input maxLength={80} value={data.category ?? ''} onChange={event => update({ category: event.target.value })} /></label>}</div>
        : kind === 'grammar' && key === 'level'
        ? <label className="extended-field" key={key}><span>{t(label)} *</span><select required value={data.level ?? ''} onChange={event => update({ level: Number(event.target.value) || '' })}><option value="">{t('Chọn cấp độ')}</option>{data.level && !grammarLevels.includes(Number(data.level)) && <option value={data.level}>TOPIK {data.level}</option>}{grammarLevels.map(level => <option key={level} value={level}>TOPIK {level}</option>)}</select></label>
        : kind === 'grammar' && key === 'category'
        ? <div key={key} className="extended-field"><label className="extended-field"><span>{t(label)} *</span><select required value={customGrammarCategory ? '__new__' : data.category ?? ''} onChange={event => { setCustomGrammarCategory(event.target.value === '__new__'); update({ category: event.target.value === '__new__' ? '' : event.target.value }) }}><option value="">{t('Chọn phân loại')}</option>{data.category && !grammarCategories.includes(data.category) && !customGrammarCategory && <option value={data.category}>{data.category}</option>}{grammarCategories.map(category => <option key={category} value={category}>{category}</option>)}<option value="__new__">Phân loại mới…</option></select></label>{customGrammarCategory && <label className="extended-field"><span>Tên phân loại mới *</span><input required maxLength={80} value={data.category ?? ''} onChange={event => update({ category: event.target.value })} /></label>}</div>
        : <Field key={key} label={t(kind === 'podcasts' && key === 'channel' ? 'Tên kênh' : label)} type={type === 'textarea' || type === 'url' ? type : 'text'} required={type === 'required'} value={data[key]} onChange={text => update({ [key]: text })} />)}</div>
      {kind === 'grammar' && <ObjectRows title={t('Ví dụ')} values={data.examples} fields={[[ 'korean', t('Tiếng Hàn'), 'required' ], [ 'translation', t('Bản dịch'), 'required' ]]} create={() => ({ korean: '', translation: '' })} onChange={examples => update({ examples })} />}
      {kind === 'sounds' && <ObjectRows title="Ví dụ sử dụng" values={data.examples} fields={[[ 'korean', 'Ví dụ tiếng Hàn', 'required' ], [ 'translation', 'Nghĩa ví dụ', 'required' ]]} create={() => ({ korean: '', translation: '' })} onChange={examples => update({ examples })} />}
      {kind === 'pronunciation' && <SoundRows values={data.sounds ?? []} onChange={sounds => update({ sounds })} />}
      {kind === 'reading' && <>
        <GrammarRows topics={grammarTopics} values={data.grammarItems?.length ? data.grammarItems : (data.grammarCodes?.length ? data.grammarCodes.map(code => ({ code, note: '' })) : (data.grammarCode ? [{ code: data.grammarCode, note: data.grammarNote ?? '' }] : []))} onChange={grammarItems => update({ grammarItems, grammarCodes: grammarItems.map(item => item.code).filter(Boolean), grammarCode: grammarItems.find(item => item.code)?.code ?? '', grammarNote: grammarItems.find(item => item.code)?.note ?? '' })} />
        {grammarError && <small role="alert">{t('Không tải được danh sách ngữ pháp. Hãy tải lại trang rồi thử lại.')}</small>}
      </>}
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
        <label className="extended-field"><span>Ảnh bìa bài viết</span><input type="file" accept="image/*" onChange={handleBlogImage} disabled={uploadingImage} /><small>{uploadingImage ? 'Đang tải ảnh lên Cloudinary…' : 'Tối đa 10MB. Ảnh được tải lên khi chọn.'}</small></label>
        {imageError && <p role="alert">{imageError}</p>}
        {data.coverImage && <div><img src={data.coverImage} alt="Ảnh bìa xem trước" style={{ maxWidth: '240px', maxHeight: '140px', objectFit: 'cover' }} /><button type="button" className="secondary" onClick={() => update({ coverImage: '' })}>Gỡ ảnh bìa</button></div>}
        <StringRows title="Chữ trang trí bìa" label="Dòng chữ" values={data.cover} onChange={cover => update({ cover })} />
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
      <button type="submit" disabled={busy || uploadingImage}>{busy ? t('Đang xử lý…') : t('Lưu bản nháp')}</button>
      <span>{editor.dirty ? t('Có thay đổi chưa lưu') : t('Chưa có thay đổi mới')}</span>
    </div>
  </form>
}
