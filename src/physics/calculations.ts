/**
 * Physics calculations for relativistic rotation.
 * All distances in km, time in seconds, velocity in km/s.
 */

/** Speed of light in km/s (exact definition) */
export const C_KM_S = 299_792.458

/** Gravitational constant (m³ kg⁻¹ s⁻²) */
export const G_SI = 6.674e-11

/**
 * Critical (breakup) rotation frequency for a self-gravitating uniform sphere.
 *
 * Derived from equating centrifugal acceleration at the equator to surface gravity:
 *   ω² R = G M / R²  →  ω = √(G M / R³) = √(4/3 · π · G · ρ)
 *   f_breakup = ω / (2π) = (1 / 2π) √(4πGρ / 3)
 *
 * @param densityKgM3  Mean bulk density of the body (kg/m³)
 * @returns Breakup frequency in rps
 */
export function breakupRps(densityKgM3: number): number {
  return (1 / (2 * Math.PI)) * Math.sqrt((4 / 3) * Math.PI * G_SI * densityKgM3)
}

/** Two-pi constant */
const TWO_PI = 2 * Math.PI

/**
 * Angular velocity from rotation frequency.
 *   ω = 2πf  (rad/s)
 */
export function angularVelocity(rps: number): number {
  return TWO_PI * rps
}

/**
 * Surface tangential velocity.
 *   v = ωR = 2πRf  (km/s)
 */
export function tangentialVelocity(radiusKm: number, rps: number): number {
  return TWO_PI * radiusKm * rps
}

/**
 * Fraction of the speed of light (0 – ∞).
 *   P = v / c
 */
export function fractionOfC(radiusKm: number, rps: number): number {
  return tangentialVelocity(radiusKm, rps) / C_KM_S
}

/**
 * Rotation frequency required to reach a given fraction of c.
 *   f = (Pc) / (2πR)
 */
export function rpsForFraction(radiusKm: number, fraction: number): number {
  return (fraction * C_KM_S) / (TWO_PI * radiusKm)
}

/**
 * Rotation period (s).
 *   T = 1 / f   (returns Infinity when f = 0)
 */
export function rotationPeriod(rps: number): number {
  return rps === 0 ? Infinity : 1 / rps
}

/**
 * Lorentz factor γ = 1 / √(1 − β²).
 * Returns Infinity when β ≥ 1.
 */
export function lorentzFactor(beta: number): number {
  if (beta >= 1) return Infinity
  return 1 / Math.sqrt(1 - beta * beta)
}

/**
 * Circumference of the equator (km).
 *   C = 2πR
 */
export function circumference(radiusKm: number): number {
  return TWO_PI * radiusKm
}

/** Full physics snapshot for a given (radius, rps) configuration. */
export interface PhysicsState {
  radiusKm: number
  rps: number
  circumferenceKm: number
  omegaRad: number
  velocityKmS: number
  betaFraction: number
  periodS: number
  lorentz: number
  isSubluminal: boolean
  /** Breakup frequency for the body if its density is known; undefined otherwise */
  breakupRpsValue?: number
  /** True when rps exceeds the gravitational breakup limit */
  isAboveBreakup?: boolean
}

export function computePhysics(radiusKm: number, rps: number): PhysicsState {
  const omegaRad = angularVelocity(rps)
  const velocityKmS = tangentialVelocity(radiusKm, rps)
  const betaFraction = velocityKmS / C_KM_S
  const periodS = rotationPeriod(rps)
  const gamma = lorentzFactor(betaFraction)
  return {
    radiusKm,
    rps,
    circumferenceKm: circumference(radiusKm),
    omegaRad,
    velocityKmS,
    betaFraction,
    periodS,
    lorentz: gamma,
    isSubluminal: betaFraction < 1,
  }
}
