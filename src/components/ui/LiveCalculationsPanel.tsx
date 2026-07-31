import { type PhysicsState } from '../../physics/calculations'
import { formatSI, formatPercent, formatPeriod } from '../../utils/format'
import { Card } from './Card'
import { C_KM_S } from '../../physics/calculations'

interface LiveCalculationsPanelProps {
  physics: PhysicsState
  educationalMode: boolean
}

function Row({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="flex justify-between items-start py-1.5 border-b border-gray-100 dark:border-gray-800 last:border-0">
      <span className="text-xs text-gray-500 dark:text-gray-400 shrink-0 mr-2">{label}</span>
      <div className="text-right">
        <span className="text-xs font-mono font-medium text-gray-900 dark:text-gray-100">{value}</span>
        {note && <p className="text-xs text-gray-400 mt-0.5">{note}</p>}
      </div>
    </div>
  )
}

export function LiveCalculationsPanel({ physics, educationalMode }: LiveCalculationsPanelProps) {
  const {
    radiusKm,
    rps,
    circumferenceKm,
    omegaRad,
    velocityKmS,
    betaFraction,
    periodS,
    lorentz,
    isSubluminal,
  } = physics

  return (
    <Card title="Live Calculations">
      <Row
        label="Radius R"
        value={`${formatSI(radiusKm, 6)} km`}
        note={educationalMode ? 'Distance from center to equator' : undefined}
      />
      <Row
        label="Circumference 2πR"
        value={`${formatSI(circumferenceKm, 6)} km`}
        note={educationalMode ? 'C = 2πR' : undefined}
      />
      <Row
        label="Rotation speed f"
        value={`${formatSI(rps, 4)} rps`}
        note={educationalMode ? 'Revolutions per second' : undefined}
      />
      {educationalMode && (
        <Row
          label="Angular velocity ω"
          value={`${formatSI(omegaRad, 4)} rad/s`}
          note="ω = 2πf"
        />
      )}
      <Row
        label="Surface velocity v"
        value={`${formatSI(velocityKmS, 6)} km/s`}
        note={educationalMode ? 'v = 2πRf' : undefined}
      />
      <Row
        label="Fraction of c"
        value={formatPercent(betaFraction, 6)}
        note={educationalMode ? `P = v/c, c = ${C_KM_S} km/s` : undefined}
      />
      <Row
        label="Rotation period T"
        value={formatPeriod(periodS)}
        note={educationalMode ? 'T = 1/f' : undefined}
      />
      {educationalMode && isSubluminal && (
        <Row
          label="Lorentz factor γ"
          value={isFinite(lorentz) ? lorentz.toPrecision(6) : '∞'}
          note="γ = 1 / √(1 − v²/c²)"
        />
      )}
    </Card>
  )
}
