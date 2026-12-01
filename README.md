# Klobyte Labs — static website

A dependency-free static recreation of the Klobyte Labs homepage, built with plain HTML, CSS, and JavaScript instead of WordPress/Elementor. The colour palette uses the two colours from the logo: deep blue (`#00167A`) and orange (`#FF751F`).

## Structure

```
index.html          All page sections and content
css/styles.css      Layout, colors, typography, responsive rules
js/main.js          Mobile menu, scroll reveals, counters, progress bars, testimonial carousel
assets/img/         Images downloaded from the original website
```

## Run locally

Open `index.html` directly in a browser, or serve the folder:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Notes

- Images are copied from klobytelabs.com so the site works without a WordPress backend.
- Fonts load from Google Fonts; the layout falls back to system fonts if offline.
- The header and footer logo is cropped from `KLOBYTE LABS.png` into `assets/img/logo-transparent.png`.
- Before publishing a redesign based on the old theme, confirm you have the rights/licence to reuse the original theme’s visual design and assets.
