/** Tính khoảng cách Euclid giữa hai điểm theo x,y; không dùng pressure trong phép chấm hình học. */
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])

/** Nhận diện path khép kín qua lệnh Z/z để chọn nhánh kiểm tra vùng fill thay vì đường trung tâm. */
export const isOutline = path => /z/i.test(path)

/**
 * Nội suy đường vẽ thành 25 điểm cách đều theo chiều dài để so được với 25 điểm mẫu.
 * Đường không có chiều dài trả []; số mẫu không phụ thuộc số sự kiện pointer hoặc tốc độ viết.
 */
function resample(points) {
  const lengths = [0]
  for (let i = 1; i < points.length; i++) lengths.push(lengths[i - 1] + distance(points[i - 1], points[i]))
  const total = lengths.at(-1)
  if (!total) return []
  let edge = 1
  return Array.from({ length: 25 }, (_, i) => {
    const offset = total * i / 24
    while (edge < points.length - 1 && lengths[edge] < offset) edge++
    const from = points[edge - 1], to = points[edge]
    const ratio = (offset - lengths[edge - 1]) / (lengths[edge] - lengths[edge - 1] || 1)
    return [from[0] + (to[0] - from[0]) * ratio, from[1] + (to[1] - from[1]) * ratio]
  })
}

/**
 * Trả true khi điểm đầu/cuối và sai lệch toàn đường cùng nằm trong ngưỡng so với mẫu theo đúng thứ tự.
 * tolerance = 7.5% boardSize; mỗi điểm lệch tối đa 2*tolerance, trung bình không quá tolerance.
 */
export function matchesStroke(points, sample, boardSize) {
  const drawn = resample(points)
  if (!drawn.length || !sample.length) return false
  const tolerance = boardSize * .075
  if (distance(drawn[0], sample[0]) > tolerance || distance(drawn.at(-1), sample.at(-1)) > tolerance) return false
  const offsets = drawn.map((point, index) => distance(point, sample[index]))
  return offsets.every(offset => offset <= tolerance * 2)
    && offsets.reduce((sum, offset) => sum + offset, 0) / offsets.length <= tolerance
}

// An outlined glyph has no centerline or direction. Check coverage and placement only.
/**
 * Chấm nét outline bằng độ trải trên trục dài >=55% và ít nhất 75% điểm nằm trong vùng fill.
 * bounds là bounding box mẫu, contains kiểm tra điểm trong SVG; nhánh này không kiểm tra hướng viết.
 */
export function matchesOutline(points, bounds, contains) {
  const drawn = resample(points)
  if (!drawn.length) return false
  const horizontal = bounds.width >= bounds.height
  const axis = horizontal ? 0 : 1
  const coordinates = drawn.map(point => point[axis])
  const coverage = Math.max(...coordinates) - Math.min(...coordinates)
  return coverage >= (horizontal ? bounds.width : bounds.height) * .55
    && drawn.filter(contains).length >= drawn.length * .75
}
