export function LinkButton({ to, children, secondary = false }) {
  return <a className={'button' + (secondary ? ' secondary' : '')} href={'#' + to}>{children}</a>
}

export function Page({ category, title, description, children, className = '', breadcrumb }) {
  return <section className={className}>
    {breadcrumb}
    {category && <p className="eyebrow">{category}</p>}
    <h1>{title}</h1>
    {description && <p className="lede">{description}</p>}
    {children}
  </section>
}

export function Panel({ children, className = '' }) {
  return <div className={'panel ' + className}>{children}</div>
}

export function ConfirmModal({ open, title, message, children, className = '', confirmLabel = 'Xác nhận', cancelLabel = 'Hủy', onConfirm, onCancel }) {
  const dialog = useRef(null)
  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal()
    else if (!open && dialog.current?.open) dialog.current.close()
  }, [open])
  if (!open) return null
  return <dialog ref={dialog} className={'confirm-modal ' + className} aria-labelledby="confirm-modal-title" onCancel={event => { event.preventDefault(); onCancel() }} onClick={event => { if (event.target === event.currentTarget) { const rect = event.currentTarget.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onCancel() } }}>
      <h2 id="confirm-modal-title">{title}</h2>{children || <p>{message}</p>}
      <div className="confirm-modal-actions"><button type="button" className="secondary" onClick={onCancel}>{cancelLabel}</button><button type="button" onClick={onConfirm}>{confirmLabel}</button></div>
  </dialog>
}
import { useEffect, useRef } from 'react'

