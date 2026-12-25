# Ellie · Merry Christmas

A small winter-night gift made for Ellie by Coco. The site has a Three.js particle tree, an optional hand gesture mode, a birthday surprise entrance, an original instrumental soundtrack, and a handwritten-style letter.

## Run locally

This is a static site: there is no build step and no package install.

1. Make sure Python 3 is installed.
2. From this folder, run `python -m http.server 8000`.
3. Open `http://localhost:8000` in a modern browser.

The birthday entrance accepts `9/19`, `09/19`, `September 19`, and `19 September`. It is only a playful gift entrance, not identity verification. The value is not saved.

## Deploy to GitHub Pages

1. Push this folder's contents to the root of the `Ellie` repository.
2. In the repository, open **Settings → Pages** and choose **GitHub Actions** as the build and deployment source.
3. Push to `main`. The included workflow publishes the site. Its URL appears under **Settings → Pages** after the first successful run.

The site uses the Three.js ES module and an optional hand-tracking module from jsDelivr. The hand-tracking model loads only after the visitor chooses **Try hand gestures**. Camera frames remain in the browser and are neither uploaded nor saved. Browser camera access requires HTTPS or localhost. Mouse and touch controls work without a camera.

The soundtrack is an original AI-generated instrumental created for this site and stored locally as `ellie-christmas-original.wav`. If audio cannot load, the scene and all other interactions remain available.

## Files

- `index.html` — accessible page structure and the birthday entrance
- `styles.css` — responsive winter-night visual design and reduced-motion support
- `app.js` — Three.js tree, snow, gesture controls, music, and letter interactions
- `ellie-christmas-original.wav` — original soundtrack
- `.github/workflows/pages.yml` — GitHub Pages deployment

The linked reference repository is MIT-licensed. This project uses its high-level visual ideas only; it does not reuse its source code, assets, copy, or branding.
