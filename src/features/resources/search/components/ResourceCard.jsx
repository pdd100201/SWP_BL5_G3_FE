import { Panel } from '../../../../shared/ui/UI.jsx'
import { safeInternalPath, safeWebUrl } from '../../safeLinks.js'

// Mo tai lieu / Lien ket khong kha dung: Uu tien duong dan noi bo hop le, neu khong co thi mo lien ket web an toan.
export default function ResourceCard({ resource, saved, onToggleSaved }) {
  const { path, category, title, description } = resource
  const internalPath = safeInternalPath(path)
  const externalUrl = safeWebUrl(resource.url)
  const href = internalPath ? '#' + internalPath : externalUrl

  return <article>
    <Panel className="library-card">
      <span className="library-category">{category}</span>
      <h2>{title}</h2>
      <p>{description}</p>
      <p>{internalPath ? 'Tài nguyên trong Dami' : 'Tài nguyên bên ngoài'}</p>
      {href ? <a href={href} target={internalPath ? undefined : '_blank'} rel={internalPath ? undefined : 'noopener noreferrer'} aria-label={`Mở tài liệu: ${title}`}>
        Mở tài liệu <span aria-hidden="true">→</span>
      </a> : <p>Liên kết không khả dụng.</p>}
      <div><button type="button" className="secondary" aria-pressed={saved} onClick={onToggleSaved}>{saved ? 'Bỏ lưu' : 'Lưu tài liệu'}</button></div>
    </Panel>
  </article>
}
