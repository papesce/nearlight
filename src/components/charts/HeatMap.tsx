import { useMemo } from 'react'
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, Tooltip, Cell } from 'recharts'
import { fractionOfC } from '../../physics/calculations'
import { formatSI, formatPercent } from '../../utils/format'

interface HeatMapProps {
  radiusKm: number
  rps: number
  logRadius?: boolean
}

const R_STEPS = 40
const F_STEPS = 40
const R_MIN = 1
const R_MAX = 1_000_000
const F_MAX = 2

function betaToColor(beta: number): string {
  if (beta >= 1) return '#7f1d1d'
  if (beta >= 0.9) return '#ef4444'
  if (beta >= 0.5) return '#f97316'
  if (beta >= 0.1) return '#eab308'
  return '#22c55e'
}

interface HeatPoint {
  x: number
  y: number
  beta: number
  color: string
}

function buildHeatData(logR: boolean): HeatPoint[] {
  const data: HeatPoint[] = []
  for (let ri = 0; ri < R_STEPS; ri++) {
    for (let fi = 0; fi < F_STEPS; fi++) {
      const t = ri / (R_STEPS - 1)
      const r = logR
        ? Math.pow(10, Math.log10(R_MIN) + t * (Math.log10(R_MAX) - Math.log10(R_MIN)))
        : R_MIN + t * (R_MAX - R_MIN)
      const f = (fi / (F_STEPS - 1)) * F_MAX
      const beta = fractionOfC(r, f)
      data.push({ x: r, y: f, beta, color: betaToColor(beta) })
    }
  }
  return data
}

interface CustomTooltipProps {
  active?: boolean
  payload?: { payload: HeatPoint }[]
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null
  const { x, y, beta } = payload[0].payload
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded p-2 shadow text-xs space-y-0.5">
      <p>R = {formatSI(x, 4)} km</p>
      <p>f = {formatSI(y, 4)} rps</p>
      <p>β = {formatPercent(beta, 4)}</p>
    </div>
  )
}

export function HeatMap({ radiusKm, rps, logRadius = true }: HeatMapProps) {
  const data = useMemo(() => buildHeatData(logRadius), [logRadius])

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 8, right: 16, bottom: 20, left: 48 }}>
          <XAxis
            dataKey="x"
            type="number"
            scale={logRadius ? 'log' : 'linear'}
            domain={[R_MIN, R_MAX]}
            tickFormatter={(v: number) => formatSI(v, 2)}
            name="Radius (km)"
          />
          <YAxis
            dataKey="y"
            type="number"
            domain={[0, F_MAX]}
            name="Rotation (rps)"
          />
          <Tooltip content={<CustomTooltip />} />
          <Scatter data={data} isAnimationActive={false}>
            {data.map((entry, index) => (
              <Cell key={index} fill={entry.color} fillOpacity={0.85} />
            ))}
          </Scatter>
          {/* Current point */}
          <Scatter
            data={[{ x: radiusKm, y: rps, beta: fractionOfC(radiusKm, rps), color: '#fff' }]}
            isAnimationActive={false}
          >
            <Cell fill="#ffffff" stroke="#000" strokeWidth={2} />
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
      {/* Color legend */}
      <div className="flex items-center gap-3 mt-1 text-xs text-gray-500 justify-center flex-wrap">
        {[
          { label: '0–10%', color: '#22c55e' },
          { label: '10–50%', color: '#eab308' },
          { label: '50–90%', color: '#f97316' },
          { label: '90–100%', color: '#ef4444' },
          { label: '>100%', color: '#7f1d1d' },
        ].map(({ label, color }) => (
          <span key={label} className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-sm inline-block" style={{ backgroundColor: color }} />
            {label} c
          </span>
        ))}
      </div>
    </div>
  )
}
