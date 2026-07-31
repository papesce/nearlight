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
import { rpsForFraction, tangentialVelocity, fractionOfC, rotationPeriod, breakupRps, schwarzschildRadiusKm } from '../../physics/calculations'
import { thresholdColor } from '../../config/constants'
import { CELESTIAL_OBJECTS } from '../../config/constants'
import { formatSI, formatPercent, formatPeriod } from '../../utils/format'

interface MainChartProps {
  radiusKm: number
  rps: number
  thresholds: number[]
  /** Optional density for the current body (kg/m³) — draws the breakup line when provided */
  densityKgM3?: number
}

const RADIUS_MIN = 1
const RADIUS_MAX = 1_000_000
const POINTS = 200

/**
 * Build curve data for the threshold lines.
 * Points with r ≤ rBH (black hole region) are nulled out (left of BH line).
 * Points where required rps > fBreakup (disintegration region) are nulled out (above breakup line).
 */
function buildCurveData(thresholds: number[], rBH: number | null, fBreakup: number | null) {
  const data: Record<string, number | null>[] = []
  for (let i = 0; i <= POINTS; i++) {
    const t = i / POINTS
    const logMin = Math.log10(RADIUS_MIN)
    const logMax = Math.log10(RADIUS_MAX)
    const r = Math.pow(10, logMin + t * (logMax - logMin))
    const row: Record<string, number | null> = { radius: r }
    // Entire column is forbidden if inside BH radius
    const insideBH = rBH != null && r <= rBH
    for (const frac of thresholds) {
      if (insideBH) {
        row[`t_${frac}`] = null
      } else {
        const f = rpsForFraction(r, frac)
        // Null out points above the breakup limit
        row[`t_${frac}`] = fBreakup != null && f > fBreakup ? null : f
      }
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

/** Stroke color for the breakup line */
const BREAKUP_COLOR = '#f97316'

/** Stroke color for the black hole radius line */
const BH_COLOR = '#a855f7'

export function MainChart({ radiusKm, rps, thresholds, densityKgM3 }: MainChartProps) {
  const currentBeta = fractionOfC(radiusKm, rps)
  const statusColor =
    currentBeta < 0.5 ? '#22c55e' : currentBeta < 0.9 ? '#f97316' : '#ef4444'

  // Breakup frequency is density-dependent only (horizontal line)
  const fBreakup = densityKgM3 != null ? breakupRps(densityKgM3) : null
  const isAboveBreakup = fBreakup != null && rps > fBreakup

  // Black hole radius is density-dependent only (vertical line)
  const rBH = densityKgM3 != null ? schwarzschildRadiusKm(densityKgM3) : null
  const isInsideBH = rBH != null && radiusKm <= rBH

  // Curves are clipped at rBH (left) and fBreakup (top)
  const data = buildCurveData(thresholds, rBH, fBreakup)

  // Y-axis domain: always include fBreakup so the breakup line is visible
  // even when it's far above the data curves (e.g. neutron star).
  // We pad by one order of magnitude above fBreakup to give room for the label.
  const yDomainMax = fBreakup != null
    ? Math.max(fBreakup * 2, 10)   // at least 2× breakup so the line has breathing room
    : 'auto'

  return (
    <div className="w-full h-[480px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 24, right: 16, bottom: 32, left: 56 }}>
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
            domain={[0.000001, yDomainMax]}
            type="number"
            tickFormatter={(v: number) => formatSI(v, 3)}
            allowDataOverflow
          >
            <Label value="Rotation (rps)" angle={-90} position="insideLeft" dx={-16} className="fill-gray-500 text-xs" />
          </YAxis>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={(value: string) => {
              if (value === 'breakup') return '💥 Disintegration limit'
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

          {/* Gravitational breakup horizontal reference line */}
          {fBreakup != null && (
            <ReferenceLine
              y={fBreakup}
              stroke={BREAKUP_COLOR}
              strokeWidth={2}
              strokeDasharray="6 3"
              label={{
                value: `💥 Breakup  ${formatSI(fBreakup, 3)} rps`,
                position: 'insideTopRight',
                fontSize: 10,
                fill: BREAKUP_COLOR,
              }}
            />
          )}

          {/* Black hole vertical line — only when within chart range */}
          {rBH != null && rBH >= RADIUS_MIN && rBH <= RADIUS_MAX && (
            <ReferenceLine
              x={rBH}
              stroke={BH_COLOR}
              strokeWidth={2}
              strokeDasharray="3 3"
              label={{
                value: `⚫ BH  ${formatSI(rBH, 3)} km`,
                position: 'insideTopLeft',
                fontSize: 10,
                fill: BH_COLOR,
              }}
            />
          )}

          {/* When rBH < RADIUS_MIN the whole chart is in BH territory — shade left edge */}
          {rBH != null && rBH < RADIUS_MIN && (
            <ReferenceLine
              x={RADIUS_MIN}
              stroke={BH_COLOR}
              strokeWidth={3}
              label={{
                value: `⚫ BH region (R_s=${formatSI(rBH, 3)} km) — entire range is post-collapse`,
                position: 'insideTopLeft',
                fontSize: 10,
                fill: BH_COLOR,
              }}
            />
          )}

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

          {/* Current point — orange ring = above breakup, purple ring = inside BH radius */}
          <ReferenceDot
            x={radiusKm}
            y={rps}
            r={6}
            fill={statusColor}
            stroke={isInsideBH ? BH_COLOR : isAboveBreakup ? BREAKUP_COLOR : '#fff'}
            strokeWidth={isInsideBH || isAboveBreakup ? 3 : 2}
            label={{ value: `(${formatSI(radiusKm, 4)}, ${formatSI(rps, 4)})`, position: 'top', fontSize: 9, fill: statusColor }}
          />
        </LineChart>
      </ResponsiveContainer>

      {/* Inline legends */}
      <div className="flex flex-col gap-1 mt-1">
        {fBreakup != null && (
          <div className="flex items-center gap-1.5 text-xs" style={{ color: BREAKUP_COLOR }}>
            <svg width="24" height="10">
              <line x1="0" y1="5" x2="24" y2="5" stroke={BREAKUP_COLOR} strokeWidth="2" strokeDasharray="6 3" />
            </svg>
            <span>
              Breakup limit (ρ = {formatSI(densityKgM3!, 4)} kg/m³) → f = {formatSI(fBreakup, 4)} rps
            </span>
          </div>
        )}
        {rBH != null && (
          <div className="flex items-center gap-1.5 text-xs" style={{ color: BH_COLOR }}>
            <svg width="24" height="10">
              <line x1="0" y1="5" x2="24" y2="5" stroke={BH_COLOR} strokeWidth="2" strokeDasharray="3 3" />
            </svg>
            <span>
              Black hole radius (ρ = {formatSI(densityKgM3!, 4)} kg/m³) → R = {formatSI(rBH, 4)} km
              {rBH < RADIUS_MIN && ' (< chart range, body is already a black hole)'}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
