import { useState } from 'react'
import { Panel } from '../../../shared/ui/UI.jsx'
import { parseCatalogItem } from '../catalog.js'
import { practiceLetters } from '../../hangul/index.js'
import ShadowingEditor from './ShadowingEditor.jsx'
import { useCatalogMessages } from '../catalogMessages.js'
import { questionMessages } from '../questionMessages.js'

function canonicalLetter(text) {
  return practiceLetters.find(letter => letter.text === text)
}

export default function CatalogEditor(props) {
  return props.kind === 'shadowing' ? <ShadowingEditor {...props} /> : <StructuredCatalogEditor {...props} />
}

function initialRows(kind, value) {
  if (kind === 'topik') return value?.questions.map(question => ({
    section: question.section, prompt: question.prompt, source: question.audio ?? question.korean,
    options: question.options, correct: question.correct,
  })) ?? [{ section: 'Đọc', prompt: '', source: '', options: ['', '', '', ''], correct: 0 }]
  if (kind === 'recognition') return []
  return []
}

function StructuredCatalogEditor({ kind, recognitionMode, value, onSave, onCancel, saving }) {
  const { language, copy } = useCatalogMessages()
  const questionCopy = questionMessages[language]
  const [rows, setRows] = useState(() => initialRows(kind, value))
  const [error, setError] = useState('')
  const [hangulText, setHangulText] = useState(value?.text ?? '')
  const [hangulPaths, setHangulPaths] = useState(() => canonicalLetter(value?.text)?.paths ?? value?.paths ?? [])
  const [recognitionOptions, setRecognitionOptions] = useState(() => value?.options?.length ? [...value.options] : ['', '', ''])
  const [recognitionCorrect, setRecognitionCorrect] = useState(value?.correct ?? 0)

  function field(index, name) {
    return {
      value: rows[index][name],
      onChange: event => {
        const next = event.target.value
        setRows(items => items.map((item, i) => i === index ? { ...item, [name]: next } : item))
      },
    }
  }

  function updateOption(index, optionIndex, value) {
    setRows(items => items.map((item, i) => i === index
      ? { ...item, options: item.options.map((option, j) => j === optionIndex ? value : option) }
      : item))
  }

  return <Panel className="catalog-editor">
    <h2>{value ? copy.common.editing : copy.common.add}</h2>
    <form className="form" onInvalid={() => setError(questionCopy.required)} onSubmit={event => {
      event.preventDefault()
      const result = parseCatalogItem(kind, new FormData(event.currentTarget), rows)
      if (result.error) setError(result.error)
      else onSave(result.data)
    }}>
      {kind === 'hangul' ? <>
        <div className="catalog-field-grid">
          <label>{copy.editor.hangul}<input name="text" required maxLength={1} placeholder="ㅠ" value={hangulText} onChange={event => {
            const text = event.target.value
            setHangulText(text)
            const sample = canonicalLetter(text)
            setHangulPaths(sample?.paths ?? [])
          }} /></label>
          <label>{copy.editor.sound}<input name="sound" required maxLength={80} placeholder="유" defaultValue={value?.sound} /></label>
          <label>{copy.editor.word}<input name="word" required maxLength={80} placeholder="우유" defaultValue={value?.word} /></label>
          <label>{copy.editor.meaning}<input name="meaning" required maxLength={140} placeholder={copy.editor.meaningExample} defaultValue={value?.meaning} /></label>
        </div>
        <label>{copy.editor.note}<textarea name="note" required rows={2} maxLength={400} placeholder={copy.editor.noteExample} defaultValue={value?.note} /></label>
        <div className="stroke-template-notice" role="status">
          {canonicalLetter(hangulText)
            ? <>{copy.editor.templateReady} <strong lang="ko">{hangulText}</strong> ({hangulPaths.length} {copy.hangul.strokesUnit}).</>
            : copy.editor.templateMissing}
          <input type="hidden" name="paths" value={hangulPaths.join('\n')} />
        </div>
      </> : kind === 'recognition' ? <>
        <label>{copy.editor.title}<input name="title" required maxLength={140} defaultValue={value?.title} placeholder={copy.editor.recognitionExample} /></label>
        <label>{copy.editor.questionMode}{recognitionMode ? <><input type="hidden" name="mode" value={recognitionMode} /><span>{recognitionMode === 'LISTENING' ? copy.editor.listeningMode : copy.editor.meaningMode}</span></> : <select name="mode" defaultValue={value?.mode ?? 'MEANING'}><option value="MEANING">{copy.editor.meaningMode}</option><option value="LISTENING">{copy.editor.listeningMode}</option></select>}</label>
        <label>{copy.editor.question} ({copy.editor.prompt})<input name="prompt" required maxLength={120} defaultValue={value?.prompt} placeholder="ㅏ / 아" /></label>
        <label>{copy.editor.explanation}<textarea name="explanation" required rows={2} maxLength={400} defaultValue={value?.explanation} placeholder={copy.editor.explanationExample} /></label>
        <div className="catalog-options-field"><span className="catalog-field-label">{copy.editor.choices}<small>{questionCopy.correctChoiceHint}</small></span>
          {recognitionOptions.map((option, index) => <div className="catalog-option-row recognition-option-row" key={index}>
            <input type="radio" name="recognition-correct" checked={recognitionCorrect === index} onChange={() => setRecognitionCorrect(index)} aria-label={`${questionCopy.correctChoice} ${String.fromCharCode(65 + index)}`} />
            <span>{String.fromCharCode(65 + index)}</span>
            <input type="text" required maxLength={120} value={option} onChange={event => setRecognitionOptions(items => items.map((item, i) => i === index ? event.target.value : item))} placeholder={`${questionCopy.option} ${String.fromCharCode(65 + index)}`} aria-label={`${questionCopy.option} ${String.fromCharCode(65 + index)}`} />
            {recognitionOptions.length > 2 && <button type="button" className="secondary" onClick={() => { setRecognitionOptions(items => items.filter((_, i) => i !== index)); setRecognitionCorrect(current => current === index ? 0 : current > index ? current - 1 : current) }} aria-label={`${copy.editor.removeRow} ${String.fromCharCode(65 + index)}`}>×</button>}
          </div>)}
          {recognitionOptions.length < 6 && <button type="button" className="secondary catalog-add-option" onClick={() => setRecognitionOptions(items => [...items, ''])}>+ {questionCopy.option}</button>}
          <input type="hidden" name="options" value={recognitionOptions.join('\n')} />
          <input type="hidden" name="correct" value={recognitionCorrect + 1} />
        </div>
      </> : <>
        <label>{copy.editor.title}<input name="title" required maxLength={140} defaultValue={value?.title} /></label>
        <div className="catalog-field-grid">
          <label>{copy.editor.level}<select name="level" defaultValue={value?.level}><option>TOPIK I</option><option>TOPIK II</option></select></label>
          <label>{copy.editor.duration}<input name="duration" type="number" required min={1} max={300} defaultValue={value?.duration ?? 10} /></label>
        </div>
        {rows.map((_, index) => <fieldset key={index} className="catalog-editor-row">
          <legend>{copy.editor.question} {index + 1}</legend>
            <div className="catalog-question-meta">
              <span className="catalog-question-kind">{questionCopy.multipleChoice}</span>
              <span className="catalog-field-label">{questionCopy.correctChoice}<small>{questionCopy.correctChoiceHint}</small></span>
            </div>
            <label>{copy.editor.task}<input required maxLength={400} {...field(index, 'prompt')} /></label>
            <label>{questionCopy.content}<textarea required rows={2} maxLength={1200} {...field(index, 'source')} /></label>
            <div className="catalog-options-field"><span className="catalog-field-label">{copy.editor.choices}</span>
              {(rows[index].options ?? []).map((option, optionIndex) => <label className="catalog-option-row" key={optionIndex}>
                <input type="radio" name={`correct-${index}`} checked={rows[index].correct === optionIndex} onChange={() => setRows(items => items.map((item, i) => i === index ? { ...item, correct: optionIndex } : item))} />
                <span>{String.fromCharCode(65 + optionIndex)}</span>
                <input required maxLength={300} value={option} onChange={event => updateOption(index, optionIndex, event.target.value)} placeholder={`${questionCopy.option} ${String.fromCharCode(65 + optionIndex)}`} />
              </label>)}
            </div>
          {rows.length > 1 && <button type="button" className="secondary"
            onClick={() => setRows(items => items.filter((_, i) => i !== index))}>{copy.editor.removeRow} {index + 1}</button>}
        </fieldset>)}
        <button type="button" className="secondary" onClick={() => setRows(items => [...items, ...initialRows(kind)])}>
          {copy.editor.addQuestion}
        </button>
      </>}
      {error && <p role="alert">{error}</p>}
      <div className="actions"><button type="submit" disabled={saving}>{saving ? copy.common.saving : copy.common.save}</button><button type="button" className="secondary" disabled={saving} onClick={onCancel}>{copy.common.cancel}</button></div>
    </form>
  </Panel>
}
