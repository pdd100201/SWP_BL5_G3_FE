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

export default function StrokeCanvas({ template, settings = defaultSettings, step, showGuide, replayStep, disabled, onStroke }) {
  const canvasRef = useRef(null)
  const inkRef = useRef(null)
  const previewRef = useRef(null)
  const boardRef = useRef(null)
  const active = useRef(null)
  const frame = useRef(null)
  const settling = useRef(null)
  const { canvasWidth, canvasHeight, strokes } = template
  const [pixelRatio] = useState(() => Math.min(2, globalThis.devicePixelRatio || 1))
  const brushWidth = Math.max(3, Math.min(canvasWidth, canvasHeight) / 75)

  useEffect(() => () => {
    window.cancelAnimationFrame(frame.current)
    settling.current?.cancel()
  }, [])
  useEffect(() => {
    if (!disabled || !active.current) return
    const canvas = canvasRef.current
    const pointer = active.current.pointer
    active.current = null
    boardRef.current.dataset.writing = 'false'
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
    if (!points.length) return
    const context = canvas.getContext('2d')
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
    context.strokeStyle = '#6694ae'
    context.fillStyle = '#6694ae'
    context.lineCap = 'round'
    context.lineJoin = 'round'
    if (points.length === 1) {
      context.beginPath()
      context.arc(points[0][0], points[0][1], brushWidth * .3, 0, Math.PI * 2)
      context.fill()
      return
    }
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
    boardRef.current.dataset.writing = 'true'
    event.currentTarget.setPointerCapture(event.pointerId)
    queuePreview()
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
    boardRef.current.dataset.writing = 'false'
    window.cancelAnimationFrame(frame.current)
    frame.current = null
    clearInk(canvasRef.current)
  }

  function completeStroke(event) {
    if (event.pointerId !== active.current?.pointer) return
    collectPoints(event)
    const { points } = active.current
    active.current = null
    boardRef.current.dataset.writing = 'false'
    window.cancelAnimationFrame(frame.current)
    frame.current = null
    if (disabled || points.length < 2) { clearInk(canvasRef.current); return }
    const sample = previewRef.current.querySelector(`[data-stroke="${step}"]`)
    const boardSize = Math.min(canvasWidth, canvasHeight)
    const aligns = isOutline(strokes[step].svgPath)
      ? matchesOutline(points, sample.getBBox(), ([x, y]) => sample.isPointInFill(new DOMPoint(x, y)))
      : matchesPath(points, sample, boardSize)
    if (!onStroke(aligns)) { clearInk(canvasRef.current); return }
    settling.current?.cancel()
    clearInk(inkRef.current)
    draw(inkRef.current, points, true)
    clearInk(canvasRef.current)
    if (settings.reducedMotion || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      clearInk(inkRef.current)
    } else {
      const animation = inkRef.current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 340, easing: 'ease-out', fill: 'forwards' })
      settling.current = animation
      animation.onfinish = () => {
        clearInk(inkRef.current)
        animation.cancel()
        if (settling.current === animation) settling.current = null
      }
    }
    if (settings.vibration) navigator.vibrate?.(18)
    if (settings.sound) void playStrokeSound().catch(() => {})
  }

  return (
    <div className="stroke-practice">
      <div ref={boardRef} className="stroke-board" data-grid={settings.grid} data-disabled={disabled} data-replaying={replayStep !== null} data-complete={step === strokes.length} style={{ '--stroke-finished-ink': inkColors[settings.ink] }}>
        <StrokePreview svgRef={previewRef} template={template}
          visible={showGuide ? strokes.length : 0}
          completed={step} replayStep={replayStep} />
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
