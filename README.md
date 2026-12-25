# ashek-elahe.github.io

Personal portfolio website built with HTML, CSS, and JavaScript. Deployed on GitHub Pages.

Live site: `https://ashek.dev/`

## Overview

A static, single-page portfolio with no framework and no build step. The hero is a small "hot reload" editor: changing the accent, theme or app in the code updates the phone preview and the page.

## Project Structure

- `index.html`: All content
- `css/style.css`: Styles; colours are variables at the top
- `js/app.js`: Hero editor, command palette (Cmd/Ctrl+K), project filters, contact form
- `images/`: Portrait and project thumbnails
- `AshekElaheCV.pdf`: CV behind the "Download CV" button
- `CNAME`: Custom domain

## Run Locally

Open `index.html` directly in a browser, or serve it locally:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## Customize Content

- Text, links, skills and experience: edit `index.html`
- Add a project: copy an `<article class="project">` or `<article class="mini">` block. Its `data-tags` value controls which filters show it
- App screens in the hero and project cards: edit the `apps` object in `js/app.js`
- CV: replace `AshekElaheCV.pdf`, keeping the file name

## Deploy

Push to the default branch and enable GitHub Pages for the repository. The site will publish from the root.

## License

This project is intended for personal use. Update as needed for your own portfolio.
