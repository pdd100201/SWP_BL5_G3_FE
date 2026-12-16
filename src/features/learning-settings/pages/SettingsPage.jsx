import { useState } from 'react'
import { version } from '../../../../package.json'
import { LinkButton, Page, Panel } from '../../../shared/ui/UI.jsx'
import { avatars, inkColors, practiceToday } from '../settings.js'
import './settings.css'

function Preference({ title, detail, children }) {
  return <div className="settings-row">
    <div><strong>{title}</strong>{detail && <small>{detail}</small>}</div>
    {children}
  </div>
}

function Toggle({ title, detail, checked, onChange }) {
  return <Preference title={title} detail={detail}>
    <input className="settings-switch" type="checkbox" role="switch" aria-label={title}
      checked={checked} onChange={event => onChange(event.target.checked)} />
  </Preference>
}

function Choice({ label, options, value, onChange, colors }) {
  return <div className="settings-choices" role="group" aria-label={label}>
    {Object.entries(options).map(([id, text]) => <button key={id} type="button" className="secondary"
      aria-label={text} aria-pressed={value === id} onClick={() => onChange(id)}>
      {colors ? <span className="settings-swatch" style={{ backgroundColor: colors[id] }} aria-hidden="true" /> : text}
    </button>)}
  </div>
}

const avatarNames = { bear: 'Gấu', cat: 'Mèo', rabbit: 'Thỏ', fox: 'Cáo' }

export default function SettingsPage({ settings, save, progress, storageError }) {
  const [name, setName] = useState(settings.name)
  const [avatar, setAvatar] = useState(settings.avatar)
  const [profileSaved, setProfileSaved] = useState(false)
  const change = key => value => save({ [key]: value })
  const lettersToday = practiceToday(settings.practice).letters.length

  function exportData() {
    const file = new Blob([JSON.stringify({ settings, progress }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = 'dami-du-lieu.json'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return <Page title="Cài đặt" description="Thiết lập hồ sơ và trải nghiệm học tiếng Hàn trên trình duyệt này.">
    {storageError && <p role="alert">Trình duyệt không cho lưu cài đặt. Thay đổi chỉ có hiệu lực khi ứng dụng đang mở.</p>}
    <div className="settings-grid">
      <div className="settings-column">
      <Panel className="settings-panel">
        <h2>Hồ sơ</h2>
        <form onSubmit={event => {
          event.preventDefault()
          save({ name, avatar })
          setName(name.trim())
          setProfileSaved(true)
        }}>
          <Preference title={<label htmlFor="settings-name">Tên hiển thị</label>} detail="Hiện trên trang chính">
            <input id="settings-name" value={name} maxLength={40} placeholder="Bạn học Dami"
              onChange={event => { setName(event.target.value); setProfileSaved(false) }} />
          </Preference>
          <Preference title="Hình đại diện">
            <div className="settings-choices" role="group" aria-label="Hình đại diện">
              {Object.entries(avatars).map(([id, icon]) => <button type="button" key={id} className="secondary"
                aria-label={avatarNames[id]} aria-pressed={avatar === id}
                onClick={() => { setAvatar(id); setProfileSaved(false) }}>{icon}</button>)}
            </div>
          </Preference>
          <div className="settings-actions">
            <button type="submit">Lưu hồ sơ</button>
            <span role="status">{profileSaved && !storageError ? 'Đã lưu hồ sơ.' : ''}</span>
          </div>
        </form>
        <Preference title="Dữ liệu trên trình duyệt" detail="Tải cài đặt và tiến độ bài mẫu">
          <button type="button" className="secondary" onClick={exportData}>Xuất JSON</button>
        </Preference>
      </Panel>
      <Panel className="settings-panel">
        <h2>Âm thanh</h2>
        <Toggle title="Hiệu ứng âm thanh" detail="Phát tiếng nhẹ khi hoàn thành một nét" checked={settings.sound} onChange={change('sound')} />
        <Toggle title="Rung phản hồi" detail="Rung nhẹ sau một nét trên thiết bị hỗ trợ" checked={settings.vibration} onChange={change('vibration')} />
      </Panel>
      <Panel className="settings-panel">
        <h2>Về ứng dụng</h2>
        <Preference title="Phiên bản Dami"><span>{version}</span></Preference>
        <LinkButton to="/practise" secondary>Hướng dẫn luyện viết Hangul</LinkButton>
      </Panel>
      </div>
      <div className="settings-column">
      <Panel className="settings-panel">
        <h2>Học tập</h2>
        <Preference title={<label htmlFor="settings-goal">Mục tiêu mỗi ngày</label>} detail={`Đã luyện ${lettersToday}/${settings.goal} chữ Hangul hôm nay`}>
          <input id="settings-goal" type="range" min={1} max={10} value={settings.goal}
            aria-valuetext={settings.goal + ' chữ'} onChange={event => change('goal')(event.target.valueAsNumber)} />
        </Preference>
        <Preference title={<label htmlFor="settings-topik">Cấp độ TOPIK</label>} detail="Mặc định khi mở mục luyện thi">
          <select id="settings-topik" value={settings.topik} onChange={event => change('topik')(event.target.value)}>
            <option>TOPIK I</option><option>TOPIK II</option>
          </select>
        </Preference>
        <Preference title="Lưới viết">
          <Choice label="Lưới viết" options={{ cross: 'Ô vuông', diagonal: 'Đường chéo' }} value={settings.grid} onChange={change('grid')} />
        </Preference>
        <Preference title="Màu nét chữ">
          <Choice label="Màu nét chữ" options={{ green: 'Xanh lá', blue: 'Xanh dương', rose: 'Hồng đất', charcoal: 'Than' }}
            colors={inkColors} value={settings.ink} onChange={change('ink')} />
        </Preference>
        <Toggle title="Hiện gợi ý nét" detail="Thứ tự và mẹo viết trên màn luyện Hangul" checked={settings.hints} onChange={change('hints')} />
        <Toggle title="Hiện bạn đồng hành" detail="Hiện hình đại diện cạnh lời chào" checked={settings.companion} onChange={change('companion')} />
      </Panel>
      <Panel className="settings-panel">
        <h2>Hiển thị</h2>
        <Preference title={<label htmlFor="settings-theme">Tông màu giao diện</label>} detail="Chọn tông màu hoặc đổi theo giờ thiết bị">
          <select id="settings-theme" value={settings.theme} onChange={event => change('theme')(event.target.value)}>
            <option value="paper">Giấy ấm</option><option value="auto">Tự động</option>
            <option value="mint">Xanh dịu</option><option value="lavender">Tím dịu</option>
          </select>
        </Preference>
        <Preference title="Cỡ chữ">
          <Choice label="Cỡ chữ" options={{ small: 'Nhỏ', normal: 'Vừa', large: 'Lớn' }} value={settings.fontSize} onChange={change('fontSize')} />
        </Preference>
        <Toggle title="Ánh sáng nền" detail="Thêm quầng sáng nhẹ phía sau nội dung" checked={settings.ambient} onChange={change('ambient')} />
        <Toggle title="Giảm chuyển động" detail="Giảm hiệu ứng và cuộn mượt" checked={settings.reducedMotion} onChange={change('reducedMotion')} />
      </Panel>
      </div>
    </div>
  </Page>
}
