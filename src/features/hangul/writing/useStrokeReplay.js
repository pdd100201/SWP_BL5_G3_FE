import { useEffect, useState } from 'react'

export const replayStrokeDuration = 600

export function useStrokeReplay(total) {
  const [step, setStep] = useState(null)

  useEffect(() => {
    if (step === null) return
    const timer = window.setTimeout(() => {
      setStep(step + 1 < total ? step + 1 : null)
    }, replayStrokeDuration + 160)
    return () => window.clearTimeout(timer)
  }, [step, total])

  return {
    step,
    start: () => { if (total > 0) setStep(0) },
    stop: () => setStep(null),
  }
}
