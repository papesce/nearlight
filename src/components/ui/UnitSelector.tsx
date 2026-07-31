import { RADIUS_UNITS, ROTATION_UNITS, type RadiusUnit, type RotationUnit } from '../../config/constants'

interface UnitSelectorProps {
  radiusUnit: RadiusUnit
  rotationUnit: RotationUnit
  onRadiusUnitChange: (u: RadiusUnit) => void
  onRotationUnitChange: (u: RotationUnit) => void
}

export function UnitSelector({
  radiusUnit,
  rotationUnit,
  onRadiusUnitChange,
  onRotationUnitChange,
}: UnitSelectorProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-1">
        <label className="text-xs text-gray-500 dark:text-gray-400">Radius unit</label>
        <select
          value={radiusUnit}
          onChange={(e) => onRadiusUnitChange(e.target.value as RadiusUnit)}
          className="w-full text-xs px-2 py-1 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          {Object.keys(RADIUS_UNITS).map((u) => (
            <option key={u} value={u}>{u}</option>
          ))}
        </select>
      </div>

      <div className="space-y-1">
        <label className="text-xs text-gray-500 dark:text-gray-400">Rotation unit</label>
        <select
          value={rotationUnit}
          onChange={(e) => onRotationUnitChange(e.target.value as RotationUnit)}
          className="w-full text-xs px-2 py-1 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          {ROTATION_UNITS.map((u) => (
            <option key={u} value={u}>{u}</option>
          ))}
        </select>
      </div>
    </div>
  )
}
