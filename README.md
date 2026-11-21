# Prashanth Kathiresan · Portfolio

A one-page portfolio drawn as a process flow on a blueprint sheet. Plain HTML, CSS and JavaScript, with no build step.

Live (once GitHub Pages is on): https://sp109125.github.io/Portfolio/

## What's in this folder

| File | What it is |
| --- | --- |
| `index.html` | The whole site: title block, career flow, parts list, contact |
| `css/site.css` | All styles. Colors are at the top under `:root` |
| `js/site.js` | Scroll effects: the flow line drawing, the red before/after lines, the active station |
| `js/vendor/motion.js` | Motion animation library (v14.14.0, MIT), stored locally |
| `assets/fonts/` | Archivo and Martian Mono (SIL Open Font License), stored locally |
| `images/og.png` | The preview picture shown when the link is pasted into LinkedIn, Slack or a text |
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

Each career step is a `<section class="station">`. To add one, copy a whole section and paste it where it belongs in the timeline.

## Changing a before/after line

A red dimension line looks like this:

```html
<figure class="dim" data-before="25" data-after="3" style="--k:0.12">
```

`--k` is after ÷ before (3 ÷ 25 = 0.12). Change the labels inside the figure to match.

## Swapping the résumé

Upload the new PDF with **Add file → Upload files**, named exactly `Prashanth-Kathiresan-Resume.pdf`. A file with the same name replaces the old one.

## Good to know

- File names are case-sensitive on GitHub Pages.
- If you add a custom domain, update the `og:url` and `og:image` lines at the top of `index.html`.
