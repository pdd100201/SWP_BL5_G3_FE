import { useId } from 'react'
import { isOutline } from '../strokeMatch.js'
import { replayStrokeDuration } from '../useStrokeReplay.js'

/**
 * Render strokes của template thành SVG theo số nét hiện/đã hoàn thành và trạng thái replay.
 * data-stroke lưu index để StrokeCanvas lấy đúng nét mẫu khi chấm; svgRef cho phép cha truy cập SVG.
 */
export default function StrokePreview({ template, visible = template.strokes.length, active = -1, completed = 0, replayStep = null, showStart = false, svgRef }) {
  const { canvasWidth: width, canvasHeight: height, strokes } = template
  const markerId = useId()
  return <svg ref={svgRef} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
    {showStart && <defs>
      <marker id={markerId} markerWidth="18" markerHeight="18" refX="9" refY="9" markerUnits="userSpaceOnUse">
        <circle cx="9" cy="9" r="6.5" fill="#fffdf4" stroke="#315d49" strokeWidth="2.5" />
      </marker>
    </defs>}
    {strokes.map(({ svgPath, strokeNo }, index) => {
      const outline = isOutline(svgPath)
      const animating = index === replayStep
      const visibleCount = replayStep === null ? Math.max(visible, completed) : replayStep + 1
      const className = animating ? (outline ? 'stroke-replay-outline' : 'stroke-replay-line') :
        replayStep === null && index < completed ? 'stroke-completed' :
          (index === active || (replayStep !== null && index < replayStep) ? 'stroke-active' : undefined)
      return <path key={strokeNo} data-stroke={index} d={svgPath} className={className}
        opacity={index < visibleCount ? undefined : 0}
        fill={outline ? 'currentColor' : 'none'} stroke="currentColor"
        pathLength={animating && !outline ? 1 : undefined}
        style={animating ? { animationDuration: `${replayStrokeDuration}ms` } : undefined}
        markerStart={showStart && index === active && !outline ? `url(#${markerId})` : undefined}
        strokeWidth={Math.min(width, height) / 32} strokeLinecap="round" strokeLinejoin="round" />
    })}
  </svg>
}
