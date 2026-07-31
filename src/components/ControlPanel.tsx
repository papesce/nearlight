import { useState } from 'react'
import { Card } from './ui/Card'
import { LogSlider } from './ui/LogSlider'
import { LinearSlider } from './ui/LinearSlider'
import { ThresholdSelector } from './ui/ThresholdSelector'
import { UnitSelector } from './ui/UnitSelector'
import { DensityButtonSlider } from './ui/DensityButtonSlider'
import {
  PRESETS,
  RADIUS_UNITS,
  type RadiusUnit,
  type RotationUnit,
  toRps,
  fromRps,
  CELESTIAL_OBJECTS,
} from '../config/constants'
import { computePhysics } from '../physics/calculations'
import { LiveCalculationsPanel } from './ui/LiveCalculationsPanel'
import { formatSI } from '../utils/format'

const RADIUS_MIN_KM = 1

interface ControlPanelProps {
  radiusKm: number
  rps: number
  thresholds: number[]
  educationalMode: boolean
  densityKgM3: number
  /** Maximum allowed radius (km) — set by the BH limit */
  maxRadiusKm: number
  /** Maximum allowed rotation (rps) — set by the breakup limit */
  maxRps: number
  onRadiusChange: (r: number) => void
  onRpsChange: (f: number) => void
  onThresholdsChange: (t: number[]) => void
  onEducationalModeChange: (v: boolean) => void
  onDensityChange: (d: number) => void
  onReset: () => void
}

export function ControlPanel({
  radiusKm,
  rps,
  thresholds,
  educationalMode,
  densityKgM3,
  maxRadiusKm,
  maxRps,
  onRadiusChange,
  onRpsChange,
  onThresholdsChange,
  onEducationalModeChange,
  onDensityChange,
  onReset,
}: ControlPanelProps) {
  const [radiusUnit, setRadiusUnit] = useState<RadiusUnit>('km')
  const [rotationUnit, setRotationUnit] = useState<RotationUnit>('rps')
  const [radiusInput, setRadiusInput] = useState('')
  const [rpsInput, setRpsInput] = useState('')
  const [densityInput, setDensityInput] = useState('')

  const physics = computePhysics(radiusKm, rps)

  // Display values in user-selected units
  const displayRadius = radiusKm / RADIUS_UNITS[radiusUnit]
  const displayRps = fromRps(rps, rotationUnit, radiusKm)

  function commitRadiusInput() {
    const v = parseFloat(radiusInput)
    if (isFinite(v) && v > 0) {
      onRadiusChange(v * RADIUS_UNITS[radiusUnit])
    }
    setRadiusInput('')
  }

  function commitRpsInput() {
    const v = parseFloat(rpsInput)
    if (isFinite(v) && v >= 0) {
      onRpsChange(toRps(v, rotationUnit, radiusKm))
    }
    setRpsInput('')
  }

  function commitDensityInput() {
    const v = parseFloat(densityInput)
    if (isFinite(v) && v > 0) onDensityChange(v)
    setDensityInput('')
  }

  return (
    <div className="space-y-4">
      {/* Presets */}
      <Card title="Preset Scenarios">
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => {
            // Find matching celestial object to auto-fill density
            const obj = CELESTIAL_OBJECTS.find((o) => o.name === p.label)
            return (
              <button
                key={p.label}
                onClick={() => {
                  onRadiusChange(p.radiusKm)
                  onRpsChange(p.rps)
                  if (obj) onDensityChange(obj.densityKgM3)
                }}
                className="text-xs px-2.5 py-1 rounded-full border border-gray-300 dark:border-gray-600 hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"
              >
                {p.label}
              </button>
            )
          })}
        </div>
      </Card>

      {/* Units */}
      <Card title="Units">
        <UnitSelector
          radiusUnit={radiusUnit}
          rotationUnit={rotationUnit}
          onRadiusUnitChange={setRadiusUnit}
          onRotationUnitChange={setRotationUnit}
        />
      </Card>

      {/* Radius */}
      <Card title="Radius">
        <LogSlider
          value={radiusKm}
          min={RADIUS_MIN_KM}
          max={maxRadiusKm}
          onChange={onRadiusChange}
          label={`R (${radiusUnit})`}
          unit={radiusUnit}
        />
        <div className="flex gap-2 mt-2">
          <input
            type="number"
            value={radiusInput}
            onChange={(e) => setRadiusInput(e.target.value)}
            onBlur={commitRadiusInput}
            onKeyDown={(e) => e.key === 'Enter' && commitRadiusInput()}
            placeholder={`${formatSI(displayRadius, 5)} ${radiusUnit}`}
            className="flex-1 text-xs px-2 py-1 rounded border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        <p className="text-xs text-purple-500 dark:text-purple-400 mt-1">
          ⚫ Max R = {formatSI(maxRadiusKm / (RADIUS_UNITS[radiusUnit]), 4)} {radiusUnit} (BH limit)
        </p>
      </Card>

      {/* Rotation Speed */}
      <Card title="Rotation Speed">
        <LinearSlider
          value={rps}
          min={0}
          max={maxRps}
          step={maxRps / 1000}
          onChange={onRpsChange}
          label={`f (${rotationUnit})`}
          unit={rotationUnit}
          formatValue={(v) => formatSI(fromRps(v, rotationUnit, radiusKm), 4)}
        />
        <div className="flex gap-2 mt-2">
          <input
            type="number"
            value={rpsInput}
            onChange={(e) => setRpsInput(e.target.value)}
            onBlur={commitRpsInput}
            onKeyDown={(e) => e.key === 'Enter' && commitRpsInput()}
            placeholder={`${formatSI(displayRps, 5)} ${rotationUnit}`}
            className="flex-1 text-xs px-2 py-1 rounded border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        <p className="text-xs text-orange-500 dark:text-orange-400 mt-1">
          💥 Max f = {formatSI(fromRps(maxRps, rotationUnit, radiusKm), 4)} {rotationUnit} (breakup limit)
        </p>
      </Card>

      {/* Density (for breakup calculation) */}
      <Card title="Body Density (kg/m³)">
        <DensityButtonSlider value={densityKgM3} onChange={onDensityChange} />
        <div className="flex gap-2 mt-2">
          <input
            type="number"
            value={densityInput}
            onChange={(e) => setDensityInput(e.target.value)}
            onBlur={commitDensityInput}
            onKeyDown={(e) => e.key === 'Enter' && commitDensityInput()}
            placeholder={`${formatSI(densityKgM3, 4)} kg/m³`}
            className="flex-1 text-xs px-2 py-1 rounded border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
          Sets the gravitational disintegration limit shown on the chart.
        </p>
      </Card>

      {/* Thresholds */}
      <Card title="Light-Speed Thresholds">
        <ThresholdSelector selected={thresholds} onChange={onThresholdsChange} />
      </Card>

      {/* Live Calculations */}
      <LiveCalculationsPanel physics={physics} educationalMode={educationalMode} />

      {/* Mode toggle & reset */}
      <div className="flex gap-2">
        <button
          onClick={() => onEducationalModeChange(!educationalMode)}
          className={`flex-1 text-xs py-1.5 rounded border transition-colors ${
            educationalMode
              ? 'bg-blue-500 text-white border-blue-500'
              : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
        >
          {educationalMode ? 'Advanced Mode ✓' : 'Advanced Mode'}
        </button>
        <button
          onClick={onReset}
          className="text-xs px-3 py-1.5 rounded border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          Reset
        </button>
      </div>
    </div>
  )
}
