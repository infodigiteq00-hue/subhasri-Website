# Subhasri Pigments: scroll-driven site

A static site. Open it with any web server:

```bash
python3 -m http.server 5190 --directory shubasri-site
```

To publish, run `sh make-dist.sh`: it copies just the live files into `dist/` (no sources, no `ref/`). Upload `dist/` to Cloudflare Pages, or connect the GitHub repository and use build command `sh make-dist.sh` with output directory `dist`.

## The story (`js/pigment-globe.js`, one WebGL scene)

| Section | What happens |
|---|---|
| Welcome (`.intro`, one pinned scene) | "Welcome to" + the real logo. On scroll the logo bends inwards into a band and a **realistic Earth** grows out of it (NASA Blue Marble land, shaded ocean, sun glint, clouds, atmosphere halo). It **spins once**, then sets to the horizon with its top quarter showing at the bottom centre. **"House of premium quality pigments."** rises in above it word by word (`js/ui.js`), then the Earth comes back up to the centre. |
| Blue (`.pig--blue`) | The globe glides from the centre to its place above the heap; the oceans crumble into grains that turn blue as they pour into the heap, leaving the continents floating. |
| Green (`.pig--green`) | On the way across, the continents smoothly turn Pigment Green 36 (keeping their relief), then crumble and pour into a green heap on the left. |

The pours only play forward. Scrolling back up leaves the heaps formed, and the globe comes back whole only when you return to the welcome.

- Earth textures: `assets/earth/earth-day.jpg` (from NASA's Blue Marble, with the ocean recoloured) and `assets/earth/earth-mask.png` (ocean = 0, land = 255), which decides what pours where.
- About 9k square grains (5k on phones) appear only when the pouring starts. Solid cores under the heaps keep them clean.
- The globe and heaps follow the `.pig__earth` and `[data-pile]` boxes, so CSS controls where they sit at every width.
- Browsers without WebGL get the static logo and painted heaps (`.no-webgl`).
- **Edit `js/pigment-globe.js`, then run `./build.sh`.** The page loads `js/pigment-globe.min.js`, which is that file bundled with only the parts of Three.js it uses (about 490 KB instead of 1.3 MB). Bump its `?v=` in `index.html` afterwards.
- **Story mode** (`js/story-snap.js`): each scroll gesture (wheel, trackpad, swipe, arrow key) glides to the next scene: the Earth spinning, the statement, the blue heap, the green heap. After that the page scrolls normally, and scrolling up steps back. The first scene plays in two parts: the logo becomes the Earth (`FORM_MS`, 1.1 s), then the Earth turns once at an even pace (`SPIN_MS`, 2.1 s); the other scenes take about 1.7–2.2 s (`msFor`). A scroll made while a scene is still moving is remembered and played next (one at most), but one flick or trackpad momentum never moves more than one scene. Off with reduced motion. The scene positions are in `stops()`.
- To stay fast, the canvas draws only when something on it moves, switches off entirely below the green section, and lowers its resolution on machines that can't hold the frame rate.
- Logos are `assets/logo-300.webp` (header), `logo-1000.webp` and `logo-2000.webp` (picked per screen), made from `assets/logo.png`. The certificate deck and policy cards show small webp copies (`*-sm.webp`); the viewer opens the full-size originals.

## The rest of the page
- **The range:** a coverflow of exactly 7 large product cards (photos in `assets/products/`), starting on CPC in the middle with 3 on each side. It advances every 3.5 s while on screen, gliding to one end and back (no loop). Hover flips a card to show its details; on touch, tap the front card. Drag, swipe, the arrows or the arrow keys browse. "Request a sample" ticks that product in the call-back form.
- **Certifications:** ISO 9001/14001 (Bureau Veritas), Three Star Export House (DGFT), EcoVadis 2025 and 2024, the two policies and the two Chemexcil awards. Clicking any certificate opens it full size (`assets/certs/`).
- **Contact:** the background is CPC blue and Green 36 ink billowing through water: a small real-time fluid simulation (`js/ink.js`), not a video. Blue pours in from the top-left, green from the top-right, and a fresh plume drops in every few seconds. It starts when the section comes into view and stops when it leaves. With reduced motion or without WebGL 2, a still frame is shown instead (`assets/ink-still.webp`). The call-back form opens the visitor's email app pre-filled (`js/callback.js`).

## The inner pages

Every page of subhasripigments.com has its own page here, each with its own look. They share the header (dropdown menu, full-screen menu on phones) and the footer.

| Page | File | What makes it different |
|---|---|---|
| Company Profile | `company-profile.html` | The team photo opens to full screen as you scroll; figures count up; the philosophy lights up word by word |
| About Us | `about-us.html` | A giant outlined 1989; the dated story (1989 → today) slides sideways as you scroll down |
| Why Subhasri? | `why-subhasri.html` | Their six reasons as cards that stack like a deck |
| Our Plants | `our-plants.html` | Dark blueprint page; drag to wipe between a blueprint view and the aerial photo |
| Lab and R&D | `lab-and-rd.html` | Graph paper, shade curves that draw in, EN 71-3 / AP 89 / RoHS stamps, a shelf of master samples that fills up |
| Policy & Certification | `policy-certification.html` | A dark hall: a gold seal counting the years since 2006, a list of the certificates and who issued them, the certificates framed under spotlights, both signed policies as readable text, award medals, and links to verify the certificates |
| Products | `products.html` | The full catalogue with a sticky index; the page takes on each product's colour |
| Colour Guide | `colour-guide.html` | All 19 grades from their colour-guide data: filter by paint / ink / plastic, use and colour index; masstone and tint drawdowns. Links like `colour-guide.html#ci=G7` open pre-filtered |
| Packaging | `packaging.html` | A 3D carton you can turn; their packaging photos; the pack types |
| Environment | `environment.html` | Effluent, gases and solid waste flowing through animated pipes to where they end up; the four by-products |
| News & Events | `news.html` | Every album, CSR story and award by year, with a year bar and filters; an archive strip |
| Gallery | `gallery.html` | 18 albums, 119 photos in a filterable wall; each opens in a full-screen viewer |
| CSR | `csr.html` | The 15 initiatives as magazine stories, filterable by focus |
| EeMiKa | `eemika.html` | Its own warm palette; the four Es open in turn; a chalkboard of school work |
| Contact Us | `contact-us.html` | A dotted world map (from the globe's land mask) with routes out of Ankleshwar; their full enquiry form |
| Careers | `careers.html` | Rising steps, a moving reel of team photos, an application form |
| Supplier | `supplier.html` | Search and tick the raw materials they buy; the ticks go into the registration form |

**Forms** (contact, careers, supplier) open the visitor's email app filled in, addressed to dhananjay.s@subhasripigments.com, like the home page's call-back form. There is no server.

### Editing the pages

The pages are built from parts. **Edit the files in `pages/`, then run:**

```bash
python3 build-pages.py
```

- `pages/<page>.html` holds each page's content, with its title, description and menu group at the top.
- `pages/_layout.html` is the frame around every page. The menu and footer are defined in `build-pages.py` (the `NAV` list); the build also refreshes the header and footer inside `index.html`.
- `pages/pagedata.py` generates the parts that come from data: the gallery albums, CSR stories, news timeline, colour-guide grades, country list and raw materials.
- Each page's own style and behaviour live in `css/pages/<page>.css` and `js/pages/<page>.js`; shared pieces in `css/pages.css`, `js/nav.js` (menu) and `js/pages.js` (count-ups, photo viewer, email forms).

**Sources.** `ref/pages/` holds what was copied from subhasripigments.com: the page text, `posts.json` (CSR and gallery posts), `colour-guide.json` and the original photos (`src-img/`). `python3 ref/pages/process.py` (run inside `ref/pages/`) turns the photos into the web copies in `assets/pages/`. The `ref/` folder is for editing only: don't upload it with the site.

## Sources
Earth imagery: NASA Visible Earth, Blue Marble (public domain; credited in the footer). Product photos, certificates, product copy, contact details and the works address come from subhasripigments.com and the certificates themselves. The pillar texts under "Why Subhasri" on the home page and the application cards were written for this site, as were the short headings on the inner pages (their text is kept, lightly tidied): review them before going live.
# subhasri-Website
