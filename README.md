# Prashanth Kathiresan · Portfolio

A one-page, photo-real 3D portfolio. Scrolling crossfades between five real-scale scenes lit by real-world HDR photos: meshing steel gears, a tombstone fixture in a machine shop, the Baja car on a dirt road, Pentaview's star globe, and a sunset sea with a scanned cliff, a sailboat and a plane, where the sun sets as you reach the contact section. Plain HTML, CSS and JavaScript, with no build step.

Live (once GitHub Pages is on): https://sp109125.github.io/Portfolio/

## What's in this folder

| File | What it is |
| --- | --- |
| `index.html` | All the words: hero, work, Baja, Pentaview, hobbies, skills, contact. Each `<section data-stage="n">` shows 3D model n |
| `css/site.css` | All styles. Colors are at the top under `:root` |
| `js/scene.js` | The 3D scenes. Each `SET` block builds one scene; `shift` and `lift` move it right of the text (desktop) or up (phone) |
| `js/site.js` | Non-3D behavior: section dots, entrances, number counters, tilting Baja photos, the playable guitar |
| `js/vendor/three.min.js`, `three-addons.min.js` | Three.js r187 and the add-ons used (loaders, sky, bloom), MIT, stored locally |
| `js/vendor/ocean.mjs` | Realistic ocean module from mengto/skills (MIT) |
| `assets/hdr/` | Lighting HDRs (1k) and background JPEGs (2k) from Poly Haven, CC0: `machine_shop_02`, `aarfontein_dirt_road` |
| `assets/models/` | Poly Haven scans (CC0), simplified with gltf-transform: `coastal_cliff_02`, `boulder_01`. `baja-chassis.glb`, `baja-knuckle.glb` and `baja-disc.glb` are the team's 2019 SolidWorks frame (plus 122 weld beads), rear knuckle and brake disc (display meshes from the `.SLDPRT` files, UV-unwrapped in Blender, meshopt-compressed). `baja-tyre.glb` and `baja-rim.glb` are a 23x8-12 knobby tyre and 12" aluminium wheel modelled in Blender; the matching `*-ao.webp` files are ambient occlusion baked in Blender Cycles |
| `assets/fonts/` | Archivo and Martian Mono (SIL Open Font License), stored locally |
| `images/` | Baja photos, the Pentaview screenshot, and the link preview picture |
| `Prashanth-Kathiresan-Resume.pdf` | What every "Résumé (PDF)" button downloads |
| `PRODUCT.md`, `DESIGN.md` | Notes for design tools and AI agents. They are not shown on the site |

## Turn on GitHub Pages (one time)

1. On GitHub, open the repo, then **Settings → Pages**.
2. Under **Build and deployment**, set Source to **Deploy from a branch**, Branch to **main**, folder **/ (root)**. Save.
3. After a minute the site is live at `https://sp109125.github.io/Portfolio/`.

## Changing words

1. Open `index.html` on GitHub and click the pencil icon.
2. Press Ctrl+F (Cmd+F on a Mac) to find the sentence.
3. Change it, then click **Commit changes**. The live site updates within a minute or two.

The career timeline is the `<ol class="path">` list. Copy one `<li>` to add a step.

## Changing a result number

Each result card has `<b data-count="3">3</b>`. The page counts up to `data-count`, adding `data-prefix` and `data-suffix` (for example `$`, `%`). Change both the attribute and the text.

## Swapping the résumé

Upload the new PDF with **Add file → Upload files**, named exactly `Prashanth-Kathiresan-Resume.pdf`. A file with the same name replaces the old one.

## Good to know

- File names are case-sensitive on GitHub Pages.
- If you add a custom domain, update the `og:url` and `og:image` lines at the top of `index.html`.

## Hybrid with Concept C (branch `redesign-hybrid`)

The current site stays the base (look, 3D scroll story, Baja, Pentaview, Off the clock, Contact), with these Concept C pieces added:

- **Hero:** Concept C wording and three metrics. The opening 3D set is now a conceptual connected factory (`assets/models/connected-factory.glb`, built in Blender) instead of the gears, with six hotspot buttons that open a short panel and link to the matching work.
- **Results:** result-type tags (measured, annualized estimate, avoided cost, capacity potential) on each card.
- **Work explorer:** Concept C's expertise tabs and project library merged into one section; the discipline buttons filter 18 projects (`?filter=mfg|auto|intel|quality`).
- **About:** short intro with fold-out Career, Education, and Credentials and tools.
- Smoke tests: `python3 -m http.server 8765` then `node tests/smoke.mjs`.
