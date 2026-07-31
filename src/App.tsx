import { useState, useEffect, useCallback, useRef } from 'react'
import { VisualizationsPanel } from './components/VisualizationsPanel'
import { ObjectPicker } from './components/ObjectPicker'
import { StatusStrip } from './components/StatusStrip'
import { InlineControls } from './components/InlineControls'
import { computePhysics, breakupRps, schwarzschildRadiusKm } from './physics/calculations'
import { DEFAULT_THRESHOLDS, DEFAULT_DENSITY_KG_M3 } from './config/constants'
import { type RotationUnit } from './config/constants'
import { configToParams, paramsToConfig } from './utils/format'

const DEFAULT_RADIUS_KM = 6_371
const DEFAULT_RPS = 1 / 86_400
const ABSOLUTE_RADIUS_MIN = 1

function loadInitialState() {
  const params = new URLSearchParams(window.location.search)
  return paramsToConfig(params, DEFAULT_RADIUS_KM, DEFAULT_RPS, DEFAULT_THRESHOLDS)
}

export default function App() {
  const [initialState] = useState(loadInitialState)
  const [darkMode, setDarkMode] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
  const [radiusKm, setRadiusKm] = useState(initialState.radiusKm)
  const [rps, setRps] = useState(initialState.rps)
  const [thresholds, setThresholds] = useState<number[]>(initialState.thresholds)
  const [densityKgM3, setDensityKgM3] = useState(initialState.densityKgM3)
  const [educationalMode, setEducationalMode] = useState(false)
  const [logRadius, setLogRadius] = useState(true)
  const [logRotation, setLogRotation] = useState(true)
  const [selectedObject, setSelectedObject] = useState<string | null>(initialState.objectName ?? 'Earth')
  const [rotationUnit, setRotationUnit] = useState<RotationUnit>('rps')
  const [shareMsg, setShareMsg] = useState('')

  // Physical limits derived from density
  const fBreakup = breakupRps(densityKgM3)
  const rBH = schwarzschildRadiusKm(densityKgM3)
  // Slider maximum is the BH collapse threshold itself — the chart domain already
  // extends dynamically to show the purple line, so the slider should reach it.
  const maxRadiusKm = Math.max(ABSOLUTE_RADIUS_MIN, rBH)
  const maxRps = fBreakup
  const isAboveBreakup = rps > fBreakup
  const isInsideBH = radiusKm >= rBH

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  // Debounce URL sync — history.replaceState is rate-limited to ~100 calls/10 s.
  // Dragging a slider fires hundreds of state updates per second, so we wait
  // 600 ms after the last change before writing to the URL.
  const urlTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => {
    if (urlTimerRef.current) clearTimeout(urlTimerRef.current)
    urlTimerRef.current = setTimeout(() => {
      const params = configToParams(radiusKm, rps, thresholds, densityKgM3, selectedObject)
      window.history.replaceState(null, '', `${window.location.pathname}?${params}`)
    }, 600)
    return () => {
      if (urlTimerRef.current) clearTimeout(urlTimerRef.current)
    }
  }, [radiusKm, rps, thresholds, densityKgM3, selectedObject])

  // Clamp when density changes
  useEffect(() => {
    if (radiusKm > maxRadiusKm) setRadiusKm(maxRadiusKm)
    if (rps > maxRps) setRps(maxRps)
  }, [densityKgM3]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleReset = useCallback(() => {
    setRadiusKm(DEFAULT_RADIUS_KM)
    setRps(DEFAULT_RPS)
    setThresholds(DEFAULT_THRESHOLDS)
    setDensityKgM3(DEFAULT_DENSITY_KG_M3)
    setSelectedObject('Earth')
  }, [])

  function handleShare() {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setShareMsg('Copied!')
      setTimeout(() => setShareMsg(''), 2000)
    })
  }

  function handleObjectSelect(name: string, r: number, f: number, rho: number) {
    setSelectedObject(name)
    setRadiusKm(Math.min(r, maxRadiusKm))
    setDensityKgM3(rho)
    // rps clamping handled by the useEffect above after density updates,
    // but we also clamp eagerly here using the new rho
    const newBreakup = breakupRps(rho)
    setRps(Math.min(f, newBreakup))
  }

  const physics = computePhysics(radiusKm, rps)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors">
      {/* ── Header ── */}
      <header className="sticky top-0 z-20 bg-white/90 dark:bg-gray-900/90 backdrop-blur border-b border-gray-200 dark:border-gray-800 px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-sm font-bold tracking-tight">Relativistic Rotation Visualizer</h1>
          <p className="text-xs text-gray-400 hidden sm:block">How fast can a sphere spin before its surface hits the speed of light?</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setLogRadius((v) => !v)}
            className={`text-xs px-2.5 py-1.5 rounded border transition-colors ${
              logRadius
                ? 'bg-blue-500 text-white border-blue-500'
                : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
            title="Logarithmic radius (X) axis"
          >
            {logRadius ? 'Log R ✓' : 'Log R'}
          </button>
          <button
            onClick={() => setLogRotation((v) => !v)}
            className={`text-xs px-2.5 py-1.5 rounded border transition-colors ${
              logRotation
                ? 'bg-blue-500 text-white border-blue-500'
                : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
            title="Logarithmic rotation (Y) axis"
          >
            {logRotation ? 'Log f ✓' : 'Log f'}
          </button>
          <button
            onClick={() => setEducationalMode((v) => !v)}
            className={`text-xs px-2.5 py-1.5 rounded border transition-colors ${
              educationalMode
                ? 'bg-blue-500 text-white border-blue-500'
                : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            {educationalMode ? 'Advanced ✓' : 'Advanced'}
          </button>
          <button onClick={handleShare} className="text-xs px-2.5 py-1.5 rounded border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            {shareMsg || 'Share'}
          </button>
          <button onClick={handleReset} className="text-xs px-2.5 py-1.5 rounded border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            Reset
          </button>
          <button
            onClick={() => setDarkMode((d) => !d)}
            className="text-xs px-2.5 py-1.5 rounded border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            {darkMode ? '☀' : '☾'}
          </button>
        </div>
      </header>

      {/* ── Main single-column layout ── */}
      <main className="max-w-5xl mx-auto px-4 py-4 space-y-4">

        {/* 1. Object picker */}
        <section>
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">Select an object</p>
          <ObjectPicker selectedName={selectedObject} onSelect={handleObjectSelect} />
        </section>

        {/* 2. Status strip */}
        <StatusStrip
          physics={physics}
          fBreakup={fBreakup}
          rBH={rBH}
          isAboveBreakup={isAboveBreakup}
          isInsideBH={isInsideBH}
        />

        {/* 3. Inline sliders */}
        <section className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
          <InlineControls
            radiusKm={radiusKm}
            rps={rps}
            densityKgM3={densityKgM3}
            maxRadiusKm={maxRadiusKm}
            maxRps={maxRps}
            rotationUnit={rotationUnit}
            logRadius={logRadius}
            logRotation={logRotation}
            onRadiusChange={(r) => { setRadiusKm(Math.min(r, maxRadiusKm)); setSelectedObject(null) }}
            onRpsChange={(f) => { setRps(Math.min(f, maxRps)); setSelectedObject(null) }}
            onDensityChange={setDensityKgM3}
            onRotationUnitChange={setRotationUnit}
          />
        </section>

        {/* 4. Chart + extras */}
        <VisualizationsPanel
          radiusKm={radiusKm}
          rps={rps}
          physics={physics}
          thresholds={thresholds}
          densityKgM3={densityKgM3}
          educationalMode={educationalMode}
          selectedName={selectedObject}
          logRadius={logRadius}
          logRotation={logRotation}
          onThresholdsChange={setThresholds}
        />

      </main>

      <footer className="text-center text-xs text-gray-400 dark:text-gray-600 py-6 border-t border-gray-100 dark:border-gray-800 mt-2">
        All calculations use double-precision IEEE 754 · c = 299&thinsp;792.458 km/s ·
        {' '}<a href="https://en.wikipedia.org/wiki/Schwarzschild_radius" target="_blank" rel="noopener noreferrer" className="underline">Schwarzschild radius</a>
      </footer>
    </div>
  )
}
