import { Page, Panel } from '../../../shared/ui/UI.jsx'
import { modules, learningPaths } from '../../../shared/lib/learningModules.js'

export default function Progress({ progress }) {
  return <Page title="Tiến độ học" description="Kết quả các bài mẫu trong phiên hiện tại.">
    <Panel><ul className="progress-list">
      {modules.map(({ id, name }) => <li key={id}>
        <a href={'#' + learningPaths[id]}>{name}</a>
        <span className={'badge' + (progress[id]?.complete ? ' success' : '')}>
          {progress[id]?.complete ? 'Đã hoàn thành' : progress[id]?.step ? 'Đang học' : 'Chưa hoàn thành'}
        </span>
      </li>)}
    </ul></Panel>
  </Page>
}
