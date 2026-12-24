---
name: A day in 3D, photo-real
---

# Design

One Three.js scene sits behind the page. On desktop, each section has its own set; scrolling moves the camera between them while the sky colour passes through a day.

## Story and stages

Five real-scale sets (metres), each with its own environment light, rendered into half-float targets and crossfaded on scroll; then bloom (threshold 1.6), a light vignette and grain, and ACES tone mapping. HDR environments are capped at 6 so metals never reflect a 10,000× sun into the bloom.

| Stage | Section | Set |
| --- | --- | --- |
| 0 | Hero, featured work, results | Conceptual connected factory (Blender, `connected-factory.glb`, baked AO): two CNC cells, tombstone fixture, machine gateway, ERP rack, analytics desk and quality bench joined by cyan data lines; six HTML hotspots open a panel linking to the matching work; machine-shop reflections |
| 1 | Kaizen story, More projects | Tombstone on an HMC pallet with 32 aluminum parts and toe clamps; indexes 90° every 3 s while the spindle plunges; ground-projected `machine_shop_02` |
| 2 | Baja | Car 51: the real 2019 frame from SolidWorks (`baja-chassis.glb`) in powder-coated blue 4130, painted A-arms, red coil-overs, knobby tyres, engine and CVT; ground-projected `aarfontein_dirt_road` with matched sun shadow |
| 3 | Pentaview | 1,189 HDR stars and 220 gold arcs on a 2.6 m globe |
| 4–5 | Off the clock, About → contact | Preetham sky, ocean.mjs Gerstner sea with sky-cube haze and planar reflections, scanned cliff and boulders, a 5 m beach catamaran riding the wave heights, a high-wing plane with nav lights; the sun drops from 5° to −5° |

## Color

- Text `#fff6e8` warm white; secondary at 80% and 64% alpha.
- One accent, `--sun` `#ffc857`: numbers, active dots, primary buttons. Cyan `#38BDF8` marks data only: the factory's data lines, data hotspots and the Automation and Intelligence filters.
- Panels: `rgb(10 10 26 / .8–.9)`, no blur (it stutters over WebGL), 18px radius, 1px warm-white hairline.

## Type

Archivo (wide, 112–116%, heavy) for the name and headings; Martian Mono for tags, dates and labels only. Body 17px / 1.6.

## Interaction

- Pointer tilts every model; mouse drag on the model side spins it (touch scrolls normally).
- Results count up when they enter view; Baja photos tilt toward the pointer.
- Guitar: six playable strings (Karplus–Strong synthesis) and a strummed G chord.
- Reduced motion: models hold still, no counters, no entrances. No WebGL or data saver: still images stand in.

## Layout

Desktop: words on the left (max 34–52rem), the model on the right, a section-dot rail on the far right. Below 900px there is no 3D: a still image per section sits behind the words, which get a dark panel. No text is smaller than 12px.
