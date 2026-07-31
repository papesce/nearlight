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
  /** Name of the currently selected celestial object, used to highlight its dot */
  selectedName?: string | null
  logRadius?: boolean
  logRotation?: boolean
}

const RADIUS_MIN = 1
const RADIUS_MAX = 1_000_000
const POINTS = 200

/**
 * Build curve data for the threshold lines.
 * Points where r >= rBH (black hole region) are nulled out.
 * Points where required rps > fBreakup (disintegration region) are nulled out.
 * radiusMax controls how far right the curves are sampled — matches the dynamic x-axis domain.
 * logR controls whether radius is sampled on a log or linear scale.
 */
function buildCurveData(thresholds: number[], rBH: number | null, fBreakup: number | null, radiusMax: number, logR: boolean) {
  const data: Record<string, number | null>[] = []
  for (let i = 0; i <= POINTS; i++) {
    const t = i / POINTS
    const r = logR
      ? Math.pow(10, Math.log10(RADIUS_MIN) + t * (Math.log10(radiusMax) - Math.log10(RADIUS_MIN)))
      : RADIUS_MIN + t * (radiusMax - RADIUS_MIN)
    const row: Record<string, number | null> = { radius: r }
    // Entire column is forbidden if radius exceeds the BH collapse threshold
    const insideBH = rBH != null && r >= rBH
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

export function MainChart({ radiusKm, rps, thresholds, densityKgM3, selectedName, logRadius = true, logRotation = true }: MainChartProps) {
  const currentBeta = fractionOfC(radiusKm, rps)
  const statusColor =
    currentBeta < 0.5 ? '#22c55e' : currentBeta < 0.9 ? '#f97316' : '#ef4444'

  // Breakup frequency is density-dependent only (horizontal line)
  const fBreakup = densityKgM3 != null ? breakupRps(densityKgM3) : null
  const isAboveBreakup = fBreakup != null && rps > fBreakup

  // Black hole radius is density-dependent only (vertical line)
  const rBH = densityKgM3 != null ? schwarzschildRadiusKm(densityKgM3) : null
  const isInsideBH = rBH != null && radiusKm >= rBH

  // X-axis domain:
  // - Log mode: hug the BH threshold so the purple line sits near the right edge —
  //   extend to rBH * 2 for large rBH, and tighten below RADIUS_MAX for compact bodies.
  // - Linear mode: always end just past rBH so the purple line sits near the right edge.
  const xDomainMax = logRadius
    ? (rBH != null ? Math.max(RADIUS_MIN * 10, rBH * 2) : RADIUS_MAX)
    : (rBH != null ? rBH * 1.1 : RADIUS_MAX)

  // Curves are sampled up to xDomainMax using the appropriate scale
  const data = buildCurveData(thresholds, rBH, fBreakup, xDomainMax, logRadius)

  // Y-axis domain:
  // - Log mode: floor just below the slowest thing actually visible in the X window —
  //   the faintest threshold curve at the window's right edge (which is rBH, since
  //   curves are nulled beyond it) and any object dots inside the window.
  // - Linear mode: floor at 0, ceiling just above fBreakup so the line is near the top.
  // The ceiling is always a small multiple of fBreakup so the breakup line hugs the top
  // regardless of scale (a fixed floor like 10 rps would sink it to the middle).
  const rightEdgeR = rBH != null ? Math.min(xDomainMax, rBH) : xDomainMax
  const minFrac = thresholds.length > 0 ? Math.min(...thresholds) : 0.01
  const windowFloorRps = CELESTIAL_OBJECTS.reduce((min, obj) => {
    if (obj.radiusKm < RADIUS_MIN || obj.radiusKm > xDomainMax) return min
    const f = obj.periodS > 0 ? 1 / obj.periodS : Infinity
    return Math.min(min, f)
  }, rpsForFraction(rightEdgeR, minFrac))
  const yDomainMin = logRotation ? windowFloorRps * 0.3 : 0

  const yDomainMax = fBreakup != null
    ? Math.max(fBreakup * (logRotation ? 2 : 1.1), yDomainMin * 10)
    : 'auto'

  return (
    <div className="w-full flex flex-col gap-2">
      <ResponsiveContainer width="100%" height={480}>
        <LineChart data={data} margin={{ top: 24, right: 16, bottom: 48, left: 56 }}>
          <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
          <XAxis
            dataKey="radius"
            scale={logRadius ? 'log' : 'linear'}
            domain={[RADIUS_MIN, xDomainMax]}
            type="number"
            tickFormatter={tickFormatter}
            ticks={logRadius ? [1, 10, 100, 1000, 10000, 100000, 1000000, 10000000, 100000000, 1000000000].filter((v) => v <= xDomainMax) : undefined}
          >
            <Label value="Radius (km)" offset={0} position="insideBottom" className="fill-gray-500 text-xs" />
          </XAxis>
          <YAxis
            scale={logRotation ? 'log' : 'linear'}
            domain={[yDomainMin, yDomainMax]}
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

          {/* Black hole vertical line — always shown when within the (possibly extended) domain */}
          {rBH != null && rBH >= RADIUS_MIN && rBH <= xDomainMax && (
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

          {/* When rBH > RADIUS_MAX the whole chart is safe — no BH line needed.
              When rBH <= RADIUS_MIN the entire visible range is already past collapse. */}
          {rBH != null && rBH <= RADIUS_MIN && (
            <ReferenceLine
              x={RADIUS_MIN}
              stroke={BH_COLOR}
              strokeWidth={3}
              label={{
                value: `⚫ BH region (R_BH=${formatSI(rBH, 3)} km) — entire range is post-collapse`,
                position: 'insideTopLeft',
                fontSize: 10,
                fill: BH_COLOR,
              }}
            />
          )}

          {/* Celestial object dots at their actual (radius, rps) positions */}
          {CELESTIAL_OBJECTS.map((obj) => {
            const objRps = obj.periodS > 0 ? 1 / obj.periodS : 0
            const isSelected = selectedName === obj.name
            return (
              <ReferenceDot
                key={obj.name}
                x={obj.radiusKm}
                y={objRps}
                r={isSelected ? 7 : 4}
                fill={isSelected ? '#3b82f6' : '#94a3b8'}
                stroke={isSelected ? '#fff' : 'none'}
                strokeWidth={isSelected ? 2 : 0}
                label={isSelected
                  ? undefined
                  : { value: obj.name, position: 'top', fontSize: 8, fill: '#94a3b8' }
                }
              />
            )
          })}

          {/* Current point — orange ring = above breakup, purple ring = inside BH radius */}
          <ReferenceDot
            x={radiusKm}
            y={rps}
            r={6}
            fill={statusColor}
            stroke={isInsideBH ? BH_COLOR : isAboveBreakup ? BREAKUP_COLOR : '#fff'}
            strokeWidth={isInsideBH || isAboveBreakup ? 3 : 2}
            label={{ value: `(${formatSI(radiusKm, 4)}, ${formatSI(rps, 4)})`, position: 'right', fontSize: 9, fill: statusColor }}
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
