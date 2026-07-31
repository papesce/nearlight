import { breakupRps } from '../physics/calculations'

/** Preset celestial objects with typical radii (km) and rotation periods (s). */
export interface CelestialObject {
  name: string
  radiusKm: number
  /** Typical equatorial rotation period in seconds */
  periodS: number
  /** Mean bulk density (kg/m³) — used for gravitational breakup calculation */
  densityKgM3: number
  description: string
}

export const CELESTIAL_OBJECTS: CelestialObject[] = [
  {
    name: 'Neutron Star',
    radiusKm: 12,
    periodS: 0.0014,
    densityKgM3: 5e17,   // ~5×10¹⁷ kg/m³
    description: 'Neutron stars can spin hundreds of times per second',
  },
  {
    name: 'White Dwarf',
    radiusKm: 7000,
    periodS: 70,
    densityKgM3: 1e9,    // ~10⁹ kg/m³
    description: 'Compact stellar remnant, ~Earth-sized',
  },
  {
    name: 'Mercury',
    radiusKm: 2_439.7,
    periodS: 5_067_014,
    densityKgM3: 5_427,
    description: 'Smallest planet in the Solar System',
  },
  {
    name: 'Moon',
    radiusKm: 1_737.4,
    periodS: 2_360_591,
    densityKgM3: 3_344,
    description: 'Earth\'s natural satellite',
  },
  {
    name: 'Mars',
    radiusKm: 3_389.5,
    periodS: 88_643,
    densityKgM3: 3_933,
    description: 'The Red Planet',
  },
  {
    name: 'Earth',
    radiusKm: 6_371,
    periodS: 86_400,
    densityKgM3: 5_514,
    description: 'Our home planet',
  },
  {
    name: 'Neptune',
    radiusKm: 24_622,
    periodS: 57_600,
    densityKgM3: 1_638,
    description: 'Outermost planet of the Solar System',
  },
  {
    name: 'Jupiter',
    radiusKm: 69_911,
    periodS: 35_730,
    densityKgM3: 1_326,
    description: 'Largest planet in the Solar System',
  },
  {
    name: 'Sun',
    radiusKm: 695_700,
    periodS: 2_192_832,
    densityKgM3: 1_408,
    description: 'Our host star',
  },
]

/**
 * Breakup rotation frequency for each celestial object (rps).
 * This is the frequency at which centrifugal force at the equator
 * equals surface gravity — the body would disintegrate beyond this.
 */
export function objectBreakupRps(obj: CelestialObject): number {
  return breakupRps(obj.densityKgM3)
}

/** Preset scenario buttons */
export interface Preset {
  label: string
  radiusKm: number
  rps: number
}

export const PRESETS: Preset[] = [
  { label: 'Earth', radiusKm: 6_371, rps: 1 / 86_400 },
  { label: 'Moon', radiusKm: 1_737.4, rps: 1 / 2_360_591 },
  { label: 'Jupiter', radiusKm: 69_911, rps: 1 / 35_730 },
  { label: 'Sun', radiusKm: 695_700, rps: 1 / 2_192_832 },
  { label: 'Neutron Star', radiusKm: 12, rps: 716 },
  { label: 'White Dwarf', radiusKm: 7_000, rps: 1 / 70 },
  { label: 'Custom', radiusKm: 6_371, rps: 0.5 },
]

/** Default body density (kg/m³) — Earth's mean bulk density */
export const DEFAULT_DENSITY_KG_M3 = 5_514

/** Default light-speed threshold percentages (1%–67% physically meaningful range) */
export const DEFAULT_THRESHOLDS = [0.01, 0.05, 0.1, 0.25, 0.5, 0.67]

/** Valid light-speed threshold range (fraction of c) */
export const THRESHOLD_MIN = 0.01
export const THRESHOLD_MAX = 0.67

/** Color palette for threshold curves */
export const THRESHOLD_COLORS: Record<string, string> = {
  '0.01': '#86efac',
  '0.05': '#4ade80',
  '0.1':  '#22c55e',
  '0.25': '#84cc16',
  '0.5':  '#eab308',
  '0.67': '#f97316',
}

export function thresholdColor(fraction: number): string {
  const key = String(fraction)
  return THRESHOLD_COLORS[key] ?? '#6366f1'
}

/** Radius conversion factors to km */
export const RADIUS_UNITS = {
  km: 1,
  m: 0.001,
  'Earth radii': 6_371,
  'Solar radii': 695_700,
} as const

export type RadiusUnit = keyof typeof RADIUS_UNITS

/** Rotation unit options */
export const ROTATION_UNITS = ['rps', 'rpm', 'period (s)', 'km/s', 'km/h'] as const
export type RotationUnit = (typeof ROTATION_UNITS)[number]

/** Speed of light in km/s — duplicated here to avoid a circular import */
const C_KM_S = 299_792.458

/**
 * Convert display rotation value to rps.
 * For surface-velocity units (km/s, km/h) radiusKm is required.
 */
export function toRps(value: number, unit: RotationUnit, radiusKm = 1): number {
  switch (unit) {
    case 'rps': return value
    case 'rpm': return value / 60
    case 'period (s)': return value > 0 ? 1 / value : 0
    case 'km/s': return radiusKm > 0 ? value / (2 * Math.PI * radiusKm) : 0
    case 'km/h': return radiusKm > 0 ? (value / 3600) / (2 * Math.PI * radiusKm) : 0
  }
}

/**
 * Convert rps to display value.
 * For surface-velocity units (km/s, km/h) radiusKm is required.
 */
export function fromRps(rps: number, unit: RotationUnit, radiusKm = 1): number {
  switch (unit) {
    case 'rps': return rps
    case 'rpm': return rps * 60
    case 'period (s)': return rps > 0 ? 1 / rps : Infinity
    case 'km/s': return 2 * Math.PI * radiusKm * rps
    case 'km/h': return 2 * Math.PI * radiusKm * rps * 3600
  }
}

/** True when the unit expresses surface velocity rather than rotation frequency */
export function isVelocityUnit(unit: RotationUnit): boolean {
  return unit === 'km/s' || unit === 'km/h'
}

/** C in display units — useful for showing the speed-of-light limit */
export function cInUnit(unit: RotationUnit): number {
  if (unit === 'km/s') return C_KM_S
  if (unit === 'km/h') return C_KM_S * 3600
  return Infinity
}
