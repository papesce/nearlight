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

/** Default light-speed threshold percentages */
export const DEFAULT_THRESHOLDS = [0.1, 0.25, 0.5, 0.75, 0.9, 0.99, 0.999, 1.0]

/** Color palette for threshold curves */
export const THRESHOLD_COLORS: Record<string, string> = {
  '0.1': '#22c55e',
  '0.25': '#84cc16',
  '0.5': '#eab308',
  '0.75': '#f97316',
  '0.9': '#ef4444',
  '0.99': '#dc2626',
  '0.999': '#9f1239',
  '1.0': '#7f1d1d',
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
export const ROTATION_UNITS = ['rps', 'rpm', 'period (s)'] as const
export type RotationUnit = (typeof ROTATION_UNITS)[number]

/** Convert display rotation value to rps */
export function toRps(value: number, unit: RotationUnit): number {
  switch (unit) {
    case 'rps': return value
    case 'rpm': return value / 60
    case 'period (s)': return value > 0 ? 1 / value : 0
  }
}

/** Convert rps to display value */
export function fromRps(rps: number, unit: RotationUnit): number {
  switch (unit) {
    case 'rps': return rps
    case 'rpm': return rps * 60
    case 'period (s)': return rps > 0 ? 1 / rps : Infinity
  }
}
