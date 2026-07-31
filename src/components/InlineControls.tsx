import { formatSI } from '../utils/format'
import { fromRps, type RotationUnit } from '../config/constants'

interface InlineControlsProps {
  radiusKm: number
  rps: number
  maxRadiusKm: number
  maxRps: number
  rotationUnit: RotationUnit
  onRadiusChange: (r: number) => void
  onRpsChange: (f: number) => void
  onRotationUnitChange: (u: RotationUnit) => void
}

const RADIUS_MIN = 1
const ROTATION_UNITS: RotationUnit[] = ['rps', 'rpm', 'period (s)']

function logPos(value: number, min: number, max: number): number {
  return ((Math.log10(value) - Math.log10(min)) / (Math.log10(max) - Math.log10(min))) * 1000
}

function logFromPos(pos: number, min: number, max: number): number {
  const t = pos / 1000
  return parseFloat(Math.pow(10, Math.log10(min) + t * (Math.log10(max) - Math.log10(min))).toPrecision(6))
}

export function InlineControls({
  radiusKm,
  rps,
  maxRadiusKm,
  maxRps,
  rotationUnit,
  onRadiusChange,
  onRpsChange,
  onRotationUnitChange,
}: InlineControlsProps) {
  const rpsDisplay = fromRps(rps, rotationUnit)

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

      {/* Radius */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-baseline">
          <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Radius</label>
          <span className="text-sm font-mono text-blue-600 dark:text-blue-400">{formatSI(radiusKm, 5)} km</span>
        </div>
        <input
          type="range"
          min={0}
          max={1000}
          step={1}
          value={logPos(radiusKm, RADIUS_MIN, maxRadiusKm)}
          onChange={(e) => onRadiusChange(logFromPos(parseFloat(e.target.value), RADIUS_MIN, maxRadiusKm))}
          className="w-full accent-blue-500 cursor-pointer"
        />
        <div className="flex justify-between text-xs text-gray-400">
          <span>{RADIUS_MIN} km</span>
          <span className="text-purple-500">⚫ {formatSI(maxRadiusKm, 3)} km</span>
        </div>
      </div>

      {/* Rotation */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-baseline">
          <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Rotation</label>
          <div className="flex items-center gap-2">
            <span className="text-sm font-mono text-blue-600 dark:text-blue-400">
              {formatSI(rpsDisplay, 4)} {rotationUnit}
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
          value={maxRps > 0 ? (rps / maxRps) * 1000 : 0}
          onChange={(e) => onRpsChange((parseFloat(e.target.value) / 1000) * maxRps)}
          className="w-full accent-blue-500 cursor-pointer"
        />
        <div className="flex justify-between text-xs text-gray-400">
          <span>0</span>
          <span className="text-orange-500">💥 {formatSI(maxRps, 3)} rps</span>
        </div>
      </div>

    </div>
  )
}
