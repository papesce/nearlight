import { CELESTIAL_OBJECTS, objectBreakupRps } from '../config/constants'
import { schwarzschildRadiusForMassKm } from '../physics/calculations'

/** Emojis for each object */
const ICONS: Record<string, string> = {
  'Neutron Star': '✦',
  'White Dwarf': '◎',
  Mercury: '☿',
  Moon: '☽',
  Mars: '♂',
  Earth: '♁',
  Neptune: '♆',
  Jupiter: '♃',
  Sun: '☀',
}

interface ObjectPickerProps {
  selectedName: string | null
  onSelect: (name: string, radiusKm: number, rps: number, densityKgM3: number) => void
}

export function ObjectPicker({ selectedName, onSelect }: ObjectPickerProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {CELESTIAL_OBJECTS.map((obj) => {
        const rps = obj.periodS > 0 ? 1 / obj.periodS : 0
        const fBU = objectBreakupRps(obj)
        const massKg = (4 / 3) * Math.PI * Math.pow(obj.radiusKm * 1000, 3) * obj.densityKgM3
        const rBH = schwarzschildRadiusForMassKm(massKg)
        const nearBreakup = rps > fBU * 0.5
        const isBH = obj.radiusKm <= rBH
        const active = selectedName === obj.name

        return (
          <button
            key={obj.name}
            onClick={() => onSelect(obj.name, obj.radiusKm, rps, obj.densityKgM3)}
            title={obj.description}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-medium transition-all
              ${active
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-blue-400 dark:hover:border-blue-500'
              }`}
          >
            <span className="text-base leading-none">{ICONS[obj.name] ?? '●'}</span>
            <span>{obj.name}</span>
            {nearBreakup && !active && <span className="text-orange-400 text-xs">💥</span>}
            {isBH && !active && <span className="text-purple-400 text-xs">⚫</span>}
          </button>
        )
      })}
    </div>
  )
}
