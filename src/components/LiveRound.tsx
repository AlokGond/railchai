import { useEffect, useState } from 'react'

export function useCountdown(cycleSeconds = 480) {
  const [secondsLeft, setSecondsLeft] = useState(cycleSeconds)

  useEffect(() => {
    const tick = () => {
      const now = Math.floor(Date.now() / 1000)
      const left = cycleSeconds - (now % cycleSeconds)
      setSecondsLeft(left)
    }
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [cycleSeconds])

  const mins = Math.floor(secondsLeft / 60)
  const secs = secondsLeft % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export function LiveRound({ label = 'Next pantry round' }: { label?: string }) {
  const countdown = useCountdown()

  return (
    <span className="live-pill">
      <span className="live-dot" aria-hidden="true" />
      <span className="live-pill-label">{label}</span>
      <span className="live-pill-time">{countdown}</span>
    </span>
  )
}
