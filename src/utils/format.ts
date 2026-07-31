import { THRESHOLD_MIN, THRESHOLD_MAX, DEFAULT_DENSITY_KG_M3, CELESTIAL_OBJECTS } from '../config/constants'

/** Format a number with SI-style significant figures for display. */
export function formatSI(value: number, decimals = 4): string {
  if (!isFinite(value)) return '∞'
  if (value === 0) return '0'
  if (Math.abs(value) >= 1e6 || Math.abs(value) < 0.001) {
    return value.toExponential(decimals)
  }
  return value.toPrecision(decimals)
}

/** Full integer with thousands separators in the readable range; e-notation outside. */
export function formatNumberFull(value: number): string {
  if (!isFinite(value)) return '∞'
  if (value === 0) return '0'
  const abs = Math.abs(value)
  if (abs >= 1e9 || abs < 1e-4) return formatSI(value, 4)
  if (Number.isInteger(value)) return Math.round(value).toLocaleString('en-US')
  const decimals = Math.max(0, Math.min(15, 4 - Math.floor(Math.log10(abs)) - 1))
  if (decimals <= 0) return Math.round(value).toLocaleString('en-US')
  return value.toFixed(decimals).replace(/\.?0+$/, '')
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
export function configToParams(radiusKm: number, rps: number, thresholds: number[], densityKgM3: number, objectName?: string | null): URLSearchParams {
  const p = new URLSearchParams()
  p.set('r', radiusKm.toString())
  p.set('f', rps.toString())
  p.set('t', thresholds.filter(isValidThreshold).join(','))
  p.set('d', densityKgM3.toString())
  if (objectName && CELESTIAL_OBJECTS.some((obj) => obj.name === objectName)) {
    p.set('o', objectName)
  }
  return p
}

/** True when a light-speed threshold is within the physically meaningful range. */
export function isValidThreshold(t: number): boolean {
  return isFinite(t) && t >= THRESHOLD_MIN && t <= THRESHOLD_MAX
}

/** Parse config from URL search params, returning defaults if missing. */
export function paramsToConfig(
  params: URLSearchParams,
  defaultRadius: number,
  defaultRps: number,
  defaultThresholds: number[],
): { radiusKm: number; rps: number; thresholds: number[]; densityKgM3: number; objectName: string | null } {
  const r = parseFloat(params.get('r') ?? '')
  const f = parseFloat(params.get('f') ?? '')
  const t = params.get('t')
  const d = parseFloat(params.get('d') ?? '')
  const o = params.get('o')
  return {
    radiusKm: isFinite(r) && r > 0 ? r : defaultRadius,
    rps: isFinite(f) && f >= 0 ? f : defaultRps,
    thresholds: t ? t.split(',').map(Number).filter(isValidThreshold) : defaultThresholds,
    densityKgM3: isFinite(d) && d > 0 ? d : DEFAULT_DENSITY_KG_M3,
    objectName: o && CELESTIAL_OBJECTS.some((obj) => obj.name === o) ? o : null,
  }
}
