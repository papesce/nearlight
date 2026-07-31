# Prompt: Interactive Relativistic Rotation Visualizer

Create a modern scientific web application that allows users to explore the relationship between the radius of a rotating sphere, its rotation speed, and the tangential velocity at its surface compared to the speed of light.

The application should feel like an educational tool similar to those used by NASA, Wolfram Alpha, or Desmos, with smooth animations and a clean, professional interface.

---

## Technology

* React
* TypeScript
* Vite
* TailwindCSS
* Recharts (preferred) or Plotly for charts
* No backend required
* All calculations performed in the browser

---

## Physical Model

Use the following equations.

Angular velocity:

ω = 2πf

where

* ω = angular velocity (rad/s)
* f = revolutions per second (rps)

Surface tangential velocity:

v = ωR

or

v = 2πRf

where

* R = sphere radius (km)
* v = tangential velocity (km/s)

Speed of light:

c = 299792.458 km/s

Percentage of light speed:

P = v / c

Equivalent:

P = (2πRf) / c

Inverse equation:

f = (Pc) / (2πR)

Rotation period:

T = 1 / f

---

## Main Goal

Help users understand how increasing the size of a rotating object dramatically limits its allowable rotational speed before its surface approaches the speed of light.

The interface should encourage experimentation through sliders, charts, and interactive graphics.

---

# Layout

Use a responsive dashboard.

---

Left panel

Controls

---

Radius

Slider

* minimum: 1 km
* maximum: 1,000,000 km

Also allow direct numeric entry.

Support logarithmic scaling.

---

Rotation Speed

Slider

* 0
* 2 rps

Numeric input.

---

Light-speed threshold selector

Multi-select checkboxes.

Default selections:

✔ 10%

✔ 25%

✔ 50%

✔ 75%

✔ 90%

✔ 99%

✔ 99.9%

✔ 100%

Allow adding custom percentages.

---

Units

Optional dropdown

Radius:

* km
* m
* Earth radii
* Solar radii

Rotation

* rps
* rpm
* period (seconds)

---

Right panel

Contains visualizations.

---

Visualization 1

Main graph

X axis

Radius

(logarithmic scale)

Y axis

Rotation speed (rps)

Draw one curve for every selected light-speed percentage.

Equation:

f(R) = (Pc)/(2πR)

Each percentage has its own color.

Legend included.

---

Show the user's current configuration as a large highlighted point.

Display its coordinates.

---

Tooltip

Hovering any curve shows

Radius

Rotation speed

Surface velocity

Percentage of c

Rotation period

---

Visualization 2

Gauge

Circular gauge showing

Current surface speed

Relative to c

Color scheme

Green

0–10%

Yellow

10–50%

Orange

50–90%

Red

90–100%

Dark red

> 100%

Display

Current %

Current km/s

---

Visualization 3

Animated sphere

Render a shaded 3D sphere.

Animation speed reflects the selected rotation.

Display an equatorial marker.

If surface speed exceeds c

Show warning

"According to special relativity, the surface would require superluminal motion."

Do not stop the animation.

Simply indicate the configuration is physically impossible.

---

Visualization 4

Heat map

X

Radius

Y

Rotation speed

Color

Percentage of c

Include contour lines for

10%

25%

50%

75%

90%

99%

100%

---

Visualization 5

Reference objects

Vertical markers on the graph

Mercury

Moon

Mars

Earth

Neptune

Jupiter

Sun

White dwarf (~7000 km)

Neutron star (~12 km)

Hovering a marker displays

Radius

Typical rotation period

---

Live calculations panel

Display

Radius

Circumference

Rotation speed

Angular velocity

Surface velocity

Percentage of c

Rotation period

Time required for one point on the equator to travel one circumference

---

Warnings

If

v > c

Display a red warning panel.

Explain

"No material object can rotate rigidly such that its surface exceeds the speed of light. Classical mechanics breaks down in this regime."

---

Optional educational mode

Include explanations beside every equation.

Support toggling between

Simple Mode

Advanced Mode

Advanced mode additionally shows

ω

Linear velocity

Circumference

Period

Lorentz factor

γ = 1 / √(1 − (v²/c²))

When v < c

Display γ live.

Hide it once v ≥ c.

---

Preset scenarios

Buttons

Earth

Moon

Jupiter

Sun

Neutron Star

White Dwarf

Custom

Selecting one automatically updates the radius.

---

Nice UI details

Smooth animations

Dark mode

Light mode

Responsive layout

Professional typography

Scientific color palette

Transitions between slider movements

Zoom and pan on charts

Export chart as PNG

Export data as CSV

Reset button

Share configuration using URL parameters

---

Accuracy

Keep calculations in double precision.

Never artificially clamp values.

Allow values beyond 100% of c, but clearly indicate that they are physically impossible rather than mathematical errors.

---

Code Quality

Use reusable React components.

Separate:

Physics calculations

Charts

UI

Utilities

Configuration

Avoid duplicated logic.

Document every calculation.

Use TypeScript types throughout.

---

Overall Goal

The final application should be visually impressive, educational, scientifically accurate within the assumptions of rigid-body classical rotation, and enjoyable to explore. It should immediately reveal how the maximum possible rotation rate decreases as an object's radius increases and how quickly large celestial bodies approach relativistic surface speeds.
