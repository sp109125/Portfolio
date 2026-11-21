---
name: A day in 3D
---

# Design

One Three.js scene sits behind the page. Each section has a model built in code; scrolling moves the camera between them while the sky colour passes through a day.

## Story and stages

| Stage | Section | Model | Sky |
| --- | --- | --- | --- |
| 0 | Hero | Gear whose edges draw in like a toolpath, then turns; drag to spin | `#17163a` dawn indigo |
| 1 | Work | Tombstone fixture that indexes 90° like an HMC, spindle plunges | `#0f2d4a` steel blue |
| 2 | Baja | Car 51: blue cage, gold arms, red shocks | `#5a2416` track dust |
| 3 | Pentaview | 1,189 stars (one per chapter) on a globe, gold cross-reference arcs | `#1c1236` night violet |
| 4 | Off the clock | Island: hiking trail with a walker, sailboat, plane with a blinking nav light | `#3d1d3f` sunset |
| 5 | Skills + contact | Stars only | `#0b1430` night |

## Color

- Text `#fff6e8` warm white; secondary at 80% and 64% alpha.
- One accent, `--sun` `#ffc857`: numbers, active dots, primary buttons, the gear's toolpath, the hiker.
- Panels: `rgb(10 10 30 / .4)` with backdrop blur, 18px radius, 1px warm-white hairline.

## Type

Archivo (wide, 112–116%, heavy) for the name and headings; Martian Mono for tags, dates and labels only. Body 17px / 1.6.

## Interaction

- Pointer tilts every model; mouse drag on the model side spins it (touch scrolls normally).
- Results count up when they enter view; Baja photos tilt toward the pointer.
- Guitar: six playable strings (Karplus–Strong synthesis) and a strummed G chord.
- Reduced motion: models hold still, no counters, no entrances. No WebGL: a CSS gradient of the same day stands in.

## Layout

Desktop: words on the left (max 34–52rem), the model on the right, a section-dot rail on the far right. Below 900px the model sits above the words, which get a blurred panel.
