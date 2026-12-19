# Energy Nigeria Limited — marketing site

A static site with no build step, on the Claude Design system "Direction 03 Charcoal & Ochre" (ink `#16140f`, bone `#eae6dc`, ochre `#d4a24a`; olive for Farms, clay for Sports; Spectral, IBM Plex Mono and Helvetica). Open `index.html` in a browser or serve the folder with any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages).

## Pages

| File | Page |
| --- | --- |
| `index.html` | Home: the three pillars, the projects, the 3D model teaser |
| `about.html` | About and heritage (since 1968) |
| `real-estate.html`, `sports.html`, `farms.html` | Pillar pages |
| `hoop-village.html`, `energy-center.html`, `high-level.html` | Project pages |
| `partner.html` | Request the project pack, and contact |
| `energy-farms.html`, `energy-real-estate.html` | Redirects from the old page names |

## Assets

- `assets/css/site.css`: all styles (colour, type and components are set as CSS variables at the top).
- `assets/js/site.js`: shared header and footer, added to every page.
- `assets/js/energy-center-3d.js`: the Energy Center 3D massing model (three.js, vendored in `assets/vendor/three`, MIT licence). The layout follows the founders' hand sketch and is not to scale.
- `assets/brand/`: the horizon-sun mark (group in ochre, Farms in olive, Sports in clay) and lock-ups for dark and light backgrounds.
- `assets/farms/`: Farms hero art, swaying branch and furrows (from the Claude Design handoff), and four line photos from Pexels (check the licence and replace with Energy's own photos when possible).
- `assets/media/villa-reference.mp4`: royalty-free reference footage, used as the full-screen home hero and on the High Level page, captioned "What the idea looks like".
- `assets/media/energy-center-model.jpg`: a still of the 3D model.

## Before sharing outside the team

Search for `TODO` in the HTML. Still needed: leadership team, CAC registration number, office address and phone, real farm photos and figures, Hoop Village unit mix, High Level scope, and professional concept renders. Confirm the `hello@energynigeria.com` and `farms@energynigeria.com` addresses and the domain.
