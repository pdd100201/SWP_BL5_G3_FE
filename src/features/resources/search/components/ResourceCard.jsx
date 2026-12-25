import { Panel } from '../../../../shared/ui/UI.jsx'
import { safeInternalPath, safeWebUrl } from '../../safeLinks.js'

// Uu tien duong dan noi bo hop le, neu khong co thi mo lien ket web an toan.
export default function ResourceCard({ resource }) {
  const { path, category, title, description } = resource
  const internalPath = safeInternalPath(path)
  const externalUrl = safeWebUrl(resource.url)
  const href = internalPath ? '#' + internalPath : externalUrl

  return <article>
    <Panel className="library-card">
      <span className="library-category">{category}</span>
      <h2>{title}</h2>
      <p>{description}</p>
      {href ? <a href={href} target={internalPath ? undefined : '_blank'} rel={internalPath ? undefined : 'noopener noreferrer'} aria-label={`Mở tài liệu: ${title}`}>
        Mở tài liệu <span aria-hidden="true">→</span>
      </a> : <p>Liên kết không khả dụng.</p>}
    </Panel>
  </article>
}
