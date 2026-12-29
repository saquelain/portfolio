# Portfolio

A dark, animated 3D portfolio. Thousands of glowing particles change shape as you scroll (sphere → `</>` → browser window → helix → galaxy) and move away from the cursor. Other effects: a loading screen, a custom cursor, magnetic buttons, cards that tilt in 3D, marquee strips that react to scroll speed, and text that scrambles into place.

## Update the content
Everything you see lives in **`js/content.js`**: name, headline, services, projects, skills, contact details and the 3D model. Placeholders are marked `TODO`. Editing it needs no build step.

**Add a project:** put a screenshot in `assets/work/` (1600×1100 JPG/WebP), then copy a project block in `content.js`.

**Add a video to a project:** put a short screen recording in `assets/work/` (MP4 or WebM, about 10 seconds, muted, under 4 MB) and set `video` on the project. It plays silently on a loop in the card, with `image` as the frame shown while it loads. Good for apps and browser extensions, where motion shows the idea faster than a still.

**Add your 3D model:** put the `.glb` in `assets/models/` and set `model.src`. The particles form your model's shape, then the real model fades in and plays its animation. Extra animation files go in `model.animations`. They must use the same skeleton, as Mixamo exports do. If there are two or more clips, a button lets visitors switch between them. Draco-compressed GLBs work too.

**Change the link preview or icon:** the picture people see when the link is shared (WhatsApp, X, LinkedIn) is `assets/share/portfolio.jpg` (1200×630, under 300 KB). Its title and text are the `og:` and `twitter:` tags at the top of `index.html`. After changing the picture, give it a new file name in those tags, because apps remember the old one. The tab icon is `favicon.ico` and `assets/icons/`.

## Preview locally
The page uses JavaScript modules, so it needs a local server; opening the file directly won't work:
```
npx serve .        # or: python3 -m http.server
```

## Change the 3D effects
The scene source is `src/scene.js`. After editing it, run:
```
npm install
npm run build      # writes js/scene.bundle.js
```
Shape positions, scale and opacity per section are in the `LAYOUT` objects at the top of that file.

## Publish free on GitHub Pages
Go to the repo's Settings → Pages → *Deploy from a branch* → choose the branch and `/ (root)`. The site then goes live at `https://saquelain.github.io/portfolio/`.
