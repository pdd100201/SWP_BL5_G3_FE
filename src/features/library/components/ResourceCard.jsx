import { Panel } from '../../../shared/components/UI.jsx'

export default function ResourceCard({ resource }) {
  const { path, category, title, description } = resource

  return <article>
    <Panel className="library-card">
      <span className="library-category">{category}</span>
      <h2>{title}</h2>
      <p>{description}</p>
      <a href={'#' + path} aria-label={`Mở tài liệu: ${title}`}>
        Mở tài liệu <span aria-hidden="true">→</span>
      </a>
    </Panel>
  </article>
}
