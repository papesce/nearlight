# Nearlight

An interactive web application for exploring the relationship between the radius of a rotating sphere, its rotation speed, and the tangential velocity at its surface compared to the speed of light.

Built with React, TypeScript, Vite, TailwindCSS, and Recharts.

![Nearlight](nearlight.png)

---

## What It Does

As an object's radius grows, the maximum rotation speed it can achieve before its equator approaches light speed drops rapidly. This tool makes that relationship tangible through live calculations, multiple visualizations, and preset celestial objects ranging from neutron stars to the Sun.

### Key features

| Feature | Description |
|---|---|
| **Rotation vs Radius chart** | Log–log contour chart showing the rotation frequency required to reach each selected fraction of *c* |
| **Physical limits** | Gravitational breakup line and black-hole (Schwarzschild) radius line, derived from the body's density |
| **Independent log toggles** | Log the radius (X) and rotation (Y) axes independently |
| **Object picker** | One-click presets — neutron star, white dwarf, planets, and Sun — each with its typical radius, rotation, and density |
| **Phase heat map** | Scatter map across radius × rotation space, colored by % of *c* |
| **Speed gauge & sphere** | Semicircular canvas gauge colored green → red and a 3-D shaded sphere whose spin matches the selected rotation rate |
| **Live calculations** | Radius, circumference, ω, surface velocity, β, period, and Lorentz factor γ updated in real time |
| **Details panel** | Toggle to reveal live calculations, threshold picker, and the reference-object table |
| **Dark / Light mode** | System preference honored on load; toggleable in the header |
| **URL sharing** | Every configuration (radius, rotation, thresholds, density, selected object) is encoded in the URL for easy sharing |

---

## Physical Model

All distances are in **km**, time in **seconds**, velocity in **km/s**.

| Symbol | Equation | Description |
|---|---|---|
| ω | `ω = 2πf` | Angular velocity (rad/s) |
| v | `v = 2πRf` | Surface tangential velocity (km/s) |
| β | `β = v / c` | Fraction of the speed of light |
| f | `f = (βc) / (2πR)` | Rotation frequency for a given β |
| T | `T = 1 / f` | Rotation period (s) |
| γ | `γ = 1 / √(1 − β²)` | Lorentz factor (shown only when β < 1) |
| f<sub>breakup</sub> | `f = (1/2π) √(4πGρ / 3)` | Rotation at which centrifugal force at the equator equals surface gravity — the body disintegrates beyond this |
| R<sub>BH</sub> | `R = c / √(8πGρ / 3)` | Minimum radius of a uniform-density sphere (ρ) before it collapses to a black hole |

Speed of light: **c = 299 792.458 km/s** (exact SI definition) · G = 6.674 × 10⁻¹¹ m³ kg⁻¹ s⁻²

Values beyond 100 % of *c* are shown as physically impossible rather than being clamped or hidden. All arithmetic uses double-precision IEEE 754.

---

## Getting Started

### Prerequisites

- Node.js 18 or later
- npm 9 or later

### Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for production

```bash
npm run build
npm run preview   # serve the built output locally
```

### Type-check without building

```bash
npm run typecheck
```

---

## Project Structure

```
src/
├── App.tsx                       # Layout: header toggles, URL state, reset/share
├── physics/
│   └── calculations.ts           # ω, v, β, γ, period, breakup, Schwarzschild radius
├── config/
│   └── constants.ts              # celestial objects, threshold colors, unit conversions
├── utils/
│   └── format.ts                 # SI formatting, full-number formatting, URL params
└── components/
    ├── InlineControls.tsx        # Radius / rotation / density sliders with per-axis log toggles
    ├── ObjectPicker.tsx          # One-click celestial object presets
    ├── StatusStrip.tsx           # Current point vs breakup / black-hole status
    ├── VisualizationsPanel.tsx   # Chart, gauge, sphere, heat map, details
    ├── charts/
    │   ├── MainChart.tsx         # Recharts contour chart with limit lines
    │   └── HeatMap.tsx           # Recharts scatter heat map
    ├── visuals/
    │   ├── SpeedGauge.tsx        # Canvas semicircular gauge
    │   └── AnimatedSphere.tsx    # Canvas animated 3-D sphere
    └── ui/
        ├── Card.tsx
        ├── DensityButtonSlider.tsx
        ├── LiveCalculationsPanel.tsx
        └── ThresholdSelector.tsx
```

---

## Technology Stack

| Package | Version | Purpose |
|---|---|---|
| React | 18 | UI framework |
| TypeScript | 5 | Type safety |
| Vite | 5 | Build tool and dev server |
| TailwindCSS | 3 | Utility-first styling |
| Recharts | 3 | Charts (contour plot, heat map) |

---

## License

MIT
