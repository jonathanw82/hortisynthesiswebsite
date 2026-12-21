# CLAUDE.md

Hortisynthesis company site (www.hortisynthesis.co.uk). Hortisynthesis is the parent company of Lichen (www.lichengrow.com, repo `~/lichen`).
It's static HTML/CSS/JS with no build step and no framework, deliberately set up the same way as the Lichen site.

## Run / preview
- `python3 -m http.server 8080` from the repo root, then open http://localhost:8080. Paths are relative (`assets/...`) so the page works both on the custom domain and at `jonathanw82.github.io/hortisynthesiswebsite/`.
- Check it at phone width (360–390px) and on desktop. There must be no horizontal scroll, and the nav must fit at 360px.

## Deploy
- `.github/workflows/pages.yml` deploys to GitHub Pages on a push to `main`. It copies **only** `index.html`, `favicon.ico`, `CNAME`, `robots.txt`, `sitemap.xml` and `assets/` into `_site`.
  If you add a new top-level public file or page, add it to that `cp` line and to `sitemap.xml`.
- DNS: point `www.hortisynthesis.co.uk` (CNAME → `<github-user>.github.io`) and the apex A records at GitHub Pages.

## Structure
- `index.html` is a single long page: hero → marquee → mission → synthesis → Lichen → story → founder → contact.
- `assets/css/style.css` holds the design tokens on `:root`. The palette comes from the logo: forest greens, leaf `#5fa83a` and sun amber `#f2a03a`.
  The Lichen section uses Lichen's teal `#0b3d3f` on purpose.
- `assets/js/growth.js` draws the hero canvas (growing filaments and motes). It pauses off-screen and shows a still frame under reduced motion.
- `assets/js/main.js` handles the nav, scroll reveal (`data-reveal`, with an optional `--d` delay), the rotating word, counters (`data-count`), the Lichen tabs, the timeline line, pointer effects and the contact form.

## Images
- Originals are processed by `scripts/process_images.py`. Run it with `.venv/bin/python scripts/process_images.py`.
  It needs the project venv with Pillow: `python3 -m venv .venv && .venv/bin/pip install Pillow`.
- The logo source is `~/Downloads/Firefly.png` (emblem plus wordmark on white). The emblem is keyed out to a transparent background.
- Lichen screenshots are copied from `~/lichen/lichen-website/assets/images`. They must be real UI captures, not mockups.

## Contact form
- EmailJS is live (keys in `assets/js/main.js`; the public key is meant to be public). If the keys are emptied, submitting opens the visitor's email app (mailto) addressed to `CONTACT_EMAIL`.
- To send directly from the page, create an EmailJS service and template (the enquiry template is `docs/emailjs-template.html`; the visitor auto-reply is `docs/emailjs-autoreply-template.html`, linked through the enquiry template's Auto-Reply tab)
  with the To address set to the Hortisynthesis inbox. Then fill in `publicKey`, `serviceId` and `templateId`. EmailJS loads lazily, pinned to 4.4.1 with SRI.

## Copy rules
- The audience is commercial glasshouse and polytunnel growers, the same as Lichen.
- Don't invent facts about Jon or the company (dates, client names, numbers or quotes). Only use what Jon has supplied.
