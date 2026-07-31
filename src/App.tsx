import { useState, useEffect, useCallback } from 'react'
import { ControlPanel } from './components/ControlPanel'
import { VisualizationsPanel } from './components/VisualizationsPanel'
import { computePhysics, breakupRps, schwarzschildRadiusKm } from './physics/calculations'
import { DEFAULT_THRESHOLDS } from './config/constants'
import { configToParams, paramsToConfig } from './utils/format'

const DEFAULT_RADIUS_KM = 6_371       // Earth
const DEFAULT_RPS = 1 / 86_400        // Earth sidereal rotation
const DEFAULT_DENSITY_KG_M3 = 5_514  // Earth mean density
const ABSOLUTE_RADIUS_MIN = 1
const ABSOLUTE_RADIUS_MAX = 1_000_000

function loadInitialState() {
  const params = new URLSearchParams(window.location.search)
  return paramsToConfig(params, DEFAULT_RADIUS_KM, DEFAULT_RPS, DEFAULT_THRESHOLDS)
}

export default function App() {
  const [darkMode, setDarkMode] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
  const [radiusKm, setRadiusKm] = useState(() => loadInitialState().radiusKm)
  const [rps, setRps] = useState(() => loadInitialState().rps)
  const [thresholds, setThresholds] = useState<number[]>(() => loadInitialState().thresholds)
  const [densityKgM3, setDensityKgM3] = useState(DEFAULT_DENSITY_KG_M3)
  const [educationalMode, setEducationalMode] = useState(false)
  const [shareMsg, setShareMsg] = useState('')

  // Physical limits derived from density
  const fBreakup = breakupRps(densityKgM3)
  const rBH = schwarzschildRadiusKm(densityKgM3)

  // Max valid radius: body must be larger than its Schwarzschild radius
  // (cap at absolute chart max)
  const maxRadiusKm = Math.min(ABSOLUTE_RADIUS_MAX, Math.max(ABSOLUTE_RADIUS_MIN, rBH))

  // Max valid rps: body must not exceed gravitational breakup
  const maxRps = fBreakup

  // Keep <html> class in sync for Tailwind dark mode
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  // Sync config to URL params
  useEffect(() => {
    const params = configToParams(radiusKm, rps, thresholds)
    const newUrl = `${window.location.pathname}?${params.toString()}`
    window.history.replaceState(null, '', newUrl)
  }, [radiusKm, rps, thresholds])

  // Clamp radius and rps whenever density changes
  useEffect(() => {
    if (radiusKm > maxRadiusKm) setRadiusKm(maxRadiusKm)
    if (rps > maxRps) setRps(maxRps)
  }, [densityKgM3]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleReset = useCallback(() => {
    setRadiusKm(DEFAULT_RADIUS_KM)
    setRps(DEFAULT_RPS)
    setThresholds(DEFAULT_THRESHOLDS)
    setDensityKgM3(DEFAULT_DENSITY_KG_M3)
  }, [])

  function handleShare() {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setShareMsg('Link copied!')
      setTimeout(() => setShareMsg(''), 2000)
    })
  }

  const physics = computePhysics(radiusKm, rps)

  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors`}>
      {/* Top bar */}
      <header className="sticky top-0 z-20 bg-white/80 dark:bg-gray-900/80 backdrop-blur border-b border-gray-200 dark:border-gray-800 px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold tracking-tight">Relativistic Rotation Visualizer</h1>
          <p className="text-xs text-gray-400">How fast can a sphere spin before its surface hits the speed of light?</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            className="text-xs px-3 py-1.5 rounded border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            {shareMsg || 'Share'}
          </button>
          <button
            onClick={() => setDarkMode((d) => !d)}
            className="text-xs px-3 py-1.5 rounded border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Toggle dark mode"
          >
            {darkMode ? '☀ Light' : '☾ Dark'}
          </button>
        </div>
      </header>

      {/* Body */}
      <main className="flex flex-col lg:flex-row gap-4 p-4 max-w-[1600px] mx-auto">
        {/* Left: Controls */}
        <aside className="w-full lg:w-80 xl:w-96 shrink-0">
          <ControlPanel
            radiusKm={radiusKm}
            rps={rps}
            thresholds={thresholds}
            educationalMode={educationalMode}
            densityKgM3={densityKgM3}
            maxRadiusKm={maxRadiusKm}
            maxRps={maxRps}
            onRadiusChange={(r) => setRadiusKm(Math.min(r, maxRadiusKm))}
            onRpsChange={(f) => setRps(Math.min(f, maxRps))}
            onThresholdsChange={setThresholds}
            onEducationalModeChange={setEducationalMode}
            onDensityChange={setDensityKgM3}
            onReset={handleReset}
          />
        </aside>

        {/* Right: Visualizations */}
        <section className="flex-1 min-w-0">
          <VisualizationsPanel
            radiusKm={radiusKm}
            rps={rps}
            physics={physics}
            thresholds={thresholds}
            densityKgM3={densityKgM3}
          />
        </section>
      </main>

      <footer className="text-center text-xs text-gray-400 dark:text-gray-600 py-6 border-t border-gray-100 dark:border-gray-800 mt-4">
        All calculations use double-precision IEEE 754. Values beyond c are shown as physically impossible, not mathematical errors.
        &nbsp;&nbsp;|&nbsp;&nbsp;
        <a
          href="https://en.wikipedia.org/wiki/Lorentz_factor"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-gray-600"
        >
          Lorentz factor reference
        </a>
      </footer>
    </div>
  )
}
