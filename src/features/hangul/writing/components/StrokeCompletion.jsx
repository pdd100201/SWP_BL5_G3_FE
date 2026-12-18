import { useEffect, useId, useRef } from 'react'

export default function StrokeCompletion({ letter, strokes, errors, rewardXp, rewardError, reducedMotion, onReturn, onRestart, onNext }) {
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
    <p className="stroke-completion-badge">🎉 HOÀN THÀNH LUYỆN NÉT</p>
    <h2 id={headingId}>Xong một chữ Hangul!</h2>
    <p className="stroke-completion-subtitle">Chữ đã được ghi nhận vào hành trình học</p>
    <div className="stroke-completion-letter" lang="ko">{letter.text}</div>
    {(letter.sound || letter.word) && <div className="stroke-completion-example">
      {letter.sound && <div><small>Âm đọc</small><strong lang="ko">{letter.sound}</strong></div>}
      {letter.word && <div><small>Ví dụ</small><strong lang="ko">{letter.word}</strong>{letter.meaning && <span> · {letter.meaning}</span>}</div>}
    </div>}
    <dl className="stroke-completion-stats">
      <div><dt>Nét hoàn thành</dt><dd>{strokes}</dd></div>
      <div><dt>Số lỗi</dt><dd>{errors}</dd></div>
    </dl>
    {rewardXp !== null && <div className="stroke-completion-reward" aria-live="polite"><span>✦ Kinh nghiệm nhận được</span><strong>+{Number.isFinite(rewardXp) ? rewardXp : 0} XP ⭐</strong></div>}
    {rewardError && <div className="stroke-completion-confirm" role="alert">{rewardError}</div>}
    {!rewardError && onNext && <p className="stroke-completion-next" role="status">Đang chuyển sang chữ tiếp theo…</p>}
    <div className="hangul-actions stroke-completion-actions">
      <button type="button" className="secondary" onClick={() => dialog.current.close()}>← Quay lại</button>
      <button type="button" className={onNext ? 'secondary' : undefined} onClick={() => leave(onRestart)}>Viết lại</button>
      {onNext && <button type="button" onClick={() => leave(onNext)}>Chữ tiếp theo →</button>}
    </div>
  </dialog>
}
