import { learningPaths, modules } from '../../shared/lib/learningModules.js'
import './learning-navigation.css'

const related = {
  hangul: [['/hangul', 'Danh mục chữ'], ['/recognize', 'Nhận diện chữ']],
  reading: [['/grammar', 'Tra ngữ pháp']],
  topik: [],
  shadowing: [['/pronunciation', 'Luyện phát âm'], ['/community-shadowing', 'Video cộng đồng']],
}

export default function LearningNavigation({ active, path }) {
  return <nav className="learning-navigation" aria-label="Điều hướng học tập">
    <ul>
      {modules.map(({ id, name }) => <li key={id}>
        <a href={'#' + learningPaths[id]} aria-current={id === active ? (path === learningPaths[id] ? 'page' : 'location') : undefined}>{name}</a>
      </li>)}
    </ul>
    <ul>
      {related[active].filter(([url]) => url !== path).map(([url, label]) => <li key={url}><a href={'#' + url}>{label}</a></li>)}
      <li><a href="#/progress">Xem tiến độ</a></li>
    </ul>
  </nav>
}
