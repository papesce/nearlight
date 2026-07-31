import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceDot,
  ReferenceLine,
  Label,
} from 'recharts'
import { rpsForFraction, tangentialVelocity, fractionOfC, rotationPeriod } from '../../physics/calculations'
import { thresholdColor } from '../../config/constants'
import { CELESTIAL_OBJECTS } from '../../config/constants'
import { formatSI, formatPercent, formatPeriod } from '../../utils/format'

interface MainChartProps {
  radiusKm: number
  rps: number
  thresholds: number[]
}

const RADIUS_MIN = 1
const RADIUS_MAX = 1_000_000
const POINTS = 200

function buildCurveData(thresholds: number[]) {
  const data: Record<string, number | null>[] = []
  for (let i = 0; i <= POINTS; i++) {
    const t = i / POINTS
    const logMin = Math.log10(RADIUS_MIN)
    const logMax = Math.log10(RADIUS_MAX)
    const r = Math.pow(10, logMin + t * (logMax - logMin))
    const row: Record<string, number | null> = { radius: r }
    for (const frac of thresholds) {
      row[`t_${frac}`] = rpsForFraction(r, frac)
    }
    data.push(row)
  }
  return data
}

function tickFormatter(v: number) {
  if (v >= 1_000_000) return `${v / 1_000_000}M`
  if (v >= 1_000) return `${v / 1_000}k`
  return String(v)
}

interface CustomTooltipProps {
  active?: boolean
  payload?: { value: number; dataKey: string; color: string }[]
  label?: number
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length || label == null) return null
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 shadow-lg text-xs space-y-1">
      <p className="font-semibold text-gray-700 dark:text-gray-300">R = {formatSI(label, 5)} km</p>
      {payload.map((p) => {
        const frac = parseFloat(p.dataKey.replace('t_', ''))
        const rps = p.value
        const v = tangentialVelocity(label, rps)
        const beta = fractionOfC(label, rps)
        const T = rotationPeriod(rps)
        return (
          <div key={p.dataKey} style={{ color: p.color }}>
            <span className="font-medium">{(frac * 100).toPrecision(4)}% c: </span>
            <span>{formatSI(rps, 4)} rps</span>
            <span className="ml-2 text-gray-500 dark:text-gray-400">
              v={formatSI(v, 4)} km/s · β={formatPercent(beta, 4)} · T={formatPeriod(T)}
            </span>
          </div>
        )
      })}
    </div>
  )
}

export function MainChart({ radiusKm, rps, thresholds }: MainChartProps) {
  const data = buildCurveData(thresholds)

  const currentBeta = fractionOfC(radiusKm, rps)
  const statusColor =
    currentBeta < 0.5 ? '#22c55e' : currentBeta < 0.9 ? '#f97316' : '#ef4444'

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 32, left: 48 }}>
          <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
          <XAxis
            dataKey="radius"
            scale="log"
            domain={[RADIUS_MIN, RADIUS_MAX]}
            type="number"
            tickFormatter={tickFormatter}
            ticks={[1, 10, 100, 1000, 10000, 100000, 1000000]}
          >
            <Label value="Radius (km)" offset={-20} position="insideBottom" className="fill-gray-500 text-xs" />
          </XAxis>
          <YAxis
            scale="log"
            domain={['auto', 'auto']}
            type="number"
            tickFormatter={(v: number) => formatSI(v, 3)}
          >
            <Label value="Rotation (rps)" angle={-90} position="insideLeft" dx={-12} className="fill-gray-500 text-xs" />
          </YAxis>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={(value: string) => {
              const frac = parseFloat(value.replace('t_', ''))
              return `${(frac * 100).toPrecision(4)}% c`
            }}
          />

          {thresholds.map((frac) => (
            <Line
              key={frac}
              type="monotone"
              dataKey={`t_${frac}`}
              stroke={thresholdColor(frac)}
              strokeWidth={1.5}
              dot={false}
              isAnimationActive={false}
            />
          ))}

          {/* Celestial object reference lines */}
          {CELESTIAL_OBJECTS.map((obj) => (
            <ReferenceLine
              key={obj.name}
              x={obj.radiusKm}
              stroke="#94a3b8"
              strokeDasharray="4 2"
              strokeWidth={1}
              label={{ value: obj.name, position: 'top', fontSize: 9, fill: '#94a3b8', angle: -60 }}
            />
          ))}

          {/* Current point */}
          <ReferenceDot
            x={radiusKm}
            y={rps}
            r={6}
            fill={statusColor}
            stroke="#fff"
            strokeWidth={2}
            label={{ value: `(${formatSI(radiusKm, 4)}, ${formatSI(rps, 4)})`, position: 'top', fontSize: 9, fill: statusColor }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
