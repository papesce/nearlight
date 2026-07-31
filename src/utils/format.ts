/** Format a number with SI-style significant figures for display. */
export function formatSI(value: number, decimals = 4): string {
  if (!isFinite(value)) return '∞'
  if (value === 0) return '0'
  if (Math.abs(value) >= 1e6 || Math.abs(value) < 0.001) {
    return value.toExponential(decimals)
  }
  return value.toPrecision(decimals)
}

/** Format a percentage (0–∞) as e.g. "23.45%" */
export function formatPercent(fraction: number, decimals = 4): string {
  const pct = fraction * 100
  if (!isFinite(pct)) return '∞'
  return `${pct.toPrecision(decimals)}%`
}

/** Format a time in seconds to human-readable string. */
export function formatPeriod(seconds: number): string {
  if (!isFinite(seconds) || seconds === 0) return '∞'
  if (seconds < 0.001) return `${(seconds * 1000).toPrecision(4)} ms`
  if (seconds < 1) return `${seconds.toPrecision(4)} s`
  if (seconds < 60) return `${seconds.toPrecision(4)} s`
  if (seconds < 3600) return `${(seconds / 60).toPrecision(4)} min`
  if (seconds < 86400) return `${(seconds / 3600).toPrecision(4)} hr`
  return `${(seconds / 86400).toPrecision(4)} days`
}

/** Clamp a number between min and max. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** Convert linear slider position [0,1] to log-scale radius. */
export function sliderToLog(t: number, minVal: number, maxVal: number): number {
  const logMin = Math.log10(minVal)
  const logMax = Math.log10(maxVal)
  return Math.pow(10, logMin + t * (logMax - logMin))
}

/** Convert log-scale radius to linear slider position [0,1]. */
export function logToSlider(value: number, minVal: number, maxVal: number): number {
  const logMin = Math.log10(minVal)
  const logMax = Math.log10(maxVal)
  return (Math.log10(value) - logMin) / (logMax - logMin)
}

/** Build URL-safe search params from config. */
export function configToParams(radiusKm: number, rps: number, thresholds: number[]): URLSearchParams {
  const p = new URLSearchParams()
  p.set('r', radiusKm.toString())
  p.set('f', rps.toString())
  p.set('t', thresholds.join(','))
  return p
}

/** Parse config from URL search params, returning defaults if missing. */
export function paramsToConfig(
  params: URLSearchParams,
  defaultRadius: number,
  defaultRps: number,
  defaultThresholds: number[],
): { radiusKm: number; rps: number; thresholds: number[] } {
  const r = parseFloat(params.get('r') ?? '')
  const f = parseFloat(params.get('f') ?? '')
  const t = params.get('t')
  return {
    radiusKm: isFinite(r) && r > 0 ? r : defaultRadius,
    rps: isFinite(f) && f >= 0 ? f : defaultRps,
    thresholds: t ? t.split(',').map(Number).filter(isFinite) : defaultThresholds,
  }
}
