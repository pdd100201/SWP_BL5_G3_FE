import { useEffect, useMemo, useRef, useState } from 'react'
import { ConfirmModal, LinkButton, Page } from '../../shared/ui/UI.jsx'
import { readGameBoxConfig, saveGameBoxConfig } from './gameConfig.js'
import { createGameBoxQuestionId, gameBoxDefinitions, readGameBoxQuestions, saveGameBoxQuestions } from './gameBoxContent.js'
import { gameBoxExcelColumns, parseGameBoxWorkbook } from './gameBoxExcel.js'
import { questionFormValues, questionPreview, questionTokens } from './gameBoxQuestionView.js'
import './game-box.css'

const gameIds = Object.keys(gameBoxDefinitions)

// Chon bieu tuong theo hanh dong tren dong cau hoi.
function ActionIcon({ name }) {
  const paths = {
    edit: <><path d="M4 16.5V20h3.5L18.8 8.7a2.1 2.1 0 0 0-3-3L4 17.5" /><path d="m14.5 7.5 3 3" /></>,
    view: <><path d="M2.5 12s3.2-5 9.5-5 9.5 5 9.5 5-3.2 5-9.5 5-9.5-5-9.5-5Z" /><circle cx="12" cy="12" r="2.3" /></>,
    delete: <><path d="M4 7h16" /><path d="M9 7V4.5h6V7M7 7l.8 13h8.4L17 7M10 10.5v6M14 10.5v6" /></>,
  }
  return <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false">{paths[name]}</svg>
}

// Tao cac truong trong phu hop voi loai cau hoi dang them.
function emptyQuestion(gameId) {
  if (gameId === 'word_match') return { korean: '', meaning: '' }
  if (gameId === 'hangul_block') return { meaning: '', syllables: '' }
  if (gameId === 'audio_snap') return { word: '', meaning: '', firstOptions: '', secondOptions: '', answer: '' }
  return { prompt: '', correct: '', note: '' }
}

// Chuyen cau hoi cua tung tro sang cac truong de sua tren form.
function questionToForm(gameId, question) {
  return questionFormValues(gameId, question)
}

// Chuyen chuoi trong form thanh cau hoi co cau truc truoc khi luu.
function parseQuestion(gameId, fields) {
  const get = key => String(fields[key] ?? '').trim()
  if (gameId === 'word_match') {
    if (!get('korean') || !get('meaning')) throw new Error('Nhập từ tiếng Hàn và nghĩa tiếng Việt.')
    return { korean: get('korean'), meaning: get('meaning') }
  }
  if (gameId === 'hangul_block') {
    const syllables = get('syllables').split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => {
      const [char, rawJamos] = line.split('=')
      return { char: char?.trim(), jamos: (rawJamos ?? '').split(/[,\s]+/).map(value => value.trim()).filter(Boolean) }
    })
    if (!get('meaning') || !syllables.length || syllables.some(item => !item.char || item.jamos.length < 2)) throw new Error('Nhập nghĩa và mỗi khối theo dạng 마=ㅁ,ㅏ, mỗi dòng một khối.')
    return { meaning: get('meaning'), syllables }
  }
  if (gameId === 'audio_snap') {
    const split = key => get(key).split(/[,\n]+/).map(value => value.trim()).filter(Boolean)
    const firstOptions = split('firstOptions'); const secondOptions = split('secondOptions'); const answer = split('answer')
    if (!get('word') || !get('meaning') || firstOptions.length < 2 || secondOptions.length < 2 || answer.length !== 2 || !firstOptions.includes(answer[0]) || !secondOptions.includes(answer[1])) throw new Error('Nhập từ, nghĩa, tối thiểu 2 lựa chọn mỗi âm tiết và đáp án đúng thuộc danh sách lựa chọn.')
    return { word: get('word'), meaning: get('meaning'), firstOptions, secondOptions, answer }
  }
  const correct = get('correct').split(/\s+/).filter(Boolean)
  if (!get('prompt') || correct.length < 2 || !get('note')) throw new Error('Nhập câu hỏi, tối thiểu 2 thẻ từ đúng thứ tự và giải thích.')
  return { prompt: get('prompt'), correct, note: get('note') }
}

// Xac dinh muc do de loc cau hoi trong kho cua tro dang chon.
function questionLevel(gameId, question, index) {
  if (gameId === 'sentence_domino') return index === 2 ? 'TOPIK II' : 'TOPIK I'
  if (gameId === 'audio_snap') return 'Sơ cấp'
  return gameId === 'hangul_block' ? 'Hangul' : 'Từ vựng'
}

// Tao cau hoi / Sua cau hoi: Dung chung hop thoai cho ca tao moi va sua cau hoi.
function QuestionDialog({ gameId, value, onCancel, onSave }) {
  const dialog = useRef(null); const [fields, setFields] = useState(() => questionToForm(gameId, value ?? emptyQuestion(gameId))); const [error, setError] = useState('')
  useEffect(() => { if (!dialog.current?.open) dialog.current?.showModal() }, [])
  // Chi thay doi truong dang nhap, giu lai cac gia tri khac cua form.
  const set = (key, value) => setFields(previous => ({ ...previous, [key]: value }))
  const submit = event => { event.preventDefault(); try { onSave(parseQuestion(gameId, fields)) } catch (reason) { setError(reason.message) } }
  // Tao o nhap lien ket voi truong tuong ung cua cau hoi.
  const input = (key, label, options = {}) => <label className="game-question-field">{label}{options.multiline ? <textarea value={fields[key]} onChange={event => set(key, event.target.value)} rows={options.rows ?? 3} placeholder={options.placeholder} /> : <input value={fields[key]} onChange={event => set(key, event.target.value)} placeholder={options.placeholder} />}{options.help && <small>{options.help}</small>}</label>
  return <dialog ref={dialog} className="game-question-dialog" onClick={event => { if (event.target === event.currentTarget) onCancel() }} onClose={onCancel}>
    <form onSubmit={submit}><header><div><span className="eyebrow">GAME BOX</span><h2>{value?.id ? 'Chỉnh sửa câu hỏi' : 'Tạo câu hỏi mới'}</h2><p>{gameBoxDefinitions[gameId].label}</p></div><button type="button" className="dialog-close" onClick={onCancel} aria-label="Đóng">×</button></header>
      {error && <p className="game-admin-error" role="alert">{error}</p>}
      {gameId === 'word_match' && <>{input('korean', 'Từ tiếng Hàn', { placeholder: '학교' })}{input('meaning', 'Nghĩa tiếng Việt', { placeholder: 'Trường học' })}</>}
      {gameId === 'hangul_block' && <>{input('meaning', 'Nghĩa tiếng Việt', { placeholder: 'Trái tim / Tấm lòng' })}{input('syllables', 'Các khối âm tiết', { multiline: true, rows: 5, placeholder: '마=ㅁ,ㅏ\n음=ㅇ,ㅡ,ㅁ', help: 'Mỗi dòng một khối, theo dạng ký_tự=Jamo,Jamo.' })}</>}
      {gameId === 'audio_snap' && <>{input('word', 'Từ cần nghe', { placeholder: '학교' })}{input('meaning', 'Nghĩa tiếng Việt', { placeholder: 'Trường học' })}{input('firstOptions', 'Lựa chọn âm tiết 1', { placeholder: '학, 악, 한' })}{input('secondOptions', 'Lựa chọn âm tiết 2', { placeholder: '교, 꾜, 고' })}{input('answer', 'Đáp án đúng', { placeholder: '학, 교', help: 'Nhập đúng 2 âm tiết, theo thứ tự.' })}</>}
      {gameId === 'sentence_domino' && <>{input('prompt', 'Đề bài tiếng Việt', { multiline: true, rows: 2 })}{input('correct', 'Các thẻ từ đúng thứ tự', { placeholder: '저는 한국어를 공부해요' })}{input('note', 'Giải thích cấu trúc', { multiline: true, rows: 2 })}</>}
      <footer><button type="button" className="secondary" onClick={onCancel}>Hủy</button><button type="submit">Lưu câu hỏi</button></footer>
    </form>
  </dialog>
}

// Nhap Excel > Xem truoc nhap Excel / Dong hop le / Dong loi: Cho xem loi theo dong truoc khi xac nhan them vao kho.
function ImportDialog({ gameId, preview, onCancel, onConfirm }) {
  const dialog = useRef(null)
  useEffect(() => { if (!dialog.current?.open) dialog.current?.showModal() }, [])
  return <dialog ref={dialog} className="game-question-dialog game-import-dialog" onClick={event => { if (event.target === event.currentTarget) onCancel() }} onClose={onCancel}>
    <div className="game-import-shell"><header><div><span className="eyebrow">NHẬP DỮ LIỆU</span><h2>Xem trước nhập Excel</h2><p>{gameBoxDefinitions[gameId].label} · Cột yêu cầu: {gameBoxExcelColumns[gameId].join(', ')}</p></div><button type="button" className="dialog-close" onClick={onCancel} aria-label="Đóng">×</button></header>
      <div className="game-import-stats"><div><strong>{preview.items.length}</strong><span>Dòng hợp lệ</span></div><div className={preview.errors.length ? 'is-error' : ''}><strong>{preview.errors.length}</strong><span>Dòng lỗi</span></div></div>
      {!!preview.errors.length && <div className="game-import-errors" role="alert"><strong>Cần sửa trước khi nhập</strong><ul>{preview.errors.slice(0, 8).map(error => <li key={`${error.row}-${error.message}`}>Dòng {error.row}{error.column && ` · ${error.column}`}: {error.message}</li>)}</ul>{preview.errors.length > 8 && <p>… và {preview.errors.length - 8} lỗi khác.</p>}</div>}
      {!!preview.items.length && <div className="game-import-preview"><strong>Dữ liệu hợp lệ sẽ được thêm</strong>{preview.items.slice(0, 8).map(item => <div key={item.id || JSON.stringify(item)}><code>{item.id || 'Tự tạo ID'}</code><span>{item.korean || item.word || item.prompt || item.syllables?.map(value => value.char).join('')}</span><small>{item.meaning || item.note || 'Dữ liệu câu hỏi'}</small></div>)}</div>}
      <footer><button type="button" className="secondary" onClick={onCancel}>Hủy</button><button type="button" onClick={onConfirm} disabled={!preview.items.length || preview.errors.length}>Nhập dữ liệu</button></footer>
    </div>
  </dialog>
}

// Thiet lap tro choi > Cho phep nguoi hoc choi / Thoi gian moi luot / XP co ban / So vong moi luot: Chinh cac tham so cua tro dang chon truoc khi luu cau hinh.
function ConfigFields({ config, gameId, onChange, onSave }) {
  const item = config[gameId]
  return <section className="game-admin-config-panel" aria-label="Cấu hình phiên chơi">
    <header className="game-admin-config-heading"><div><span className="eyebrow">CẤU HÌNH PHIÊN CHƠI</span><h2>Thiết lập trò chơi</h2></div><label className="game-admin-switch"><span>Cho phép người học chơi</span><input type="checkbox" checked={item.enabled} onChange={event => onChange({ enabled: event.target.checked })} /></label></header>
    <div className="game-admin-config"><label>Thời gian mỗi lượt (giây)<input type="number" min="0" max="3600" value={item.durationSeconds} onChange={event => onChange({ durationSeconds: Math.max(0, Math.min(3600, Number(event.target.value) || 0)) })} /><small>0 = không giới hạn thời gian</small></label><label>XP cơ bản<input type="number" min="0" max="150" value={item.xp} onChange={event => onChange({ xp: Math.max(0, Math.min(150, Number(event.target.value) || 0)) })} /><small>Cộng khi hoàn thành lượt</small></label><label>Số vòng mỗi lượt<input type="number" min="1" max="20" value={item.rounds} onChange={event => onChange({ rounds: Math.max(1, Math.min(20, Number(event.target.value) || 1)) })} /><small>Số câu tối thiểu mỗi lượt</small></label><button type="button" onClick={onSave}>Lưu cấu hình</button></div>
  </section>
}

// Quan ly Game Box > Quan ly game va cau hoi: Hien danh sach tro khi chua chon kho cau hoi cu the.
function Overview({ config }) {
  return <Page title="Quản lý Game Box" description="Quản lý riêng từng trò chơi, cấu hình phiên và ngân hàng câu hỏi."><div className="game-admin-toolbar"><LinkButton to="/admin/catalog" secondary>← Khu quản trị</LinkButton></div><div className="game-admin-grid">{gameIds.map(id => { const item = gameBoxDefinitions[id]; return <article className="game-admin-card game-admin-overview-card" key={id}><span className="eyebrow">{item.icon} GAME BOX</span><h2>{item.label}</h2><p>{item.description}</p><dl><div><dt>Trạng thái</dt><dd>{config[id].enabled ? 'Đang bật' : 'Đang tắt'}</dd></div><div><dt>Số vòng</dt><dd>{config[id].rounds}</dd></div></dl><LinkButton to={'/admin/game-box/' + id}>Quản lý game và câu hỏi →</LinkButton></article> })}</div></Page>
}

// Dung gameId tren duong dan de chon kho cau hoi va cau hinh.
export default function GameBoxManagementPage({ gameId }) {
  const [config, setConfig] = useState(readGameBoxConfig); const [questions, setQuestions] = useState(() => gameId ? readGameBoxQuestions(gameId) : []); const [search, setSearch] = useState(''); const [levelFilter, setLevelFilter] = useState('all'); const [statusFilter, setStatusFilter] = useState('all'); const [editing, setEditing] = useState(null); const [deleting, setDeleting] = useState(null); const [importPreview, setImportPreview] = useState(null); const [notice, setNotice] = useState(''); const importInput = useRef(null)
  useEffect(() => { const sync = event => { setConfig(readGameBoxConfig()); if (!gameId || !event.detail || event.detail.gameId === gameId) setQuestions(gameId ? readGameBoxQuestions(gameId) : []) }; window.addEventListener('dami-game-box-config-changed', sync); window.addEventListener('dami-game-box-questions-changed', sync); return () => { window.removeEventListener('dami-game-box-config-changed', sync); window.removeEventListener('dami-game-box-questions-changed', sync) } }, [gameId])
  // Cap do / Trang thai: Loc ngay tren danh sach da tai, khong gui yeu cau moi khi go tu khoa.
  const filtered = useMemo(() => { const term = search.trim().toLocaleLowerCase('vi'); return gameId ? questions.map((question, index) => ({ question, index, level: questionLevel(gameId, question, index), status: 'Đang sử dụng' })).filter(row => (!term || JSON.stringify(row.question).toLocaleLowerCase('vi').includes(term)) && (levelFilter === 'all' || row.level === levelFilter) && (statusFilter === 'all' || row.status === statusFilter)) : [] }, [gameId, levelFilter, questions, search, statusFilter])
  if (!gameId) return <Overview config={config} />
  const definition = gameBoxDefinitions[gameId]
  if (!definition) return <Page title="Không tìm thấy Game Box"><LinkButton to="/admin/game-box">Về quản lý Game Box</LinkButton></Page>
  const updateConfig = patch => setConfig(value => ({ ...value, [gameId]: { ...value[gameId], ...patch } }))
  // Luu cau hinh: Ghi cau hinh vao trinh duyet va thong bao cho trang choi.
  const saveConfig = () => { saveGameBoxConfig(config); setNotice('Đã lưu cấu hình game.') }
  // Luu cau hoi: Neu co ma dang sua thi thay cau hoi cu, neu khong thi them cau moi.
  const saveQuestion = data => { const next = editing?.id ? questions.map(question => question.id === editing.id ? { ...question, ...data } : question) : [...questions, { id: createGameBoxQuestionId(gameId, questions), ...data }]; setQuestions(next); saveGameBoxQuestions(gameId, next); setEditing(null); setNotice('Đã lưu câu hỏi.') }
  // Quan ly Game Box > Nhap Excel: Doc tep de xem truoc, chua thay doi kho cau hoi o buoc chon tep.
  const handleImport = async event => { const file = event.target.files?.[0]; event.target.value = ''; if (!file) return; try { setImportPreview(parseGameBoxWorkbook(await file.arrayBuffer(), gameId, questions)) } catch (error) { setNotice(error.message || 'Không đọc được file Excel.') } }
  // Nhap du lieu: Chi ghi du lieu sau buoc xem truoc va xac nhan nhap.
  const confirmImport = () => { const imported = importPreview.items.map((item, index) => ({ ...item, id: item.id || createGameBoxQuestionId(gameId, [...questions, ...importPreview.items.slice(0, index)]) })); const next = [...questions, ...imported]; setQuestions(next); saveGameBoxQuestions(gameId, next); setImportPreview(null); setNotice(`Đã nhập ${imported.length} câu hỏi.`) }
  // Xoa cau hoi: Loc bo ma da xac nhan xoa roi luu danh sach con lai.
  const removeQuestion = () => { const next = questions.filter(question => question.id !== deleting); setQuestions(next); saveGameBoxQuestions(gameId, next); setDeleting(null); setNotice('Đã xoá câu hỏi.') }
  const preview = question => questionPreview(gameId, question)
  return <Page className="game-admin-page" title={definition.label} description=""><div className="game-admin-back-row"><LinkButton to="/admin/game-box" secondary>← Quản lý Game Box</LinkButton></div><nav className="game-admin-breadcrumb" aria-label="Breadcrumb"><span>Học liệu</span><span>/</span><span>Game Box</span><span>/</span><strong>{definition.label}</strong></nav><header className="game-admin-page-heading"><div><h1>{definition.label} <span className="game-admin-count">{questions.length} câu hỏi</span></h1><p>{definition.description}</p></div><div className="game-admin-heading-actions"><input ref={importInput} type="file" accept=".xlsx,.xls,.csv" hidden onChange={handleImport} /><button type="button" className="secondary" onClick={() => importInput.current?.click()}>⇧ Nhập Excel</button><button type="button" onClick={() => setEditing({})}>＋ Tạo câu hỏi</button></div></header>{notice && <p className="game-admin-notice" role="status">{notice}</p>}<ConfigFields config={config} gameId={gameId} onChange={updateConfig} onSave={saveConfig} /><div className="game-admin-toolbar game-question-toolbar"><label className="game-admin-search"><span aria-hidden="true">⌕</span><input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Tìm theo mã, câu tiếng Việt hoặc từ tiếng Hàn..." /></label><select aria-label="Lọc cấp độ" value={levelFilter} onChange={event => setLevelFilter(event.target.value)}><option value="all">Cấp độ: Tất cả</option><option value="TOPIK I">TOPIK I</option><option value="TOPIK II">TOPIK II</option><option value="Sơ cấp">Sơ cấp</option><option value="Hangul">Hangul</option><option value="Từ vựng">Từ vựng</option></select><select aria-label="Lọc trạng thái" value={statusFilter} onChange={event => setStatusFilter(event.target.value)}><option value="all">Trạng thái: Tất cả</option><option value="Đang sử dụng">Đang sử dụng</option></select><span className="game-admin-result-count">Hiển thị <strong>{filtered.length}</strong> / {questions.length} câu hỏi</span></div><div className="game-question-table-wrap"><table className="game-question-table"><thead><tr><th>Mã</th><th>Nội dung câu hỏi</th><th>Cấp độ</th><th>Số thẻ</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>{filtered.map(({ question, level }) => { const tokens = questionTokens(gameId, question); return <tr key={question.id}><td><code>{question.id}</code></td><td><strong>{preview(question)}</strong><div className="game-question-tokens">{tokens.map((token, tokenIndex) => <span key={token + tokenIndex}>{token}</span>)}</div></td><td><span className={'game-question-level ' + (level === 'TOPIK II' ? 'is-topik-ii' : '')}>{level}</span></td><td>{tokens.length} thẻ</td><td><span className="game-question-status">Đang sử dụng</span></td><td><div className="game-question-actions"><button type="button" className="icon-action" title="Chỉnh sửa" aria-label={'Chỉnh sửa ' + question.id} onClick={() => setEditing(question)}><ActionIcon name="edit" /></button><button type="button" className="icon-action" title="Xem chi tiết" aria-label={'Xem ' + question.id} onClick={() => setEditing(question)}><ActionIcon name="view" /></button><button type="button" className="icon-action danger" title="Xoá" aria-label={'Xoá ' + question.id} onClick={() => setDeleting(question.id)}><ActionIcon name="delete" /></button></div></td></tr> })}</tbody></table>{!filtered.length && <p className="game-admin-empty">Chưa có câu hỏi phù hợp. Hãy tạo câu hỏi đầu tiên cho game này.</p>}</div>{editing && <QuestionDialog gameId={gameId} value={editing.id ? editing : null} onCancel={() => setEditing(null)} onSave={saveQuestion} />}{importPreview && <ImportDialog gameId={gameId} preview={importPreview} onCancel={() => setImportPreview(null)} onConfirm={confirmImport} />}<ConfirmModal open={Boolean(deleting)} title="Xác nhận xoá câu hỏi" message="Bạn có chắc muốn xoá câu hỏi này khỏi game?" confirmLabel="Xoá" cancelLabel="Hủy" onCancel={() => setDeleting(null)} onConfirm={removeQuestion} /></Page>
}
