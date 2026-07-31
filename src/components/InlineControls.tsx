import { formatSI, formatNumberFull } from '../utils/format'
import { fromRps, ROTATION_UNITS, type RotationUnit } from '../config/constants'

interface InlineControlsProps {
  radiusKm: number
  rps: number
  densityKgM3: number
  maxRadiusKm: number
  maxRps: number
  rotationUnit: RotationUnit
  logRadius: boolean
  logRotation: boolean
  onRadiusChange: (r: number) => void
  onRpsChange: (f: number) => void
  onDensityChange: (d: number) => void
  onRotationUnitChange: (u: RotationUnit) => void
}

const RADIUS_MIN = 1
const DENSITY_MIN = 1
const DENSITY_MAX = 1e18
/** Smallest non-zero rps the log slider snaps to (just below the slowest real object) */
const RPS_SLIDER_MIN = 1e-8

function logPos(value: number, min: number, max: number): number {
  return ((Math.log10(value) - Math.log10(min)) / (Math.log10(max) - Math.log10(min))) * 1000
}

function logFromPos(pos: number, min: number, max: number): number {
  const t = pos / 1000
  return parseFloat(Math.pow(10, Math.log10(min) + t * (Math.log10(max) - Math.log10(min))).toPrecision(6))
}

function linPos(value: number, min: number, max: number): number {
  return ((value - min) / (max - min)) * 1000
}

function linFromPos(pos: number, min: number, max: number): number {
  return min + (pos / 1000) * (max - min)
}

export function InlineControls({
  radiusKm,
  rps,
  densityKgM3,
  maxRadiusKm,
  maxRps,
  rotationUnit,
  logRadius,
  logRotation,
  onRadiusChange,
  onRpsChange,
  onDensityChange,
  onRotationUnitChange,
}: InlineControlsProps) {
  // Pick the right position/value converters per slider based on its log toggle
  const toRadiusPos = logRadius ? logPos : linPos
  const fromRadiusPos = logRadius ? logFromPos : linFromPos
  const toRpsPos = logRotation ? logPos : linPos
  const fromRpsPos = logRotation ? logFromPos : linFromPos
  const rpsDisplay = fromRps(rps, rotationUnit, radiusKm)

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

      {/* Radius */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-baseline">
          <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Radius</label>
          <span className="text-sm font-mono text-blue-600 dark:text-blue-400">{formatNumberFull(radiusKm)} km</span>
        </div>
        <input
          type="range"
          min={0}
          max={1000}
          step={1}
          value={toRadiusPos(radiusKm, RADIUS_MIN, maxRadiusKm)}
          onChange={(e) => onRadiusChange(fromRadiusPos(parseFloat(e.target.value), RADIUS_MIN, maxRadiusKm))}
          className="w-full accent-blue-500 cursor-pointer"
        />
        <div className="flex justify-between text-xs text-gray-400">
          <span>{RADIUS_MIN} km</span>
          <span className="text-purple-500">⚫ {formatNumberFull(maxRadiusKm)} km</span>
        </div>
      </div>

      {/* Rotation */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-baseline">
          <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Rotation</label>
          <div className="flex items-center gap-2">
            <span className="text-sm font-mono text-blue-600 dark:text-blue-400">
              {formatNumberFull(rpsDisplay)} {rotationUnit}
            </span>
            <select
              value={rotationUnit}
              onChange={(e) => onRotationUnitChange(e.target.value as RotationUnit)}
              className="text-xs rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-1 py-0.5 focus:outline-none"
            >
              {ROTATION_UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={1000}
          step={1}
          value={rps <= 0 ? 0 : maxRps > 0 ? toRpsPos(rps, RPS_SLIDER_MIN, maxRps) : 0}
          onChange={(e) => {
            const pos = parseFloat(e.target.value)
            onRpsChange(pos === 0 ? 0 : fromRpsPos(pos, RPS_SLIDER_MIN, maxRps))
          }}
          className="w-full accent-blue-500 cursor-pointer"
        />
        <div className="flex justify-between text-xs text-gray-400">
          <span>0</span>
          <span className="text-orange-500">💥 {formatNumberFull(maxRps)} rps</span>
        </div>
      </div>

      {/* Density */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-baseline">
          <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Density</label>
          <span className="text-sm font-mono text-blue-600 dark:text-blue-400">{formatSI(densityKgM3, 4)} kg/m³</span>
        </div>
        <input
          type="range"
          min={0}
          max={1000}
          step={1}
          value={logPos(densityKgM3, DENSITY_MIN, DENSITY_MAX)}
          onChange={(e) => onDensityChange(logFromPos(parseFloat(e.target.value), DENSITY_MIN, DENSITY_MAX))}
          className="w-full accent-purple-500 cursor-pointer"
        />
        <div className="flex justify-between text-xs text-gray-400">
          <span className="text-orange-500">💥 {formatNumberFull(maxRps)} rps</span>
          <span className="text-purple-500">⚫ {formatNumberFull(maxRadiusKm)} km</span>
        </div>
      </div>

    </div>
  )
}
