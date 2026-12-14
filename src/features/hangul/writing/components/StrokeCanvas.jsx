import { useEffect, useRef, useState } from 'react'
import { defaultSettings, inkColors } from '../../../learning-settings/index.js'
import { isOutline, matchesOutline, matchesStroke } from '../strokeMatch.js'
import { inkSegments } from '../strokeInk.js'
import StrokePreview from './StrokePreview.jsx'

async function playStrokeSound() {
  if (!window.AudioContext) return
  const audio = new AudioContext()
  try {
    await audio.resume()
    const tone = audio.createOscillator()
    const volume = audio.createGain()
    const now = audio.currentTime
    tone.frequency.value = 480
    volume.gain.setValueAtTime(.05, now)
    volume.gain.exponentialRampToValueAtTime(.001, now + .09)
    tone.connect(volume).connect(audio.destination)
    tone.onended = () => { void audio.close() }
    tone.start(now)
    tone.stop(now + .09)
  } catch {
    await audio.close()
  }
}

function clearInk(canvas) {
  const context = canvas.getContext('2d')
  context.resetTransform()
  context.clearRect(0, 0, canvas.width, canvas.height)
}

export default function StrokeCanvas({ template, settings = defaultSettings, step, showGuide, highlightNext, replayStep, disabled, onStroke }) {
  const canvasRef = useRef(null)
  const inkRef = useRef(null)
  const previewRef = useRef(null)
  const active = useRef(null)
  const frame = useRef(null)
  const { canvasWidth, canvasHeight, strokes } = template
  const [pixelRatio] = useState(() => Math.min(2, globalThis.devicePixelRatio || 1))
  const brushWidth = Math.max(3, Math.min(canvasWidth, canvasHeight) / 38)

  useEffect(() => () => window.cancelAnimationFrame(frame.current), [])
  useEffect(() => {
    if (!disabled || !active.current) return
    const canvas = canvasRef.current
    const pointer = active.current.pointer
    active.current = null
    if (canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer)
    clearInk(canvas)
  }, [disabled])

  function point(event, bounds) {
    return [
      (event.clientX - bounds.left) * canvasWidth / bounds.width,
      (event.clientY - bounds.top) * canvasHeight / bounds.height,
      event.pointerType !== 'mouse' && event.pressure > 0 ? event.pressure : .5,
    ]
  }

  function draw(canvas, points, finished) {
    if (points.length < 2) return
    const context = canvas.getContext('2d')
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
    context.strokeStyle = inkColors[settings.ink]
    context.lineCap = 'round'
    context.lineJoin = 'round'
    for (const { from, control, to, diameter } of inkSegments(points, brushWidth, finished)) {
      context.beginPath()
      context.lineWidth = diameter
      context.moveTo(from[0], from[1])
      context.quadraticCurveTo(control[0], control[1], ...to)
      context.stroke()
    }
  }

  function queuePreview() {
    if (frame.current !== null) return
    frame.current = window.requestAnimationFrame(() => {
      frame.current = null
      if (!active.current) return
      clearInk(canvasRef.current)
      draw(canvasRef.current, active.current.points, false)
    })
  }

  function startStroke(event) {
    if (disabled || event.button !== 0 || active.current || step >= strokes.length) return
    active.current = { pointer: event.pointerId, points: [point(event, event.currentTarget.getBoundingClientRect())] }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function collectPoints(event) {
    const stroke = active.current
    if (event.pointerId !== stroke?.pointer) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const samples = event.nativeEvent.getCoalescedEvents?.() ?? []
    for (const sample of [...samples, event]) {
      const next = point(sample, bounds)
      const previous = stroke.points.at(-1)
      if (previous[0] !== next[0] || previous[1] !== next[1]) stroke.points.push(next)
    }
  }

  function drawStroke(event) {
    if (event.pointerId !== active.current?.pointer) return
    collectPoints(event)
    queuePreview()
  }

  function finishStroke(event) {
    if (event.pointerId !== active.current?.pointer) return
    active.current = null
    clearInk(canvasRef.current)
  }

  function completeStroke(event) {
    if (event.pointerId !== active.current?.pointer) return
    collectPoints(event)
    const { points } = active.current
    active.current = null
    clearInk(canvasRef.current)
    if (disabled || points.length < 2) return
    const sample = previewRef.current.querySelector(`[data-stroke="${step}"]`)
    const boardSize = Math.min(canvasWidth, canvasHeight)
    const aligns = isOutline(strokes[step].svgPath)
      ? matchesOutline(points, sample.getBBox(), ([x, y]) => sample.isPointInFill(new DOMPoint(x, y)))
      : matchesPath(points, sample, boardSize)
    if (!onStroke(aligns)) return
    draw(inkRef.current, points, true)
    if (settings.vibration) navigator.vibrate?.(18)
    if (settings.sound) void playStrokeSound().catch(() => {})
  }

  return (
    <div className="stroke-practice">
      <div className="stroke-board" data-grid={settings.grid} data-disabled={disabled} data-replaying={replayStep !== null}>
        <StrokePreview svgRef={previewRef} template={template}
          visible={showGuide ? strokes.length : 0}
          active={highlightNext && replayStep === null ? step : -1} replayStep={replayStep} />
        <canvas className="stroke-ink" ref={inkRef} width={canvasWidth * pixelRatio} height={canvasHeight * pixelRatio} aria-hidden="true" />
        <canvas
          ref={canvasRef}
          width={canvasWidth * pixelRatio}
          height={canvasHeight * pixelRatio}
          aria-label="Bảng luyện viết Hangul"
          aria-disabled={disabled}
          onPointerDown={startStroke}
          onPointerMove={drawStroke}
          onPointerUp={completeStroke}
          onPointerCancel={finishStroke}
          onLostPointerCapture={finishStroke}
        />
      </div>
    </div>
  )
}

function matchesPath(points, path, boardSize) {
  const length = path.getTotalLength()
  if (!length) return false
  const sample = Array.from({ length: 25 }, (_, index) => {
    const { x, y } = path.getPointAtLength(length * index / 24)
    return [x, y]
  })
  return matchesStroke(points, sample, boardSize)
}
