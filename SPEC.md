# Harmonic Ripple — Application Specification

## 1. Purpose & Overview
**Harmonic Ripple** is a browser-based generative audio-visual sandbox built with HTML5 `<canvas>` and **Tone.js**. Users place rhythmic **Pulsars** that emit expanding circular ripples and draw **Strings** across the canvas; whenever an expanding ripple wavefront intersects a string, the string visually glows and triggers an ambient FM pentatonic note proportional to the string's vertical position.

---

## 2. Technical Stack
- **Frontend:** Vanilla HTML5, CSS3, ES6 JavaScript (`index.html`, `style.css`, `main.js`, `Engine.js`, `AudioEngine.js`, `MathUtils.js`)
- **Audio Library:** Tone.js loaded via CDN (`https://unpkg.com/tone`)
- **Typography:** Google Fonts (`Outfit`)
- **Local Dev Server:** Static HTTP server (`server.ps1` using `System.Net.HttpListener` on port `8080`, or `python -m http.server 8000`)

---

## 3. Functional Specification

### 3.1 User Interaction & Controls (`main.js`, `index.html`)
- **Audio Engine Initialization (`Start Audio Engine`):** Unlocks the browser `AudioContext` via `Tone.start()`, builds the synth/effects chain, generates the reverb impulse response, and enables `Clear Canvas`.
- **Canvas Gestures (Mouse & Touch):**
  - **Click / Tap** (movement `<= 5 px`): Spawns a `Pulsar` at `(x, y)` with a randomized HSL hue.
  - **Click-and-Drag / Touch-Drag** (movement `> 5 px`): Previews a dashed guide line and, on release, creates a `StringLine` if length `> 20 px`.
- **Clear Canvas:** Removes all active pulsars, ripples, and strings (`engine.clear()`).

### 3.2 Simulation & Collision Engine (`Engine.js`, `MathUtils.js`)
- **`Pulsar`:** Emits a new `Ripple` every `2000 ms`.
- **`Ripple`:** Expands radially at `100 px/s` with a `4.5 s` lifetime (`maxLife`), fading opacity linearly (`life / maxLife`). Tracks a `pluckedStrings` `Set` so each wavefront plucks a given string at most once.
- **`StringLine`:** Stores segment endpoints `(x1, y1)`–`(x2, y2)`, midpoint `midY`, and a `0.5 s` glow timer (`isPlucked`) triggered upon collision.
- **Collision Detection (`lineCircleCollision` in `MathUtils.js`):** Projects the ripple center `(cx, cy)` onto the finite line segment using clamped dot-product projection and checks whether the closest point (or either endpoint) lies within radius `r`.
- **Render Loop (`Engine.animate`):** Uses `requestAnimationFrame` with translucent dark fill (`rgba(5, 5, 10, 0.3)`) for subtle motion trails and responsive full-window canvas resizing.

### 3.3 Audio Synthesis (`AudioEngine.js`)
- **Scale Mapping:** 20-note C major pentatonic scale spanning **C3 to A6** (`130.81 Hz` – `1760.00 Hz`). Vertical position `normalizedY = string.midY / canvasHeight` maps higher strings to higher pitches and lower strings to lower pitches.
- **Synth & Effects Chain:**
  - `Tone.PolySynth(Tone.FMSynth)` (`harmonicity: 1.5`, `modulationIndex: 2`, sine carrier, triangle modulator, `release: 1.5`)
  - Chained through `Tone.PingPongDelay("8n", 0.4)` → `Tone.Reverb({ decay: 4, preDelay: 0.1, wet: 0.5 })` → `Tone.Destination` (`-6 dB` master volume).

---

## 4. Architecture & File Map
- `index.html` — Page shell, UI overlay controls, Tone.js CDN script, and `<canvas id="canvas">`.
- `style.css` — Dark ambient styling and overlay layout.
- `main.js` — DOM bindings and unified mouse/touch drag-vs-click gesture recognizer.
- `Engine.js` — `Pulsar`, `Ripple`, `StringLine`, and `Engine` simulation/render loop.
- `AudioEngine.js` — `AudioEngine` wrapping Tone.js polyphonic FM synthesis, delay, reverb, and pentatonic pitch mapping.
- `MathUtils.js` — `lineCircleCollision` geometric intersection helper.
- `server.ps1` — PowerShell static HTTP server script (note: references local path `C:\Users\Santosh\.gemini\antigravity\scratch\harmonic-ripple` by default; `python -m http.server 8000` works from any checkout directory).
