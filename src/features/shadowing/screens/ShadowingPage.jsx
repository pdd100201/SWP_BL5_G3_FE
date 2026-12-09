import { LinkButton, Page, Panel } from '../../../shared/components/UI.jsx'
import ShadowingPlayer from '../components/ShadowingPlayer.jsx'
import './shadowing.css'

export default function ShadowingPage({ path, videos, lesson, saved, onSave }) {
  const community = path.startsWith('/community-shadowing')
  const listPath = community ? '/community-shadowing' : '/learn/shadowing'
  const isList = path === listPath

  return <Page title={community ? 'Shadowing cộng đồng' : 'Shadowing video'}
    description="Xem video tiếng Hàn, chọn từng câu và nhắc lại theo giọng mẫu.">
    {isList ? <div className="module-grid">{videos.map(video => <Panel key={video.id} className="shadowing-lesson">
      <h2>{video.title}</h2>
      <p>{video.author} · {video.cues.length} câu luyện</p>
      <LinkButton to={listPath + '/' + video.id}>Học</LinkButton>
    </Panel>)}
      {!videos.length && <p>Chưa có video được công bố.</p>}
    </div> : <>
      <div className="shadowing-lesson-heading">
        <LinkButton to={listPath} secondary>← Quay lại danh sách</LinkButton>
        <h2>{lesson.title}</h2>
      </div>
      <ShadowingPlayer lesson={lesson} saved={saved} onSave={onSave} />
    </>}
  </Page>
}
