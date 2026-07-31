interface LinearSliderProps {
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
  label: string
  unit: string
  formatValue?: (v: number) => string
}

export function LinearSlider({
  value,
  min,
  max,
  step,
  onChange,
  label,
  unit,
  formatValue,
}: LinearSliderProps) {
  const display = formatValue ? formatValue(value) : `${value.toPrecision(5)}`
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
        <span>{label}</span>
        <span className="font-mono">{display} {unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 rounded-full bg-gray-200 dark:bg-gray-700 accent-blue-500"
      />
      <div className="flex justify-between text-xs text-gray-400">
        <span>{min} {unit}</span>
        <span>{max} {unit}</span>
      </div>
    </div>
  )
}
