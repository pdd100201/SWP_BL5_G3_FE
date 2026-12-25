import { useEffect, useState } from 'react'

export const replayStrokeDuration = 600

/** Quản lý index nét đang phát mẫu: null là dừng; start/stop điều khiển replay mà không sửa tiến độ luyện. */
export function useStrokeReplay(total) {
  const [step, setStep] = useState(null)

  /** Sau thời lượng animation và khoảng nghỉ, chuyển sang nét kế; hết total thì tự dừng. */
  useEffect(() => {
    if (step === null) return
    const timer = window.setTimeout(() => {
      setStep(step + 1 < total ? step + 1 : null)
    }, replayStrokeDuration + 160)
    return () => window.clearTimeout(timer)
  }, [step, total])

  return {
    step,
    /** Bắt đầu từ nét đầu tiên khi template có nét. */
    start: () => { if (total > 0) setStep(0) },
    /** Đưa replay về trạng thái dừng, không thay đổi step của WritingSession. */
    stop: () => setStep(null),
  }
}
