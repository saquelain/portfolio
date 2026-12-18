# Portfolio

A static portfolio site for website builds, changes and fixes. It has no build step and no dependencies.

## Update the content

Everything you see on the site lives in **`js/content.js`**: your name, contact details, services, projects, skills and testimonials. Placeholders are marked `TODO`.

To add a project:
1. Put a screenshot in `assets/work/` (a 1600×1000 JPG or WebP works well).
2. Copy one of the project blocks in `js/content.js` and fill it in, with `image: "assets/work/your-file.jpg"`.

## Preview locally

Open `index.html` in a browser, or run `npx serve .` or `python3 -m http.server`.

## Publish free on GitHub Pages

Repo → Settings → Pages → Source: *Deploy from a branch* → pick the branch and `/ (root)`.
The site then goes live at `https://saquelain.github.io/portfolio/`.

## Contact form

The form needs no backend. It opens the visitor's email app with their message filled in and addressed to `contact.email`.
To receive messages directly instead, point the form at a service such as Formspree.
