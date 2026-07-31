interface LogSliderProps {
  value: number
  min: number
  max: number
  onChange: (value: number) => void
  label: string
  unit: string
}

export function LogSlider({ value, min, max, onChange, label, unit }: LogSliderProps) {
  const logMin = Math.log10(min)
  const logMax = Math.log10(max)

  const sliderVal = ((Math.log10(value) - logMin) / (logMax - logMin)) * 1000

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const t = parseFloat(e.target.value) / 1000
    const logVal = logMin + t * (logMax - logMin)
    onChange(parseFloat(Math.pow(10, logVal).toPrecision(6)))
  }

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
        <span>{label}</span>
        <span className="font-mono">{value.toPrecision(5)} {unit}</span>
      </div>
      <input
        type="range"
        min={0}
        max={1000}
        step={1}
        value={sliderVal}
        onChange={handleChange}
        className="w-full h-1.5 rounded-full bg-gray-200 dark:bg-gray-700 accent-blue-500"
      />
      <div className="flex justify-between text-xs text-gray-400">
        <span>{min} {unit}</span>
        <span>{max.toLocaleString()} {unit}</span>
      </div>
    </div>
  )
}
