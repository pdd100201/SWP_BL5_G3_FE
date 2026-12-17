import { useState } from 'react'
import { LinkButton, Page } from '../../shared/ui/UI.jsx'
import { gameBoxDefaults, readGameBoxConfig, saveGameBoxConfig } from './gameConfig.js'
import { useEffect } from 'react'
import './game-box.css'

const labels = { word_match: 'Dọn Bàn Từ Vựng', hangul_block: 'Lắp Khối Hangul', audio_snap: 'Bắt Đúng Âm Tiết', sentence_domino: 'Xếp Gạch Câu Ngắn' }

export default function GameBoxManagementPage() {
  const [config, setConfig] = useState(readGameBoxConfig); const [notice, setNotice] = useState('')
  useEffect(() => { const sync = () => setConfig(readGameBoxConfig()); window.addEventListener('dami-game-box-config-changed', sync); return () => window.removeEventListener('dami-game-box-config-changed', sync) }, [])
  const update = (id, patch) => setConfig(value => ({ ...value, [id]: { ...value[id], ...patch } }))
  const save = () => { saveGameBoxConfig(config); setNotice('Đã lưu cấu hình Game Box trên trình duyệt quản trị.') }
  const reset = () => { const next = structuredClone(gameBoxDefaults); setConfig(next); saveGameBoxConfig(next); setNotice('Đã khôi phục cấu hình mặc định.') }
  return <Page title="Quản lý Game Box" description="Bật/tắt trò chơi, điều chỉnh thời gian, số vòng và XP hiển thị cho người học."><div className="game-admin-toolbar"><LinkButton to="/admin/catalog" secondary>← Khu quản trị</LinkButton><button type="button" className="secondary" onClick={reset}>Khôi phục mặc định</button><button type="button" onClick={save}>Lưu cấu hình</button></div>{notice && <p className="game-admin-notice" role="status">{notice}</p>}<div className="game-admin-grid">{Object.entries(config).map(([id, item]) => <article className="game-admin-card" key={id}><div><span className="eyebrow">GAME BOX</span><h2>{labels[id]}</h2></div><label className="game-admin-switch"><input type="checkbox" checked={item.enabled} onChange={event => update(id, { enabled: event.target.checked })} /> Cho phép người học chơi</label><label>Thời gian mỗi lượt (giây)<input type="number" min="0" max="3600" value={item.durationSeconds} onChange={event => update(id, { durationSeconds: Math.max(0, Math.min(3600, Number(event.target.value) || 0)) })} /><small>Nhập 0 để không giới hạn thời gian.</small></label><label>XP cơ bản<input type="number" min="0" max="150" value={item.xp} onChange={event => update(id, { xp: Math.max(0, Math.min(150, Number(event.target.value) || 0)) })} /></label><label>Số vòng<input type="number" min="1" max="20" value={item.rounds} disabled /><small>Số vòng đang theo dữ liệu demo của game.</small></label></article>)}</div></Page>
}
