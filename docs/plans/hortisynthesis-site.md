# Hortisynthesis company website — plan

Status: **live at https://www.hortisynthesis.co.uk** (custom domain and HTTPS enforced, 2026-12-21)

## Goal
A parent-company site for Hortisynthesis, the maker of Lichen. It's static with plenty of motion, like lichengrow.com,
and has its own identity that shares DNA with Lichen.

## Decisions (from the 2026-12-21 Q&A)
- **Stack:** static HTML/CSS/JS with no build step and no framework, the same setup as `~/lichen`.
- **Dynamic** means motion and interactivity, not a backend: an animated canvas background, scroll-reveal, a sticky nav that
  changes on scroll, an interactive Lichen showcase, animated counters, and an EmailJS contact form.
- **Look:** its own identity with shared DNA. It uses the same fonts (Montserrat for headings, Inter for body text).
  The palette is a deeper forest/teal with a warm amber accent, close enough to Lichen's `#0b3d3f` / `#f2994a` to read as the same family.
- **Sections:** Home/mission, Products (Lichen), About/team/story, Contact.
- **Hosting:** GitHub Pages on its own domain. The domain is still to be confirmed.

## Structure (it mirrors `~/lichen` so both sites work the same way)
```
index.html            single long page: hero → mission → what we do → Lichen showcase → story/values → team → contact
about.html            (optional, step 6) longer company story and team, if the home page gets too long
assets/style.css      tokens on :root, components, responsive (360px → desktop)
assets/main.js        nav, scroll-reveal (IntersectionObserver), counters, contact form
assets/canvas.js      generative background: slowly growing branching "lichen" filaments (a new take on Lichen's particles.js)
assets/images/        logo, Lichen screenshots/photos copied from ~/lichen/lichen-website/assets/images
CNAME, robots.txt, sitemap.xml, .github/workflows/pages.yml
CLAUDE.md             working notes for this repo
```

## Steps
- [x] **1. Scaffold.** Run `git init`, add the folder layout and a skeleton `index.html` with nav and footer, plus `CLAUDE.md` and `docs/decisions.md`.
  _Verify:_ `python3 -m http.server 8080` serves the page with no console errors.
- [x] **2. Design tokens and base styles.** Palette, type scale, buttons, section and card components, and dark-first theming.
  _Verify:_ the page looks right at 360px, 390px and 1440px, with no horizontal scroll.
- [x] **3. Hero and animated background.** A canvas of organic growth that respects `prefers-reduced-motion` and pauses when the tab is hidden.
  _Verify:_ it runs smoothly in the browser, and the reduced-motion setting gives a static frame.
- [x] **4. Mission and "What we do".** Copy aimed at commercial glasshouse and polytunnel growers, the same positioning as Lichen, with scroll-reveal and stat counters.
  _Verify:_ sections fade in once, and the counters animate only when visible.
- [x] **5. Lichen showcase.** Feature tabs or a carousel using real Lichen screenshots and images from `~/lichen`, with a CTA to lichengrow.com.
  _Verify:_ tabs work by keyboard and on touch, and images are under 250 KB each.
- [x] **6. Story, values and team.** Copy, values cards and team cards. **This needs your content** (see below). Until then it uses clearly marked placeholders.
  _Verify:_ no placeholder text remains before launch (`grep -n TODO`).
- [x] **7. Contact.** EmailJS live; mailto used only if keys are removed An EmailJS form pinned to `@emailjs/browser@4.4.1` with SRI, as on the Lichen site, plus validation and success/error states.
  _Verify:_ a test message arrives.
- [x] **8. SEO and deploy.** Meta and OG tags, favicon, sitemap, robots, the Pages workflow and CNAME. Asset paths are relative so the github.io URL works too.
  _Verify:_ Lighthouse scores ≥ 90 for performance and accessibility. Then push to GitHub (only when you say so). **Push and DNS still to do.**

## Answers (2026-12-21)
- Domain: hortisynthesis.co.uk (served as www.hortisynthesis.co.uk via CNAME)
- Email: hortisynthesis@gmail.com (spelling confirmed 2026-12-21)
- Founder: Jon Wheway, Founder & Director. Photo: ~/Downloads/jon-wheway_9kQfVW6.jpg
- Logo: ~/Downloads/Firefly.png
- Story: started from a love of growing and combining technology with horticulture; many years in agritech/aeroponics; freelance for the last couple of years while developing products for commercial growers

## Remaining
- [x] Confirm the contact email spelling (corrected to hortisynthesis@gmail.com)
- [x] Pushed to github.com/jonathanw82/hortisynthesiswebsite; Pages enabled (source: GitHub Actions); deploy green 2026-12-21
- [x] After DNS: set the custom domain in repo Settings → Pages to `www.hortisynthesis.co.uk` and tick "Enforce HTTPS" (Actions deploys ignore the CNAME file)
- [x] DNS at Namecheap (registrar-servers.com): `www` CNAME → `<user>.github.io`; apex A records → 185.199.108–111.153
- [x] EmailJS live (service_mzpzoun / template_bkc5nzs); test enquiry sent 2026-12-21, API returned 200
- [x] Google Search Console: Domain property, TXT `google-site-verification` on `@` (keep it); sitemap submitted 2026-12-21
- [ ] Lighthouse run against the live URL
- [ ] Jon: link the auto-reply in EmailJS (template in `docs/emailjs-autoreply-template.html`; steps in its header comment)

## Later: fix emails landing in spam (parked 2026-12-21, Jon's request)
**Problem:** the first test email went to Spam. EmailJS sends from a free `@gmail.com` through a third party, to strangers,
so filters distrust it. The auto-reply to visitors is the main concern, because nobody can mark it "Not spam" for us.
**Quick fix already suggested:** in Gmail, mark the email "Not spam" and add a filter `subject:"New website enquiry"` → Never send to Spam.
That only fixes enquiries arriving in Jon's own inbox.
**Current domain mail setup (checked 2026-12-21):** MX = Namecheap free forwarding (`eforward1–5.registrar-servers.com`),
SPF = `v=spf1 include:spf.efwd.registrar-servers.com ~all`, no DMARC. Forwarding can receive but not send.

Steps when resumed:
- [ ] Jon picks a provider: Namecheap Private Email (≈£1/mo, simplest because the domain is already there) or Zoho Mail (free plan)
- [ ] Create mailbox, e.g. `hello@hortisynthesis.co.uk`. Replacing the forwarding MX records means the provider's MX takes over.
  _Verify:_ `dig +short MX hortisynthesis.co.uk` shows the provider's servers; a test email to the new address arrives.
- [ ] DNS at Namecheap: SPF (the provider's include, replacing the efwd one), DKIM (TXT from the provider), DMARC (start with `v=DMARC1; p=none; rua=mailto:<mailbox>`)
  _Verify:_ `dig TXT` for each; send to a Gmail account and check "Show original" says SPF/DKIM/DMARC PASS.
- [ ] EmailJS: Add Service → SMTP with the new mailbox; switch both templates to it. Auto-reply Reply-To = new address.
  _Verify:_ form test sends both emails; the auto-reply lands in a fresh Gmail inbox, not Spam.
- [ ] Site: replace `hortisynthesis@gmail.com` with the new address (index.html ×4, `CONTACT_EMAIL` in main.js, both templates) and update `serviceId` if it changed.
  _Verify:_ `grep -rn "gmail.com" index.html assets docs` shows only intended mentions; the interaction checks pass; deploy green.
- [ ] Optional: in EmailJS Account → Security, restrict the keys to `www.hortisynthesis.co.uk`.

## Deviations / notes
- Steps 1–6 and 8 were built in one pass rather than one commit each, because the page is a single file. Commits are split by concern instead (tooling/docs, images, page, deploy).
- `about.html` was not needed. Story and founder fit on the single page.
- Assets live in `assets/{css,js,images}` rather than `lichen-website/`-style folders.
- Image tooling uses a project `.venv` with Pillow (it isn't installed system-wide).
- Verification: Playwright (from ~/Aura/frontend/node_modules) screenshots at 1440px, 375px and 360px; no horizontal overflow and no console errors.
  Interaction checks passed for the menu, anchors, tab keyboard navigation, form validation and mailto, canvas pausing off-screen, and the reduced-motion still frame.
