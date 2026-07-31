import { useEffect, useRef } from 'react'

interface AnimatedSphereProps {
  rps: number
  betaFraction: number
}

export function AnimatedSphere({ rps, betaFraction }: AnimatedSphereProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const angleRef = useRef(0)
  const rafRef = useRef<number>(0)
  const lastRef = useRef<number>(0)

  const isSupra = betaFraction >= 1

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = canvas.width
    const H = canvas.height
    const cx = W / 2
    const cy = H / 2
    const r = Math.min(W, H) * 0.38

    function drawFrame(now: number) {
      const dt = Math.min((now - lastRef.current) / 1000, 0.1)
      lastRef.current = now

      // Advance angle; cap visual speed to avoid seizure-inducing flicker
      const visualRps = Math.min(Math.abs(rps), 3)
      angleRef.current += visualRps * 2 * Math.PI * dt
      const angle = angleRef.current

      ctx!.clearRect(0, 0, W, H)

      // Sphere gradient fill
      const grad = ctx!.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.05, cx, cy, r)
      grad.addColorStop(0, '#e0f2fe')
      grad.addColorStop(0.6, '#3b82f6')
      grad.addColorStop(1, '#1e3a5f')
      ctx!.beginPath()
      ctx!.arc(cx, cy, r, 0, Math.PI * 2)
      ctx!.fillStyle = grad
      ctx!.fill()

      // Equatorial ellipse (rotates)
      ctx!.save()
      ctx!.beginPath()
      ctx!.ellipse(cx, cy, r, r * Math.abs(Math.sin(angle)) * 0.25 + 1, 0, 0, Math.PI * 2)
      ctx!.strokeStyle = 'rgba(255,255,255,0.7)'
      ctx!.lineWidth = 2
      ctx!.stroke()
      ctx!.restore()

      // Latitude lines
      for (const lat of [-0.5, 0.5]) {
        const ly = cy + r * lat
        const rLat = Math.sqrt(Math.max(0, r * r - (r * lat) * (r * lat)))
        ctx!.beginPath()
        ctx!.ellipse(cx, ly, rLat, rLat * 0.12, 0, 0, Math.PI * 2)
        ctx!.strokeStyle = 'rgba(255,255,255,0.2)'
        ctx!.lineWidth = 1
        ctx!.stroke()
      }

      // Superluminal warning overlay
      if (isSupra) {
        ctx!.fillStyle = 'rgba(127, 29, 29, 0.35)'
        ctx!.beginPath()
        ctx!.arc(cx, cy, r, 0, Math.PI * 2)
        ctx!.fill()
      }

      rafRef.current = requestAnimationFrame(drawFrame)
    }

    lastRef.current = performance.now()
    rafRef.current = requestAnimationFrame(drawFrame)
    return () => cancelAnimationFrame(rafRef.current)
  }, [rps, isSupra])

  return (
    <div className="flex flex-col items-center gap-2">
      <canvas
        ref={canvasRef}
        width={200}
        height={200}
        className="rounded-full"
      />
      {isSupra && (
        <p className="text-xs text-red-500 dark:text-red-400 text-center max-w-xs px-2">
          ⚠ According to special relativity, the surface would require superluminal motion.
          This configuration is physically impossible.
        </p>
      )}
    </div>
  )
}
