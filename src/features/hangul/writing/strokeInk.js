/** Lấy trung điểm x,y giữa hai điểm để nối các đoạn mực thành đường cong mượt. */
const midpoint = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]

/**
 * Từ các điểm và độ rộng bút, tạo đoạn cong {from, control, to, diameter} để canvas vẽ mực.
 * Lọc rung rất nhỏ, làm mượt pressure và thu đầu/đuôi nét; finished cho biết người học đã nhả bút.
 */
export function inkSegments(points, width, finished) {
  // Ignore subpixels when painting so hand jitter does not distort the curve.
  const samples = points.length ? [points[0]] : []
  for (const [index, point] of points.entries()) {
    const previous = samples.at(-1)
    const gap = Math.hypot(point[0] - previous[0], point[1] - previous[1])
    if (gap >= .9 || (index === points.length - 1 && gap > 0)) samples.push(point)
  }
  if (samples.length < 2) return []

  const lengths = [0]
  for (let i = 1; i < samples.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(samples[i][0] - samples[i - 1][0], samples[i][1] - samples[i - 1][1]))
  }
  const total = lengths.at(-1)
  let from = samples[0]
  let pressure = .5
  return samples.slice(1).map((point, i) => {
    const control = samples[i]
    const to = i === samples.length - 2 ? [point[0], point[1]] : midpoint(control, point)
    const position = (lengths[i] + lengths[i + 1]) / 2
    const start = Math.min(1, position / (width * 1.5))
    const tail = Math.min(1, (total - position) / (width * 2))
    const end = finished ? tail : .35 + .65 * tail
    pressure = pressure * .65 + ((control[2] ?? .5) + (point[2] ?? .5)) * .175
    const diameter = width * (.72 + pressure * .56) * (.55 + .45 * Math.min(start, end))
    const segment = { from, control, to, diameter }
    from = to
    return segment
  })
}
