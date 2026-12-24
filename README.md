# Prashanth Kathiresan · Portfolio

A one-page, photo-real 3D portfolio. Scrolling crossfades between five real-scale scenes lit by real-world HDR photos: a conceptual connected factory with clickable hotspots, a tombstone fixture in a machine shop, the Baja car on a dirt road, Pentaview's star globe, and a sunset sea with a scanned cliff, a sailboat and a plane, where the sun sets as you reach the contact section. Plain HTML, CSS and JavaScript, with no build step.

Live: https://sp109125.github.io/Portfolio/

## What's in this folder

| File | What it is |
| --- | --- |
| `index.html` | The homepage: hero, featured work, results, projects, Baja, Pentaview, hobbies, about, contact. Each `<section data-stage="n">` picks backdrop n |
| `quick.html` | The short version: one light page that prints to PDF |
| `kpi-dashboard.html`, `qms-restructure.html` | The two case studies |
| `404.html` | Shown for a wrong address |
| `css/site.css` | All styles. Colors are at the top under `:root` |
| `js/scene.js` | The 3D scenes. Each `SET` block builds one scene; `shift` and `lift` move it right of the text (desktop) or up (phone) |
| `js/stage.js` | Decides the backdrop: 3D on desktop, still images on phones, data saver or no WebGL |
| `js/story.js` | The pinned scroll stories; loads GSAP only on wide screens |
| `js/site.js` | Non-3D behavior: section dots, entrances, number counters, tilting Baja photos, the playable guitar |
| `js/vendor/three.min.js`, `three-addons.min.js` | Three.js r187 and the add-ons used (loaders, sky, bloom), MIT, stored locally |
| `js/vendor/ocean.mjs` | Realistic ocean module from mengto/skills (MIT) |
| `assets/hdr/` | Lighting HDRs (512x256, values capped at 6) and background JPEGs (2k) from Poly Haven, CC0: `machine_shop_02`, `aarfontein_dirt_road` |
| `assets/models/` | Poly Haven scans (CC0), simplified with gltf-transform: `coastal_cliff_02`, `boulder_01`. `baja-chassis.glb`, `baja-knuckle.glb` and `baja-disc.glb` are the team's 2019 SolidWorks frame (plus 122 weld beads), rear knuckle and brake disc (display meshes from the `.SLDPRT` files, UV-unwrapped in Blender, meshopt-compressed). `baja-tyre.glb` and `baja-rim.glb` are a 23x8-12 knobby tyre and 12" aluminium wheel modelled in Blender; the matching `*-ao.webp` files are ambient occlusion baked in Blender Cycles |
| `assets/stills/` | Pictures of each 3D set (`phone-n.webp`, `desk-n.webp`), rendered from `js/scene.js`. Re-render them if a scene changes |
| `assets/fonts/` | Archivo and Martian Mono (SIL Open Font License), stored locally |
| `images/` | Baja photos, the Pentaview screenshot, and the link preview picture |
| `DESIGN.md` | Design notes. Not shown on the site |
| `LICENSE` | Who owns what |

## Turn on GitHub Pages (one time)

1. On GitHub, open the repo, then **Settings → Pages**.
2. Under **Build and deployment**, set Source to **Deploy from a branch**, Branch to **main**, folder **/ (root)**. Save.
3. After a minute the site is live at `https://sp109125.github.io/Portfolio/`.

## Changing words

1. Open `index.html` on GitHub and click the pencil icon.
2. Press Ctrl+F (Cmd+F on a Mac) to find the sentence.
3. Change it, then click **Commit changes**. The live site updates within a minute or two.

After changing a file in `css/` or `js/`, raise its `?v=` number in the HTML so browsers fetch the new one.

The career timeline is the `<ol class="path">` list. Copy one `<li>` to add a step.

## Changing a result number

Each result card has `<b data-count="3">3</b>`. The page counts up to `data-count`, adding `data-prefix` and `data-suffix` (for example `$`, `%`). Change both the attribute and the text.

## Good to know

- File names are case-sensitive on GitHub Pages.
- If you add a custom domain, update the `og:url` and `og:image` lines at the top of `index.html`.

## Homepage sections from the Concept C redesign

The site keeps its look and 3D scroll story, with these pieces from the Concept C plan:

- **Hero:** Concept C wording and three metrics. The opening 3D set is now a conceptual connected factory (`assets/models/connected-factory.glb`, built in Blender) with six hotspot buttons that open a short panel and link to the matching work.
- **Results:** result-type tags (measured, annualized estimate, avoided cost, capacity potential) on each card.
- **More projects:** 10 projects that are not already told above, with discipline buttons (`?filter=mfg|auto|intel|quality`).
- **About:** short intro with fold-out Career, Education, and Credentials and tools.
- Smoke tests: `python3 -m http.server 8765` then `node tests/smoke.mjs`.

## How it stays fast

- Phones never download the 3D code or models; they get one still image per section, as they reach it.
- Desktops show a still first, load the 3D after the page, and fetch each scene when the visitor is about two screens away.
