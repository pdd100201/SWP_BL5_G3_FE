import { useEffect, useId, useRef } from 'react'

export default function StrokeCompletion({ letter, strokes, errors, confirmed, reducedMotion, onConfirm, onReturn, onRestart, onNext }) {
  const dialog = useRef(null)
  const headingId = useId()

  useEffect(() => {
    const modal = dialog.current
    const instant = reducedMotion || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(() => { if (!modal.open) modal.showModal() }, instant ? 0 : 520)
    return () => window.clearTimeout(timer)
  }, [reducedMotion])

  function leave(action) {
    dialog.current.close()
    action()
  }

  return <dialog ref={dialog} className="stroke-completion" aria-labelledby={headingId} onClose={onReturn}>
    <h2 id={headingId}>Đã viết xong!</h2>
    <div className="stroke-completion-letter" lang="ko">{letter.text}</div>
    {(letter.sound || letter.word) && <p className="stroke-completion-example">
      {letter.sound && <strong lang="ko">{letter.sound}</strong>}
      {letter.word && <span lang="ko">{letter.word}</span>}
      {letter.word && letter.meaning && <span>{letter.meaning}</span>}
    </p>}
    <dl className="stroke-completion-stats">
      <div><dt>Nét hoàn thành</dt><dd>{strokes}</dd></div>
      <div><dt>Số lỗi</dt><dd>{errors}</dd></div>
    </dl>
    {onConfirm && <div className="stroke-completion-confirm" aria-live="polite">
      {confirmed ? <span>✓ Đã xác nhận luyện viết</span> :
        <button type="button" className="secondary" onClick={onConfirm}>Xác nhận đã luyện</button>}
    </div>}
    <div className="hangul-actions stroke-completion-actions">
      <button type="button" className="secondary" onClick={() => dialog.current.close()}>← Quay lại</button>
      <button type="button" className={onNext ? 'secondary' : undefined} onClick={() => leave(onRestart)}>Viết lại</button>
      {onNext && <button type="button" onClick={() => leave(onNext)}>Chữ tiếp theo →</button>}
    </div>
  </dialog>
}
