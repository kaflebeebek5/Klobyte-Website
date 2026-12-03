# Klobyte Labs — static website

A dependency-free static recreation of the Klobyte Labs homepage, built with plain HTML, CSS, and JavaScript instead of WordPress/Elementor. The colour palette uses the two colours from the logo: deep blue (`#00167A`) and orange (`#FF751F`).

## Structure

```
index.html          All page sections and content
css/styles.css      Layout, colors, typography, responsive rules
js/main.js          Header/scroll progress, mobile menu, scroll reveals, counters, card spotlight,
                    hero tilt, testimonial carousel (buttons, dots, swipe), animated FAQ accordion
assets/img/         Images downloaded from the original website
```

## Run locally

Open `index.html` directly in a browser, or serve the folder:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Notes

- Page sections: hero (with dashboard mock-up and tech marquee), services, stats, featured projects, process, why us, testimonials, FAQ, contact CTA, footer.
- The project visuals and the hero dashboard are built in HTML/CSS/SVG, so they stay sharp on every screen and use only the brand colours.
- **The testimonials are placeholders** ("Client Name, Company"). Replace them with real, approved client quotes before publishing.
- Social links in the footer point to `#`; replace them with the real profile URLs.
- All animations respect the visitor's "reduce motion" setting.

- Images are copied from klobytelabs.com so the site works without a WordPress backend.
- Fonts load from Google Fonts; the layout falls back to system fonts if offline.
- The header and footer logo is cropped from `KLOBYTE LABS.png` into `assets/img/logo-transparent.png`.
- Before publishing a redesign based on the old theme, confirm you have the rights/licence to reuse the original theme’s visual design and assets.
