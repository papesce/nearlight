import { useEffect, useRef } from 'react'
import { formatSI, formatPercent } from '../../utils/format'

interface SpeedGaugeProps {
  betaFraction: number
  velocityKmS: number
}

function betaToColor(beta: number): string {
  if (beta >= 1) return '#7f1d1d'
  if (beta >= 0.9) return '#ef4444'
  if (beta >= 0.5) return '#f97316'
  if (beta >= 0.1) return '#eab308'
  return '#22c55e'
}

export function SpeedGauge({ betaFraction, velocityKmS }: SpeedGaugeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = canvas.width
    const H = canvas.height
    const cx = W / 2
    const cy = H * 0.62
    const R = Math.min(W, H) * 0.38

    ctx.clearRect(0, 0, W, H)

    // Draw colored arc segments
    const segments = [
      { from: 0, to: 0.1, color: '#22c55e' },
      { from: 0.1, to: 0.5, color: '#eab308' },
      { from: 0.5, to: 0.9, color: '#f97316' },
      { from: 0.9, to: 1.0, color: '#ef4444' },
      { from: 1.0, to: 1.2, color: '#7f1d1d' },
    ]

    for (const seg of segments) {
      const a1 = Math.PI + seg.from * Math.PI
      const a2 = Math.PI + seg.to * Math.PI
      ctx.beginPath()
      ctx.arc(cx, cy, R, a1, a2)
      ctx.strokeStyle = seg.color
      ctx.lineWidth = 16
      ctx.lineCap = 'butt'
      ctx.stroke()
    }

    // Needle
    const clampedBeta = Math.min(betaFraction, 1.2)
    const needleAngle = Math.PI + clampedBeta * Math.PI
    const needleLen = R - 8
    const nx = cx + needleLen * Math.cos(needleAngle)
    const ny = cy + needleLen * Math.sin(needleAngle)
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(nx, ny)
    ctx.strokeStyle = betaToColor(betaFraction)
    ctx.lineWidth = 3
    ctx.lineCap = 'round'
    ctx.stroke()

    // Center dot
    ctx.beginPath()
    ctx.arc(cx, cy, 6, 0, Math.PI * 2)
    ctx.fillStyle = betaToColor(betaFraction)
    ctx.fill()

    // Tick labels
    ctx.fillStyle = '#6b7280'
    ctx.font = `${R * 0.13}px monospace`
    ctx.textAlign = 'center'
    const labels = [0, 0.25, 0.5, 0.75, 1.0]
    for (const label of labels) {
      const angle = Math.PI + label * Math.PI
      const lx = cx + (R + 18) * Math.cos(angle)
      const ly = cy + (R + 18) * Math.sin(angle)
      ctx.fillText(`${label * 100}%`, lx, ly)
    }
  }, [betaFraction])

  const color = betaToColor(betaFraction)

  return (
    <div className="flex flex-col items-center gap-2">
      <canvas ref={canvasRef} width={260} height={160} className="w-full max-w-xs" />
      <div className="text-center space-y-0.5">
        <p className="text-2xl font-mono font-bold" style={{ color }}>
          {formatPercent(betaFraction, 5)}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {formatSI(velocityKmS, 5)} km/s
        </p>
      </div>
    </div>
  )
}
