import { formatPercent, formatSI, formatPeriod } from '../utils/format'
import { type PhysicsState } from '../physics/calculations'

interface StatusStripProps {
  physics: PhysicsState
  fBreakup: number
  rBH: number
  isAboveBreakup: boolean
  isInsideBH: boolean
}

export function StatusStrip({ physics, fBreakup, rBH, isAboveBreakup, isInsideBH }: StatusStripProps) {
  const { betaFraction, velocityKmS, periodS, rps } = physics
  const isSupra = betaFraction >= 1

  type Regime = 'bh' | 'supra' | 'breakup' | 'warning' | 'safe'

  const regime: Regime = isInsideBH
    ? 'bh'
    : isSupra
    ? 'supra'
    : isAboveBreakup
    ? 'breakup'
    : betaFraction > 0.5
    ? 'warning'
    : 'safe'

  const styles: Record<Regime, { bg: string; border: string; text: string; label: string }> = {
    safe:    { bg: 'bg-green-50 dark:bg-green-950/30',   border: 'border-green-300 dark:border-green-700',   text: 'text-green-700 dark:text-green-300',   label: 'Stable rotation' },
    warning: { bg: 'bg-yellow-50 dark:bg-yellow-950/30', border: 'border-yellow-300 dark:border-yellow-700', text: 'text-yellow-700 dark:text-yellow-300', label: 'Approaching relativistic speed' },
    breakup: { bg: 'bg-orange-50 dark:bg-orange-950/30', border: 'border-orange-300 dark:border-orange-700', text: 'text-orange-700 dark:text-orange-300', label: '💥 Would disintegrate' },
    supra:   { bg: 'bg-red-50 dark:bg-red-950/30',       border: 'border-red-300 dark:border-red-700',       text: 'text-red-700 dark:text-red-300',       label: '⚠ Superluminal — physically impossible' },
    bh:      { bg: 'bg-purple-50 dark:bg-purple-950/30', border: 'border-purple-300 dark:border-purple-700', text: 'text-purple-700 dark:text-purple-300', label: '⚫ Inside Schwarzschild radius — black hole' },
  }

  const s = styles[regime]

  return (
    <div className={`rounded-lg border px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-1 ${s.bg} ${s.border}`}>
      {/* Regime label */}
      <span className={`text-sm font-semibold ${s.text}`}>{s.label}</span>

      {/* Key numbers */}
      <span className="text-xs text-gray-500 dark:text-gray-400">
        Surface speed: <strong className={s.text}>{formatPercent(betaFraction, 4)}</strong>
        {' '}({formatSI(velocityKmS, 4)} km/s)
      </span>
      <span className="text-xs text-gray-500 dark:text-gray-400">
        Period: <strong>{formatPeriod(periodS)}</strong>
      </span>

      {/* Limit reminders */}
      {!isInsideBH && (
        <span className="text-xs text-orange-500 dark:text-orange-400">
          💥 breakup at {formatSI(fBreakup, 3)} rps
        </span>
      )}
      {!isInsideBH && (
        <span className="text-xs text-purple-500 dark:text-purple-400">
          ⚫ BH below R = {formatSI(rBH, 3)} km
        </span>
      )}
      {isInsideBH && (
        <span className="text-xs text-purple-500 dark:text-purple-400">
          Schwarzschild radius R_s = {formatSI(rBH, 3)} km
        </span>
      )}
      {isAboveBreakup && !isInsideBH && (
        <span className="text-xs text-orange-500 dark:text-orange-400">
          Breakup limit: {formatSI(fBreakup, 3)} rps, currently {formatSI(rps, 3)} rps
        </span>
      )}
    </div>
  )
}
