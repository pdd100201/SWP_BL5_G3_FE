import { useEffect, useState } from 'react'
import { LinkButton, Panel } from '../../../shared/ui/UI.jsx'
import ApiStatus from '../../../shared/ui/ApiStatus.jsx'
import { useApiData } from '../../../shared/hooks/useApiData.js'
import { useDemoSession } from '../../../shared/hooks/useDemoSession.js'
import WritingJournal from '../components/WritingJournal.jsx'
import { journalCollectibles } from '../../collectibles/index.js'
import './journal.css'

export default function JournalPage({ apiEnabled, session, progress, lettersToday }) {
  const [tab, setTab] = useState('postcards')
  const [today, setToday] = useState(() => new Date())
  const [server, setServer] = useState(false)
  const [notice, setNotice] = useState('')
  const [earned, saveEarned] = useDemoSession('journal-earned', [])
  const [watered, saveWatered] = useDemoSession('journal-garden', {})
  const canLoad = apiEnabled && session?.authenticated && session.role === 'learner'
  const collectibles = journalCollectibles(progress, lettersToday, earned)
  const collectionTab = tab === 'postcards' || tab === 'stickers'
  const path = collectionTab && server && canLoad ? '/api/v1/journal/me/' + tab : null
  const list = useApiData(path)
  const unlocked = Object.values(collectibles).flat().filter(item => item.unlocked).map(item => item.code)
  const dayKey = today.toDateString()
  const plants = collectibles.postcards.filter(item => item.unlocked)
  const needsWater = plants.filter(item => watered[item.code] !== dayKey).length
  const cards = path ? list.data?.items ?? [] : collectibles[tab] ?? []
  const newRewards = unlocked.some(code => !earned.includes(code))

  useEffect(() => {
    if (newRewards) saveEarned(unlocked)
  }, [newRewards, saveEarned, unlocked])

  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = new Date()
      if (next.toDateString() !== dayKey) setToday(next)
    }, 60000)
    return () => window.clearInterval(timer)
  }, [dayKey])

  function renderCards(items) {
    return <div className="journal-card-grid">{items.map(item => <Panel key={item.code} className={'journal-card' + (item.unlocked ? '' : ' locked')}>
      <div className={'journal-card-art ' + (item.unlocked ? 'journal-art-' + (item.tone ?? 'mint') : 'journal-art-locked')}>
        {item.unlocked && item.imageUrl ? <img src={item.imageUrl} alt={item.title} /> : <span aria-hidden="true">{item.unlocked ? item.symbol ?? '✦' : '🔒'}</span>}
      </div>
      <h3>{item.title}</h3>
      {item.unlocked && item.korean && <span lang="ko">{item.korean}</span>}
      <small>{item.unlocked ? 'Đã mở khóa' : item.requirement || 'Chưa mở khóa'}</small>
      {!path && item.unlocked && tab === 'postcards' && <button className="secondary journal-share" type="button" onClick={async () => {
        try { await navigator.clipboard.writeText(item.title + ' · ' + item.korean); setNotice('Đã sao chép lời bưu thiếp.') }
        catch { setNotice('Trình duyệt không cho phép sao chép.') }
      }}>Sao chép lời</button>}
    </Panel>)}</div>
  }

  return <section className="journal-page">
    <h1>Nhật ký</h1><p className="lede">Những dấu mốc trong hành trình học tiếng Hàn.</p>
    <div className="journal-toolbar">
      <h2>Hành trình <em>qua từng dấu mốc</em></h2>
      <div className="journal-tabs">{[
        ['postcards', 'Bưu thiếp'], ['stickers', 'Sticker'], ['writing', 'Nhật ký viết'], ['garden', 'Khu vườn'],
      ].map(([id, label]) => <button key={id} className={tab === id ? 'selected' : ''} aria-pressed={tab === id}
        onClick={() => { setTab(id); setNotice('') }}>{label}{collectibles[id] && !server ? ' · ' + collectibles[id].filter(item => item.unlocked).length + '/' + collectibles[id].length : ''}{id === 'garden' && needsWater ? ' · ' + needsWater + ' cần tưới' : ''}</button>)}</div>
    </div>
    {collectionTab && canLoad && <div className="page-tools"><button type="button" className="secondary" onClick={() => {
      setServer(!server); setNotice('')
    }}>{server ? 'Sổ tay trên thiết bị' : 'Bộ sưu tập tài khoản'}</button></div>}
    {notice && <p role="status">{notice}</p>}
    {collectionTab && (path ? <>
      <ApiStatus error={list.error} retry={list.retry} loading={!list.data && !list.error} empty={list.data?.items.length === 0} />
      {renderCards(cards)}
    </> : <>
      <div className="journal-board-heading"><h2>{tab === 'postcards' ? 'Sổ bưu thiếp' : 'Sổ sticker'}</h2>
        <strong>{today.toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' })}</strong></div>
      <div className="journal-board">
        <div className="journal-board-column"><h3>Đã mở khóa</h3>{renderCards(cards.filter(item => item.unlocked))}</div>
        <div className="journal-board-column"><h3>Sắp mở</h3>
          {cards.every(item => item.unlocked) ? <p>Bạn đã mở tất cả phần thưởng.</p> : renderCards(cards.filter(item => !item.unlocked))}
        </div>
      </div>
    </>)}
    {tab === 'writing' && (canLoad
      ? <WritingJournal session={session} />
      : <Panel><p>Đăng nhập bằng tài khoản học viên để mở nhật ký viết.</p><LinkButton to="/login">Đăng nhập</LinkButton></Panel>)}
    {tab === 'garden' && <div className="journal-card-grid">{plants.map(item => <Panel key={item.code} className="journal-card journal-plant">
      <div className="journal-card-art journal-art-mint" aria-hidden="true">{watered[item.code] === dayKey ? '🌿' : '🌱'}</div>
      <h3>{item.title}</h3>
      <button type="button" className="secondary" disabled={watered[item.code] === dayKey} onClick={() => saveWatered({ ...watered, [item.code]: dayKey })}>
        {watered[item.code] === dayKey ? 'Đã tưới hôm nay' : 'Tưới cây'}
      </button>
    </Panel>)}</div>}
  </section>
}
