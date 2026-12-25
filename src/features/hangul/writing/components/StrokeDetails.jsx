import { useRef, useState } from 'react'
import Listen from '../../../../shared/ui/Listen.jsx'
import { useStrokeReplay } from '../useStrokeReplay.js'
import StrokePreview from './StrokePreview.jsx'
import { useLandingLanguage, useText } from '../../../language-settings/index.js'

/** Mở dialog hướng dẫn chữ: dùng template để chọn/xem lại từng nét, dùng letter cho âm đọc và từ ví dụ. */
export default function StrokeDetails({ letter, template }) {
  const [language] = useLandingLanguage(); const t = useText(language)
  const dialog = useRef(null)
  const [selected, setSelected] = useState(null)
  const total = template.strokes.length
  const replay = useStrokeReplay(total)
  const playing = replay.step !== null
  const sound = letter.sound || letter.text

  return <>
    <button type="button" className="secondary" onClick={() => dialog.current.showModal()}>{t('Chi tiết nét')}</button>
    <dialog ref={dialog} className="stroke-details" aria-labelledby="stroke-detail-title" onClose={() => { replay.stop(); setSelected(null) }}>
      <div className="hangul-pad-heading">
        <h2 id="stroke-detail-title">Cách viết <span lang="ko">{letter.text}</span></h2>
        <form method="dialog"><button className="secondary">Quay lại luyện</button></form>
      </div>
      <div className="stroke-detail-overview">
        <div className="stroke-detail-preview"><StrokePreview template={template}
          visible={selected === null ? total : selected + 1}
          active={playing ? -1 : selected ?? -1} replayStep={replay.step} showStart={selected !== null && !playing} /></div>
        <div>
          <dl className="stroke-facts">
            {sound && <div><dt>Âm mẫu</dt><dd lang="ko">{sound}</dd></div>}
            <div><dt>Số nét</dt><dd>{total}</dd></div>
            {letter.meaning && <div><dt>Nghĩa của từ mẫu</dt><dd>{letter.meaning}</dd></div>}
          </dl>
          <div className="hangul-actions">
            <button type="button" className="secondary" disabled={!total} onClick={() => {
              setSelected(null)
              if (playing) replay.stop()
              else replay.start()
            }}>{playing ? 'Dừng xem nét' : 'Xem lại nét'}</button>
            {sound && <Listen phrase={sound} label="Nghe phát âm" />}
          </div>
        </div>
      </div>
      {letter.note && <section className="stroke-detail-note"><h3>Cách viết</h3><p>{letter.note}</p></section>}
      {total > 0 && <section>
        <h3>Thứ tự từng nét</h3>
        <ol className="stroke-steps">{template.strokes.map(({ strokeNo }, index) => <li key={strokeNo}>
          <button type="button" className="secondary" aria-pressed={(playing ? replay.step : selected) === index} onClick={() => { replay.stop(); setSelected(index) }}>
            <StrokePreview template={template} visible={index + 1} active={index} showStart />
            Nét {index + 1}
          </button>
        </li>)}</ol>
      </section>}
      {letter.word && <section className="stroke-detail-note">
        <h3>Từ ví dụ</h3>
        <div className="hangul-actions"><strong lang="ko">{letter.word}</strong>{letter.meaning}<Listen phrase={letter.word} label="Nghe từ" /></div>
      </section>}
    </dialog>
  </>
}
