---
name: Blueprint process flow
---

# Design

One blueprint sheet; one flow line from the title block to the contact terminator. The career reads top to bottom as a process flow chart.

## Color

| Token | Value | Use |
| --- | --- | --- |
| `--ground` | `#0d2c52` | Prussian-blue sheet |
| `--ground-deep` | `#0a2443` | Active node fill, scrollbar track |
| `--ink` | `#f2efe4` | Diazo-white line work and primary text (12.9:1) |
| `--ink-2` | `#bccde2` | Body and secondary text (8.7:1) |
| `--ink-3` | `#8ea8c8` | Org lines, tertiary labels (5.7:1) |
| `--red` / `--red-ink` | `#ff8a75` / `#ff9f8c` | Red pencil: "after" values, active station, primary hover only (6.1 / 7.1:1) |

Strategy: restrained. Blue ground and white ink everywhere; red only marks a change (a redline).

## Type

- **Archivo** (variable, wdth 62–125): names and headings, set wide (112–120%), uppercase for the name and the end title.
- **Martian Mono**: dates, labels, table headers, values and measurements only; never body prose.
- Body 17px / 1.6, measure ≤ 68ch. Minimum label size 12px.

## Components

- **Title block**: drawing title block; name left, spec table right, sheet strip below.
- **Station**: grid `when | node | body`; nodes are flowchart symbols (terminator, process, decision, small circle for detail).
- **Dimension figure** (`.dim`): before line in ink-3, after line in red with arrowheads and extension lines, tick scale below; `--k` = after/before.
- **Spec table**: 1.5px ink frame, hairline rules, mono right-aligned numbers.
- **Buttons**: square, 1.5px ink border; primary is ink-filled, turning red on hover. Focus ring is 2px red, offset 3px.

## Motion

Plotter-pen grammar, linear and precise, no bounce. The rail draws with scroll (Motion `scroll`), each redline re-measures from full length to its after value once in view (registered `--k`, 1.6s ease-out), and the station at the reading line turns red. Everything is visible with no JS or reduced motion.

## Layout

Sheet max 1160px with a 2px frame, an 8px offset hairline outline and zone ticks on the sides. Below 720px the rail moves to the left edge and dates sit above each station.
