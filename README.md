# Portfolio

My portfolio, live at https://saquelain.github.io/portfolio/. A broken website repairs itself as you scroll.

## Update the content
Every word lives in **`site/src/content.ts`**: services, projects, jobs, skills and contact details.

**Add a project:** put a screenshot in `site/public/work/` (1600×1100 WebP) or `site/public/work/small/` (800 px wide), then add a block to `featured` or `more` in `content.ts`.

## Preview and publish
```
cd site
npm install
npm run dev        # preview
npm run build      # writes index.html, build/, hero/, work/ and favicon.svg to the repo root
```
GitHub Pages serves the root of `main`, so commit the built files and push.

## Also here
- `demos/`: standalone demos, each at `/portfolio/demos/<name>/`. `npm install && npm run build:brass` in the repo root rebuilds the brass one.
- `css/`, `js/`, `src/scene.js`, `assets/`: the previous 3D portfolio, no longer loaded. Its last version is commit `9576450`.
