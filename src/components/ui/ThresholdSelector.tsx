import { useState } from 'react'
import { DEFAULT_THRESHOLDS, thresholdColor } from '../../config/constants'
import { isValidThreshold } from '../../utils/format'

interface ThresholdSelectorProps {
  selected: number[]
  onChange: (selected: number[]) => void
}

export function ThresholdSelector({ selected, onChange }: ThresholdSelectorProps) {
  const [customInput, setCustomInput] = useState('')
  const [customList, setCustomList] = useState<number[]>([])

  const allThresholds = [...DEFAULT_THRESHOLDS, ...customList].sort((a, b) => a - b)

  function toggle(t: number) {
    if (selected.includes(t)) {
      onChange(selected.filter((x) => x !== t))
    } else {
      onChange([...selected, t].sort((a, b) => a - b))
    }
  }

  function addCustom() {
    const val = parseFloat(customInput)
    setCustomInput('')
    if (!isFinite(val) || isNaN(val)) return
    const fraction = val > 1 ? val / 100 : val
    if (!isValidThreshold(fraction)) return
    if (!customList.includes(fraction) && !DEFAULT_THRESHOLDS.includes(fraction)) {
      setCustomList([...customList, fraction])
      onChange([...selected, fraction].sort((a, b) => a - b))
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {allThresholds.map((t) => {
          const pct = t * 100
          const label = pct < 1 ? `${pct.toFixed(1)}%` : pct % 1 === 0 ? `${pct}%` : `${pct}%`
          const color = thresholdColor(t)
          const active = selected.includes(t)
          return (
            <button
              key={t}
              onClick={() => toggle(t)}
              className={`px-2 py-0.5 rounded text-xs font-medium border transition-all ${
                active
                  ? 'text-white border-transparent'
                  : 'bg-transparent text-gray-500 dark:text-gray-400 border-gray-300 dark:border-gray-600'
              }`}
              style={active ? { backgroundColor: color, borderColor: color } : {}}
            >
              {label}
            </button>
          )
        })}
      </div>

      <div className="flex gap-2">
        <input
          type="number"
          value={customInput}
          onChange={(e) => setCustomInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addCustom()}
          placeholder="Custom % e.g. 42"
          className="flex-1 text-xs px-2 py-1 rounded border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        <button
          onClick={addCustom}
          className="text-xs px-2 py-1 rounded bg-blue-500 text-white hover:bg-blue-600 transition-colors"
        >
          Add
        </button>
      </div>
    </div>
  )
}

