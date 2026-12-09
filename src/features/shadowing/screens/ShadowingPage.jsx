import { LinkButton, Page, Panel } from '../../../shared/components/UI.jsx'
import ShadowingPlayer from '../components/ShadowingPlayer.jsx'
import { lesson } from '../lesson.js'
import './shadowing.css'

export default function ShadowingPage({ path, saved, onSave }) {
  const community = path.startsWith('/community-shadowing')
  const listPath = community ? '/community-shadowing' : '/learn/shadowing'
  const isList = path === listPath

  return <Page title={community ? 'Shadowing cộng đồng' : 'Shadowing video'}
    description="Xem video tiếng Hàn, chọn từng câu và nhắc lại theo giọng mẫu.">
    {isList ? <Panel className="shadowing-lesson">
      <h2>{lesson.title}</h2>
      <p>Luyện cách chào hỏi, hỏi thăm, cảm ơn và xin lỗi.</p>
      <p>{lesson.author} · {lesson.cues.length} câu luyện{saved?.complete && ' · Đã hoàn thành'}</p>
      <LinkButton to={listPath + (community ? '/greetings' : '/practice')}>{saved?.complete ? 'Luyện lại' : 'Học'}</LinkButton>
    </Panel> : <>
      <div className="shadowing-lesson-heading">
        <LinkButton to={listPath} secondary>← Quay lại danh sách</LinkButton>
        <h2>{lesson.title}</h2>
      </div>
      <ShadowingPlayer lesson={lesson} saved={saved} onSave={onSave} />
    </>}
  </Page>
}
