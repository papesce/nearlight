# Relativistic Rotation Visualizer

An interactive web application for exploring the relationship between the radius of a rotating sphere, its rotation speed, and the tangential velocity at its surface compared to the speed of light.

Built with React, TypeScript, Vite, TailwindCSS, and Recharts.

---

## What It Does

As an object's radius grows, the maximum rotation speed it can achieve before its equator approaches light speed drops rapidly. This tool makes that relationship tangible through live calculations, multiple visualizations, and preset scenarios ranging from neutron stars to the Sun.

### Key features

| Feature | Description |
|---|---|
| **Rotation vs Radius chart** | Log–log contour plot showing the rotation frequency required to reach each selected fraction of *c* |
| **Speed gauge** | Semicircular canvas gauge colored green → red as surface velocity approaches *c* |
| **Animated sphere** | 3-D shaded sphere whose spin matches the selected rotation rate; warns when config is superluminal |
| **Phase heat map** | Scatter map across radius × rotation space, colored by % of *c* |
| **Reference objects** | Neutron star, white dwarf, planets, and Sun overlaid on charts with typical rotation data |
| **Live calculations** | Radius, circumference, ω, surface velocity, β, period, and Lorentz factor γ updated in real time |
| **Advanced mode** | Toggle to reveal ω, circumference, period, and the Lorentz factor |
| **Dark / Light mode** | System preference honored on load; toggleable in the header |
| **URL sharing** | Every configuration (radius, rotation, thresholds) is encoded in the URL for easy sharing |
| **CSV export** | Download the threshold curve data as a CSV file |
| **Preset scenarios** | One-click loads for Earth, Moon, Jupiter, Sun, Neutron Star, White Dwarf, and Custom |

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

Speed of light: **c = 299 792.458 km/s** (exact SI definition)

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
├── physics/
│   └── calculations.ts        # ω, v, β, γ, period — pure functions, fully documented
├── config/
│   └── constants.ts           # celestial objects, presets, threshold colors, unit conversions
├── utils/
│   └── format.ts              # SI formatting, period display, URL parameter helpers
└── components/
    ├── ControlPanel.tsx        # Left panel: sliders, numeric inputs, presets, mode toggle
    ├── VisualizationsPanel.tsx # Right panel: all four visualizations + reference table
    ├── charts/
    │   ├── MainChart.tsx       # Recharts log–log contour chart
    │   └── HeatMap.tsx         # Recharts scatter heat map
    ├── visuals/
    │   ├── SpeedGauge.tsx      # Canvas semicircular gauge
    │   └── AnimatedSphere.tsx  # Canvas animated 3-D sphere
    └── ui/
        ├── Card.tsx
        ├── LogSlider.tsx
        ├── LinearSlider.tsx
        ├── ThresholdSelector.tsx
        ├── UnitSelector.tsx
        └── LiveCalculationsPanel.tsx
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
