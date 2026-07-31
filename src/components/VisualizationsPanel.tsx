import { MainChart } from './charts/MainChart'
import { HeatMap } from './charts/HeatMap'
import { SpeedGauge } from './visuals/SpeedGauge'
import { AnimatedSphere } from './visuals/AnimatedSphere'
import { Card } from './ui/Card'
import { type PhysicsState } from '../physics/calculations'
import { formatSI, formatPercent } from '../utils/format'
import { CELESTIAL_OBJECTS } from '../config/constants'
import { rpsForFraction } from '../physics/calculations'

interface VisualizationsPanelProps {
  radiusKm: number
  rps: number
  physics: PhysicsState
  thresholds: number[]
}

export function VisualizationsPanel({ radiusKm, rps, physics, thresholds }: VisualizationsPanelProps) {
  const { betaFraction, velocityKmS } = physics
  const isSupra = betaFraction >= 1

  // Export chart data as CSV
  function exportCsv() {
    const rows: string[] = ['Radius (km),Threshold (%c),Required rps']
    const radii = [1, 10, 100, 1000, 6371, 10000, 69911, 100000, 695700, 1000000]
    for (const r of radii) {
      for (const t of thresholds) {
        const f = rpsForFraction(r, t)
        rows.push(`${r},${t * 100},${f}`)
      }
    }
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'rotation-data.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4">
      {/* Superluminal warning */}
      {isSupra && (
        <div className="rounded-xl border-2 border-red-500 bg-red-50 dark:bg-red-950/40 p-4">
          <p className="text-sm font-semibold text-red-600 dark:text-red-400">⚠ Physically Impossible Configuration</p>
          <p className="text-xs text-red-500 dark:text-red-300 mt-1">
            No material object can rotate rigidly such that its surface exceeds the speed of light.
            Classical mechanics breaks down in this regime. The surface velocity {formatSI(velocityKmS, 5)} km/s
            ({formatPercent(betaFraction, 4)}) exceeds c.
          </p>
        </div>
      )}

      {/* Main chart */}
      <Card title="Rotation Speed vs Radius — Light-Speed Contours">
        <MainChart radiusKm={radiusKm} rps={rps} thresholds={thresholds} />
        <div className="flex justify-end mt-2">
          <button
            onClick={exportCsv}
            className="text-xs px-3 py-1 rounded border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            Export CSV
          </button>
        </div>
      </Card>

      {/* Gauge + Sphere side-by-side */}
      <div className="grid grid-cols-2 gap-4">
        <Card title="Surface Speed Gauge">
          <SpeedGauge betaFraction={betaFraction} velocityKmS={velocityKmS} />
        </Card>
        <Card title="Animated Sphere">
          <AnimatedSphere rps={rps} betaFraction={betaFraction} />
        </Card>
      </div>

      {/* Heat map */}
      <Card title="Phase Map — Radius × Rotation → % of c">
        <HeatMap radiusKm={radiusKm} rps={rps} />
      </Card>

      {/* Reference objects table */}
      <Card title="Reference Objects">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-gray-400 border-b border-gray-100 dark:border-gray-800">
                <th className="text-left py-1 pr-3">Object</th>
                <th className="text-right pr-3">Radius (km)</th>
                <th className="text-right pr-3">Period</th>
                <th className="text-right">Surface v / c</th>
              </tr>
            </thead>
            <tbody>
              {CELESTIAL_OBJECTS.map((obj) => {
                const f = obj.periodS > 0 ? 1 / obj.periodS : 0
                const beta = (2 * Math.PI * obj.radiusKm * f) / 299_792.458
                const betaColor =
                  beta >= 1 ? '#ef4444' : beta >= 0.1 ? '#f97316' : '#22c55e'
                return (
                  <tr key={obj.name} className="border-b border-gray-50 dark:border-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                    <td className="py-1 pr-3 font-medium">{obj.name}</td>
                    <td className="text-right pr-3 font-mono">{formatSI(obj.radiusKm, 5)}</td>
                    <td className="text-right pr-3 font-mono">{formatSI(obj.periodS, 4)} s</td>
                    <td className="text-right font-mono" style={{ color: betaColor }}>
                      {formatPercent(beta, 4)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
