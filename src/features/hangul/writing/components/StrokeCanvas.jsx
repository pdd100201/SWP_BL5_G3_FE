import { useRef } from 'react'
import { defaultSettings, inkColors } from '../../../learning-settings/index.js'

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

export default function StrokeCanvas({ template, settings = defaultSettings, onPracticed }) {
  const canvasRef = useRef(null)
  const activePointer = useRef(null)
  const hasDrawn = useRef(false)
  const { canvasWidth, canvasHeight, strokes } = template

  function point(event) {
    const bounds = event.currentTarget.getBoundingClientRect()
    return [
      (event.clientX - bounds.left) * canvasWidth / bounds.width,
      (event.clientY - bounds.top) * canvasHeight / bounds.height,
    ]
  }

  function startStroke(event) {
    if (event.button !== 0 || activePointer.current !== null) return

    const canvas = event.currentTarget
    activePointer.current = event.pointerId
    hasDrawn.current = false
    canvas.setPointerCapture(event.pointerId)
    const context = canvas.getContext('2d')
    context.beginPath()
    context.strokeStyle = inkColors[settings.ink]
    context.lineWidth = Math.max(1, canvasWidth / 65)
    context.lineCap = 'round'
    context.lineJoin = 'round'
    context.moveTo(...point(event))
  }

  function drawStroke(event) {
    if (event.pointerId !== activePointer.current) return
    const context = event.currentTarget.getContext('2d')
    hasDrawn.current = true
    const [x, y] = point(event)
    context.lineTo(x, y)
    context.stroke()
    context.beginPath()
    context.moveTo(x, y)
  }

  function finishStroke(event) {
    if (event.pointerId === activePointer.current) activePointer.current = null
  }

  function completeStroke(event) {
    if (event.pointerId !== activePointer.current) return
    finishStroke(event)
    if (!hasDrawn.current) return
    onPracticed?.()
    if (settings.vibration) navigator.vibrate?.(18)
    if (settings.sound) void playStrokeSound().catch(() => {})
  }

  function clearCanvas() {
    const canvas = canvasRef.current
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height)
  }

  return (
    <div className="stroke-practice">
      <div className="stroke-board" data-grid={settings.grid}>
        <svg viewBox={`0 0 ${canvasWidth} ${canvasHeight}`} aria-hidden="true">
          {strokes.map(({ strokeNo, svgPath }) => <path key={strokeNo} d={svgPath} fill={svgPath.includes('Z') || svgPath.includes('z') ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={canvasWidth / 35} strokeLinecap="round" strokeLinejoin="round" />)}
        </svg>
        <canvas
          ref={canvasRef}
          width={canvasWidth}
          height={canvasHeight}
          aria-label="Vùng tô theo mẫu nét Hangul"
          onPointerDown={startStroke}
          onPointerMove={drawStroke}
          onPointerUp={completeStroke}
          onPointerCancel={finishStroke}
          onLostPointerCapture={finishStroke}
        />
      </div>
      <button type="button" onClick={clearCanvas}>Xóa nét đã vẽ</button>
    </div>
  )
}
