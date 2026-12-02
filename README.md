# Mukul & Shruti — Wedding Website

Static site. No build step. Three interactive invite concepts share one data file.

| File | Job |
|---|---|
| `index.html` | Concept picker with live previews |
| `shaadiflix.html` / `.css` / `.js` | SHAADIFLIX: streaming-style invite with "Who's watching?" profiles |
| `devmode.html` / `.css` / `.js` | MS Code: code-editor-style invite with a working terminal |
| `journey.html` / `.css` / `.js` | The Journey: cinematic scroll story with a moving map |
| `boarding.html` / `.css` / `.js` | Air Shaadi: boarding pass, split-flap board, passport stamps |
| `quest.html` / `.css` / `.js` | Shaadi Quest: pixel-art game with a playable level |
| `chat.html` / `.css` / `.js` | ShaadiChat: invite as a live family group chat (`?chat=main&all` shows everything) |
| `studio.html` / `.css` / `.js` | The Paint Studio: watercolor invite with a doodle easel |
| `times.html` / `.css` / `.js` | The Shaadi Times: newspaper edition with a crossword |
| `popup.html` / `.css` / `.js` | The Pop-up Book: 3D Phulkari storybook (`?flat=1` reads it flat) |
| `final.html` / `.css` / `.js` | The Mixed Doubles Final: live badminton broadcast with a playable rally |
| `stars.html` / `.css` / `.js` | Written in the Stars: night-sky constellations |
| `logos.html` / `.css` / `.js`, `lib/logos.js` | 8 more logo options with PNG / SVG downloads |
| `extras.html`, `lib/extras.js` / `.css` | Extras: scratch-to-reveal date card, "What to wear" planner (draft colours from `config.js` events), Team Bride / Team Groom badge maker. Choice is saved in localStorage `ms-team` |
| `assets/logos/` | Those 8 logos as 1200px transparent PNGs, plus `v2-*.png` |
| `lib/logo-v2.js` | The original logo redrawn in 6 looks: `MSLogoV2({ theme, animate })`. Themes: blush, sunset, royal, neon, candy, vintage |
| `lib/logo-hindi.js` | Devanagari मु + श्रु monogram with doodles and callouts: `MSLogoHindi({ theme, animate, labels })`. Themes: kesar, peacock, blush |
| `lib/scooter.js` | The two of us on a retro scooter in Hyderabad: `MSScooter({ animate, theme })`. Themes: sunset, night |
| `assets/logos/hindi-*.png`, `scooter.png` | Those two as 1200px transparent PNGs (`hindi-kesar`, `hindi-peacock`, `hindi-blush`, `scooter`) |
| `lib/logo-kw.js`, `assets/logos/kw-*.png` | Kesar Watercolor: the Blush Watercolor badge in Kesar colours and doodles. `MSLogoKW({ variant: "en" \| "hi" \| "mEsH" \| "sEmH", animate })`. Needs `lib/logo-hindi.js`. PNGs: `kw-en`, `kw-hi`, `kw-m-en-s-hi`, `kw-s-en-m-hi` (1200px, transparent) |
| `lib/bobble.js`, `assets/logos/bobble-*.png` | Cartoon bobbleheads of Mukul and Shruti on a motorbike: `MSBobble({ animate, theme })`. Themes: day (Hyderabad, Charminar), night (Seattle). `MSBobble.entries` feeds logos.html. PNGs: `bobble-day`, `bobble-night` (1200px, transparent) |
| `config.js` | All wedding details (events, story, lovetags, travel, gallery, RSVP URL) |
| `lib/logo.js` | Illustrated M & S monogram (SVG, optional labels + animation) |
| `lib/rsvp.js` | Shared RSVP form (validation, honeypot, posts to Google Sheets) |
| `lib/fx.js` | Confetti, petals, scroll reveal, countdown, calendar links |
| `lib/common.css` | Shared base + RSVP form styles |
| `assets/logo.png` | Logo, 1200px, transparent (WhatsApp DP, print) |
| `assets/logo-story.png` | Logo with handwritten labels (share card) |
| `photos/` | 18 picked photos, `-sm.jpg` = 600px versions |
| `apps-script/Code.gs` | Google Sheets RSVP receiver |
| `old-themes/` | Earlier 6 simple themes, kept for reference |

## Preview locally

```sh
python3 -m http.server 8080 --bind 127.0.0.1
# open http://127.0.0.1:8080
```

SHAADIFLIX links: `shaadiflix.html?p=pick` (profile screen), `?p=bride`, `?p=groom`, `?p=friends`.
Send each family its own link so they land on their profile.

## After choosing a concept

1. Copy the picker away: `mv index.html picker.html`.
2. Copy your concept to `index.html`, e.g. `cp journey.html index.html`.
   (SHAADIFLIX also works as-is; just link guests to `shaadiflix.html`.)

## Things to fill in `config.js`

- Event times (all are "time TBA" now).
- Story text and lovetags (drafts, please review).
- `rsvpEndpoint` (see below).

## Connect RSVP to Google Sheets

1. Create a Google Sheet, e.g. "Wedding RSVPs".
2. Extensions → Apps Script. Replace the code with `apps-script/Code.gs`. Save.
3. Deploy → New deployment → **Web app**. Execute as: **Me**. Who has access: **Anyone**.
4. Copy the Web app URL (ends in `/exec`) into `rsvpEndpoint` in `config.js`.
5. Send a test RSVP. A new "RSVPs" tab appears with a `Source` column
   (which page, and for SHAADIFLIX which profile).
   If you made the tab with an older script, add a `Source` header to column H by hand.

The form uses `no-cors`, so the page cannot read the server reply.
Check the sheet after a test RSVP to confirm it works.

## Publish on GitHub Pages (later)

1. Push these files to a repo's `main` branch.
2. Settings → Pages → Source: `main` / root.
3. Change each page's `og:image` to a full https URL so WhatsApp shows the photo.
4. Everything in the repo becomes public, including photos and venue.
