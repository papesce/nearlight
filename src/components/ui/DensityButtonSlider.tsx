import { LogSlider } from './LogSlider'
import { formatSI } from '../../utils/format'

interface DensityPreset {
  label: string
  densityKgM3: number
}

const DENSITY_PRESETS: DensityPreset[] = [
  { label: 'Air',         densityKgM3: 1.2 },
  { label: 'Water',       densityKgM3: 1_000 },
  { label: 'Rock',        densityKgM3: 2_700 },
  { label: 'Earth',       densityKgM3: 5_514 },
  { label: 'Iron',        densityKgM3: 7_874 },
  { label: 'W. Dwarf',    densityKgM3: 1e9 },
  { label: 'Neutron ★',  densityKgM3: 5e17 },
]

interface DensityButtonSliderProps {
  value: number
  onChange: (density: number) => void
}

export function DensityButtonSlider({ value, onChange }: DensityButtonSliderProps) {
  /** Find the preset whose density is within 1% of current value, if any */
  const activePreset = DENSITY_PRESETS.find(
    (p) => Math.abs(p.densityKgM3 - value) / value < 0.01
  )

  return (
    <div className="space-y-2">
      {/* Quick-select preset buttons */}
      <div className="flex flex-wrap gap-1">
        {DENSITY_PRESETS.map((preset) => {
          const isActive = activePreset?.label === preset.label
          return (
            <button
              key={preset.label}
              onClick={() => onChange(preset.densityKgM3)}
              title={`${preset.label}: ${formatSI(preset.densityKgM3, 3)} kg/m³`}
              className={`text-xs px-2 py-0.5 rounded-full border transition-colors ${
                isActive
                  ? 'bg-blue-500 text-white border-blue-500'
                  : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30'
              }`}
            >
              {preset.label}
            </button>
          )
        })}
      </div>

      {/* Fine-tune with log slider */}
      <LogSlider
        value={value}
        min={1}
        max={1e18}
        onChange={onChange}
        label="ρ"
        unit="kg/m³"
      />
    </div>
  )
}
