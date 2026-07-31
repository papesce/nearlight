import { useState } from 'react'
import { MainChart } from './charts/MainChart'
import { HeatMap } from './charts/HeatMap'
import { SpeedGauge } from './visuals/SpeedGauge'
import { AnimatedSphere } from './visuals/AnimatedSphere'
import { Card } from './ui/Card'
import { LiveCalculationsPanel } from './ui/LiveCalculationsPanel'
import { ThresholdSelector } from './ui/ThresholdSelector'
import { type PhysicsState, schwarzschildRadiusForMassKm } from '../physics/calculations'
import { formatSI, formatPercent } from '../utils/format'
import { CELESTIAL_OBJECTS, objectBreakupRps } from '../config/constants'

interface VisualizationsPanelProps {
  radiusKm: number
  rps: number
  physics: PhysicsState
  thresholds: number[]
  densityKgM3: number
  educationalMode: boolean
  selectedName: string | null
  logRadius: boolean
  logRotation: boolean
  onThresholdsChange: (t: number[]) => void
}

export function VisualizationsPanel({
  radiusKm,
  rps,
  physics,
  thresholds,
  densityKgM3,
  educationalMode,
  selectedName,
  logRadius,
  logRotation,
  onThresholdsChange,
}: VisualizationsPanelProps) {
  const [showExtras, setShowExtras] = useState(false)
  const [showDetails, setShowDetails] = useState(false)

  const { betaFraction, velocityKmS } = physics

  return (
    <div className="space-y-4">
      {/* Main chart — always visible */}
      <Card title="Rotation Speed vs Radius — Light-Speed Contours (1%–67% c)">
        <MainChart radiusKm={radiusKm} rps={rps} thresholds={thresholds} densityKgM3={densityKgM3} selectedName={selectedName} logRadius={logRadius} logRotation={logRotation} />
      </Card>

      {/* Toggle row */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setShowDetails((v) => !v)}
          className="text-xs px-3 py-1.5 rounded border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          {showDetails ? '▲ Hide details' : '▼ Show details'}
        </button>
        <button
          onClick={() => setShowExtras((v) => !v)}
          className="text-xs px-3 py-1.5 rounded border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          {showExtras ? '▲ Hide gauge / sphere / heat map' : '▼ Show gauge / sphere / heat map'}
        </button>
      </div>

      {/* Collapsible: gauge + sphere + heat map */}
      {showExtras && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <Card title="Surface Speed Gauge">
              <SpeedGauge betaFraction={betaFraction} velocityKmS={velocityKmS} />
            </Card>
            <Card title="Animated Sphere">
              <AnimatedSphere rps={rps} betaFraction={betaFraction} />
            </Card>
          </div>
          <Card title="Phase Map — Radius × Rotation → % of c">
            <HeatMap radiusKm={radiusKm} rps={rps} logRadius={logRadius} />
          </Card>
        </>
      )}

      {/* Collapsible: details */}
      {showDetails && (
        <>
          <LiveCalculationsPanel physics={physics} educationalMode={educationalMode} />

          <Card title="Light-Speed Thresholds">
            <ThresholdSelector selected={thresholds} onChange={onThresholdsChange} />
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
                    <th className="text-right pr-3">Surface v / c</th>
                    <th className="text-right pr-3">💥 Breakup</th>
                    <th className="text-right">⚫ BH radius</th>
                  </tr>
                </thead>
                <tbody>
                  {CELESTIAL_OBJECTS.map((obj) => {
                    const f = obj.periodS > 0 ? 1 / obj.periodS : 0
                    const beta = (2 * Math.PI * obj.radiusKm * f) / 299_792.458
                    const betaColor = beta >= 1 ? '#ef4444' : beta >= 0.1 ? '#f97316' : '#22c55e'
                    const fBU = objectBreakupRps(obj)
                    const isOver = f > fBU
                    const massKg = (4 / 3) * Math.PI * Math.pow(obj.radiusKm * 1000, 3) * obj.densityKgM3
                    const rSch = schwarzschildRadiusForMassKm(massKg)
                    const isBH = obj.radiusKm <= rSch
                    return (
                      <tr key={obj.name} className="border-b border-gray-50 dark:border-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-800/30">
                        <td className="py-1 pr-3 font-medium">{obj.name}</td>
                        <td className="text-right pr-3 font-mono">{formatSI(obj.radiusKm, 5)}</td>
                        <td className="text-right pr-3 font-mono">{formatSI(obj.periodS, 4)} s</td>
                        <td className="text-right pr-3 font-mono" style={{ color: betaColor }}>{formatPercent(beta, 4)}</td>
                        <td className="text-right pr-3 font-mono" style={{ color: isOver ? '#ef4444' : '#22c55e' }}>
                          {formatSI(fBU, 4)} rps {isOver ? '💥' : '✓'}
                        </td>
                        <td className="text-right font-mono" style={{ color: isBH ? '#a855f7' : '#6b7280' }}>
                          {formatSI(rSch, 4)} km {isBH ? '⚫' : ''}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
              💥 breakup: f = (1/2π)√(4πGρ/3) &nbsp;·&nbsp; ⚫ Schwarzschild: R_s = 2GM/c²
            </p>
          </Card>
        </>
      )}
    </div>
  )
}
