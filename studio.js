/* The Paint Studio: a watercolour invitation.
 * Paper hero where the names and monogram are painted in by brush strokes ->
 * cursor watercolour blooms -> story chapters that flood from pencil sketch to
 * colour as you scroll -> paint-palette events -> swinging gallery wall ->
 * blessing easel (guest doodles) -> sketchbook RSVP -> hand-drawn map ->
 * paint-tube lovetags -> brush-numeral countdown.
 */
(function () {
  "use strict";
  const C = window.CONFIG, FX = window.MSFx;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduce = FX.reduce;

  const PAINT = { rose: "#c56b7f", sage: "#7d9a72", saffron: "#e3a43c", indigo: "#4b5a8f", ochre: "#b9773f" };
  const WASHES = [PAINT.rose, PAINT.sage, PAINT.saffron, PAINT.indigo];
  const evs = C.events.flatMap((d) => d.items.map((e) => Object.assign({ day: d.day, short: d.short }, e)));
  const cal = FX.calendarLinks(C);
  const notes = ["the first sketch", "adding colour", "a new canvas", "framed forever", "still painting"];
  const mapsQ = encodeURIComponent(C.venueName + ", " + C.venueAddress);
  const TRIPS = (C.insta && C.insta.trips) || [];
  // The scooter painting sits in the first Hyderabad chapter.
  const hydIdx = Math.max(0, C.story.findIndex((s) => /hyderabad/i.test(s.place)));
  // Same zig-zag brush path as the story canvases; drawn once per half of a diptych.
  const SWEEP = "M-40 30 L440 -10 L-40 120 L440 90 L-40 220 L440 190 L-40 320 L440 290 L-40 420 L440 390 L-40 520 L440 490 L-20 560";

  // ---------- Shared SVG filters (watercolour bleed, rough edges, pencil, painterly) ----------
  const defs = `<svg class="ps-defs" aria-hidden="true" focusable="false" width="0" height="0">
    <filter id="ps-bleed" x="-15%" y="-25%" width="130%" height="150%">
      <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="7" result="t"/>
      <feDisplacementMap in="SourceGraphic" in2="t" scale="5" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feGaussianBlur in="d" stdDeviation=".6" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="d"/></feMerge>
    </filter>
    <filter id="ps-wash" x="-30%" y="-30%" width="160%" height="160%">
      <feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="4" seed="3" result="t"/>
      <feDisplacementMap in="SourceGraphic" in2="t" scale="44" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feGaussianBlur in="d" stdDeviation="5"/>
    </filter>
    <filter id="ps-rough" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="3" seed="11" result="t"/>
      <feDisplacementMap in="SourceGraphic" in2="t" scale="34" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="ps-ink" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="2" result="t"/>
      <feDisplacementMap in="SourceGraphic" in2="t" scale="2.2" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="ps-pencil" color-interpolation-filters="sRGB">
      <feColorMatrix type="saturate" values="0" result="g"/>
      <feConvolveMatrix in="g" order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" result="e"/>
      <feComponentTransfer in="e" result="ei"><feFuncR type="linear" slope="-3.2" intercept="1.05"/><feFuncG type="linear" slope="-3.2" intercept="1.05"/><feFuncB type="linear" slope="-3.2" intercept="1.05"/></feComponentTransfer>
      <feComponentTransfer in="g" result="tone"><feFuncR type="linear" slope=".32" intercept=".7"/><feFuncG type="linear" slope=".32" intercept=".69"/><feFuncB type="linear" slope=".32" intercept=".66"/></feComponentTransfer>
      <feBlend in="ei" in2="tone" mode="multiply"/>
    </filter>
    <filter id="ps-painterly" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="5" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feComponentTransfer in="d" result="p">
        <feFuncR type="discrete" tableValues="0 .18 .34 .5 .64 .78 .9 1"/>
        <feFuncG type="discrete" tableValues="0 .18 .34 .5 .64 .78 .9 1"/>
        <feFuncB type="discrete" tableValues="0 .18 .34 .5 .64 .78 .9 1"/>
      </feComponentTransfer>
      <feComposite in="p" in2="d" operator="arithmetic" k2=".55" k3=".45" result="m"/>
      <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="9" result="w"/>
      <feColorMatrix in="w" type="matrix" values="0 0 0 0 1  0 0 0 0 .96  0 0 0 0 .88  .6 0 0 0 -.15" result="wash"/>
      <feBlend in="m" in2="wash" mode="multiply"/>
    </filter>
  </svg>`;

  // ---------- Hero art ----------
  const brushPaths = [
    "M-30 60 C 140 10, 340 20, 530 80", "M-40 150 C 160 100, 340 110, 540 170", "M-40 240 C 150 190, 350 200, 540 250",
    "M-40 330 C 150 280, 340 290, 540 345", "M-30 420 C 160 370, 330 390, 530 440", "M10 500 C 180 460, 320 470, 500 510"
  ];
  const heroArt = `
    <svg class="ps-logo-svg" viewBox="0 0 500 500" role="img" aria-label="Mukul and Shruti monogram, painted in watercolour">
      <defs>
        <mask id="ps-logo-mask" maskUnits="userSpaceOnUse" x="-20" y="-20" width="540" height="540">
          <g filter="url(#ps-rough)">${brushPaths.map((d, i) => `<path class="ps-mstroke" style="--i:${i}" d="${d}" pathLength="1"/>`).join("")}</g>
        </mask>
      </defs>
      <g class="ps-logo-wash" filter="url(#ps-wash)" aria-hidden="true">
        <circle cx="200" cy="230" r="170" fill="${PAINT.rose}" opacity=".22"/>
        <circle cx="320" cy="290" r="150" fill="${PAINT.sage}" opacity=".22"/>
        <circle cx="270" cy="170" r="110" fill="${PAINT.saffron}" opacity=".2"/>
      </g>
      <g mask="url(#ps-logo-mask)" class="ps-logo-in">${window.MSLogo({ labels: false, animate: false })}</g>
    </svg>`;

  const names = `
    <h1 id="ps-title" class="ps-h1"><span class="sr-only">${esc(C.groom)} &amp; ${esc(C.bride)}</span>
    <svg class="ps-names" viewBox="0 0 640 400" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ps-gm" x1="0" x2="1"><stop offset="0" stop-color="#8f2e48"/><stop offset="1" stop-color="#b5546a"/></linearGradient>
        <linearGradient id="ps-gs" x1="0" x2="1"><stop offset="0" stop-color="#3f5f45"/><stop offset="1" stop-color="#3d4a7a"/></linearGradient>
        <linearGradient id="ps-gsw" x1="0" x2="1"><stop offset="0" stop-color="${PAINT.rose}"/><stop offset=".5" stop-color="${PAINT.saffron}"/><stop offset="1" stop-color="${PAINT.sage}"/></linearGradient>
      </defs>
      <path class="ps-swash" d="M60 214 C 200 170, 420 250, 600 196" pathLength="1" filter="url(#ps-bleed)"/>
      <g filter="url(#ps-bleed)" aria-hidden="true">
        <text class="ps-nm ps-nm1" x="40" y="150" fill="url(#ps-gm)" stroke="#8f2e48">${esc(C.groom)}</text>
        <text class="ps-amp" x="330" y="250" text-anchor="middle">&amp;</text>
        <text class="ps-nm ps-nm2" x="600" y="360" text-anchor="end" fill="url(#ps-gs)" stroke="#3f5f45">${esc(C.bride)}</text>
      </g>
    </svg></h1>`;

  // ---------- Hand-drawn map ----------
  const mapArt = `
    <svg class="ps-map-svg" viewBox="0 0 600 430" role="img" aria-label="Hand-drawn sketch map: ${esc(C.venueName)} sits on the Delhi to Jaipur highway, between Delhi and Jaipur">
      <rect x="8" y="8" width="584" height="414" rx="18" fill="none" stroke="#c9b28f" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>
      <g filter="url(#ps-wash)" aria-hidden="true">
        <ellipse cx="470" cy="90" rx="110" ry="60" fill="${PAINT.indigo}" opacity=".12"/>
        <ellipse cx="270" cy="270" rx="120" ry="80" fill="${PAINT.sage}" opacity=".2"/>
        <ellipse cx="110" cy="360" rx="100" ry="50" fill="${PAINT.saffron}" opacity=".18"/>
      </g>
      <g class="ps-map-ink" filter="url(#ps-ink)" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path class="ps-road" d="M500 70 C 470 110, 440 120, 430 140 S 360 200, 320 225 S 270 262, 252 282 S 170 330, 150 350 S 100 375, 90 385" pathLength="1"/>
        <path class="ps-road2" d="M500 70 C 470 110, 440 120, 430 140 S 360 200, 320 225 S 270 262, 252 282 S 170 330, 150 350 S 100 375, 90 385"/>
        <path d="M60 190 q30 -20 60 0 t60 0" stroke="${PAINT.sage}" stroke-width="2"/>
        <path d="M400 330 q20 -12 40 0 t40 0 t40 0" stroke="${PAINT.indigo}" stroke-width="2" opacity=".6"/>
      </g>
      <g class="ps-map-lbl">
        <circle cx="500" cy="70" r="7" fill="${PAINT.indigo}"/><text x="514" y="64">Delhi</text><text x="514" y="88" class="sm">✈ DEL</text>
        <circle cx="430" cy="140" r="5" fill="#8a7a68"/><text x="444" y="146" class="sm">Gurugram</text>
        <circle cx="320" cy="225" r="5" fill="#8a7a68"/><text x="334" y="230" class="sm">Rewari side</text>
        <circle cx="90" cy="385" r="7" fill="${PAINT.saffron}"/><text x="108" y="410" class="sm">Jaipur ✈ JAI</text>
        <text x="362" y="166" class="road" text-anchor="middle" transform="rotate(-38 362 166)">NH-48 · Delhi–Jaipur Expy</text>
        <g transform="translate(252 282)"><g class="ps-pin">
          <path d="M0 0 C -16 -22, -24 -34, -24 -44 a 12 12 0 0 1 24 -6 a 12 12 0 0 1 24 6 c 0 10 -8 22 -24 44z" fill="#b13d5a" stroke="#6b1f33" stroke-width="2"/>
        </g></g>
        <text x="284" y="294" class="venue">${esc(C.venueName)}</text>
      </g>
      <g transform="translate(70 80)" class="ps-compass" aria-hidden="true">
        <circle r="26" fill="none" stroke="#8a7a68" stroke-width="1.5"/><path d="M0 -34 L6 0 L0 34 L-6 0Z" fill="#8a7a68" opacity=".8"/>
        <text y="-40" text-anchor="middle">N</text>
      </g>
      <text x="580" y="412" text-anchor="end" class="sm muted">not to scale · painted with love</text>
    </svg>`;

  // ---------- Page ----------
  document.body.insertAdjacentHTML("afterbegin", defs + `
  <header class="ps-top">
    <a class="ps-brand" href="#ps-main" aria-label="Back to top"><span>${esc(C.groom[0])}</span><i aria-hidden="true">&amp;</i><span>${esc(C.bride[0])}</span></a>
    <nav aria-label="Sections"><ul>
      <li><a href="#wet">Scratch</a></li><li><a href="#story">Story</a></li>${TRIPS.length ? `<li><a href="#views">Two views</a></li>` : ""}<li><a href="#palette">Events</a></li><li><a href="#wear">What to wear</a></li><li><a href="#gallery">Gallery</a></li>
      <li><a href="#easel">Easel</a></li><li><a href="#venue">Venue</a></li><li><a href="#colour">Your colour</a></li><li><a class="ps-nav-rsvp" href="#rsvp">RSVP</a></li>
    </ul></nav>
  </header>`);

  $("#ps-main").innerHTML = `
  <section class="ps-hero" aria-labelledby="ps-title">
    <div class="ps-hero-wash" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="ps-hero-art">${heroArt}</div>
    <div class="ps-hero-copy">
      <p class="ps-ganesh" lang="hi">॥ श्री गणेशाय नमः ॥</p>
      <p class="ps-kick">Two painters, one canvas</p>
      ${names}
      <p class="ps-sub">invite you to the opening of their<br><em>forever exhibition</em></p>
      <p class="ps-date">${esc(C.dateText)}</p>
      <p class="ps-place">${esc(C.venueName)}</p>
      <div class="ps-cta"><a class="ps-btn" href="#rsvp">RSVP by ${esc(C.rsvpBy)}</a><a class="ps-btn ghost" href="#story">Walk the studio <span aria-hidden="true">↓</span></a></div>
    </div>
    <p class="ps-hint" aria-hidden="true">move your brush ✎</p>
  </section>

  <section class="ps-count" aria-labelledby="cd-h">
    <h2 id="cd-h" class="ps-kick">Until the final brushstroke</h2>
    <div class="ps-cd" role="timer" aria-live="off" aria-describedby="cd-desc">
      ${["days", "hours", "minutes", "seconds"].map((u, i) => `<div class="ps-num" style="--c:${WASHES[i]}"><b data-u="${u}">–</b><span>${u}</span></div>`).join("")}
    </div>
    <p id="cd-desc" class="sr-only">Countdown to the wedding on ${esc(C.dateText)}.</p>
  </section>

  <section class="ps-sec ps-x ps-x-wet" id="wet" aria-labelledby="wet-h">
    <p class="ps-kick">Fresh off the easel</p>
    <h2 id="wet-h" class="ps-h">Scratch the wet paint</h2>
    <p class="ps-note">We painted over the big day. Rub the gold wash away to see what's underneath.</p>
    <div class="ps-x-card"><span class="ps-tape" aria-hidden="true"></span><div id="ps-x-scratch"></div></div>
  </section>

  <section class="ps-sec ps-story" id="story" aria-labelledby="st-h">
    <p class="ps-kick">Sketchbook</p>
    <h2 id="st-h" class="ps-h">From pencil sketch to painting</h2>
    <p class="ps-note">Every love story starts as a rough sketch. Scroll, and watch ours fill with colour.</p>
    ${C.story.map((s, i) => `<article class="ps-ch${i % 2 ? " flip" : ""}" style="--c:${WASHES[i % 4]}">
      <figure class="ps-canvas">
        <svg viewBox="0 0 400 500" role="img" aria-label="${esc(s.title)}: photo of Mukul and Shruti, painted from a sketch">
          <defs><mask id="ps-cm${i}" maskUnits="userSpaceOnUse" x="-60" y="-60" width="520" height="620">
            <path class="ps-cstroke" filter="url(#ps-rough)" pathLength="1"
              d="M-40 30 L440 -10 L-40 120 L440 90 L-40 220 L440 190 L-40 320 L440 290 L-40 420 L440 390 L-40 520 L440 490 L-20 560"/>
          </mask></defs>
          <image class="ps-sketch" href="photos/${esc(s.photo)}.jpg" width="400" height="500" preserveAspectRatio="xMidYMid slice" filter="url(#ps-pencil)"/>
          <image href="photos/${esc(s.photo)}.jpg" width="400" height="500" preserveAspectRatio="xMidYMid slice" mask="url(#ps-cm${i})"/>
        </svg>
        <span class="ps-tape" aria-hidden="true"></span>
      </figure>
      <div class="ps-cap">
        <p class="ps-season">${esc(s.season)} · ${esc(s.place)}</p>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.text)}</p>
        <p class="ps-margin" aria-hidden="true">~ ${esc(notes[i % notes.length])}</p>
        ${i === hydIdx && window.MSScooter ? `<figure class="ps-scoot"><div class="ps-scoot-art">${window.MSScooter({ animate: true })}</div>
          <figcaption>~ our first ride, still wet on the page</figcaption></figure>` : ""}
      </div>
    </article>`).join("")}
  </section>

${TRIPS.length ? `
  <section class="ps-sec ps-views" id="views" aria-labelledby="vw-h">
    <p class="ps-kick">Diptychs</p>
    <h2 id="vw-h" class="ps-h">Two painters, one view</h2>
    <p class="ps-note">Wherever we go, we take turns behind the camera. Her canvas fills with colour first, then his.</p>
    <ul class="ps-dips">${TRIPS.map((t, i) => `<li class="ps-dip" style="--c:${WASHES[i % 4]};--r:${[-1.1, .9, -.7, 1.2][i % 4]}deg">
      <figure>
        <div class="ps-dip-board">
          <svg viewBox="0 0 820 500" role="img" aria-label="Diptych at ${esc(t.place)}, ${esc(t.region)}: ${esc(C.bride)} on the left and ${esc(C.groom)} on the right, painted in from a pencil sketch">
            <defs>
              <mask id="ps-dm${i}s" maskUnits="userSpaceOnUse" x="-60" y="-60" width="520" height="620"><path class="ps-cstroke ps-dstroke" filter="url(#ps-rough)" pathLength="1" d="${SWEEP}"/></mask>
              <mask id="ps-dm${i}m" maskUnits="userSpaceOnUse" x="360" y="-60" width="520" height="620"><path class="ps-cstroke ps-dstroke" filter="url(#ps-rough)" pathLength="1" transform="translate(420 0)" d="${SWEEP}"/></mask>
            </defs>
            <g class="ps-dip-l"><image class="ps-sketch" data-href="photos/${esc(t.s)}-sm.jpg" width="400" height="500" preserveAspectRatio="xMidYMid slice" filter="url(#ps-pencil)"/>
              <image data-href="photos/${esc(t.s)}-sm.jpg" width="400" height="500" preserveAspectRatio="xMidYMid slice" mask="url(#ps-dm${i}s)"/></g>
            <g class="ps-dip-r"><image class="ps-sketch" data-href="photos/${esc(t.m)}-sm.jpg" x="420" width="400" height="500" preserveAspectRatio="xMidYMid slice" filter="url(#ps-pencil)"/>
              <image data-href="photos/${esc(t.m)}-sm.jpg" x="420" width="400" height="500" preserveAspectRatio="xMidYMid slice" mask="url(#ps-dm${i}m)"/></g>
          </svg>
          <span class="ps-tape" aria-hidden="true"></span>
          <span class="ps-dip-who" aria-hidden="true"><span>${esc(C.bride)}</span><span>${esc(C.groom)}</span></span>
        </div>
        <figcaption><span class="ps-dip-place">${esc(t.place)}</span><span class="ps-dip-region">${esc(t.region)}</span></figcaption>
      </figure>
    </li>`).join("")}</ul>
  </section>` : ""}

  <section class="ps-sec ps-events" id="palette" aria-labelledby="ev-h">
    <p class="ps-kick">The Palette</p>
    <h2 id="ev-h" class="ps-h">${evs.length} colours, ${C.events.length} days</h2>
    <p class="ps-note">Every ritual has its own colour. Pick a paint to dip the brush and paint its card.</p>
    <div class="ps-ev-wrap">
      <div class="ps-palette" id="ps-palette">
        <span class="ps-thumb" aria-hidden="true"></span>
        ${C.events.map((d, di) => `<div class="ps-day-row" role="group" aria-label="${esc(d.day)}">
          <p class="ps-day">${esc(d.short)}</p>
          <div class="ps-wells">${d.items.map((e) => `<button type="button" class="ps-well" data-id="${esc(e.id)}" aria-pressed="false" aria-controls="ps-evcard"
            style="--a:${esc(e.colors[0])};--b:${esc(e.colors[1])}">
            <svg viewBox="0 0 100 90" aria-hidden="true" focusable="false">
              <defs><radialGradient id="ps-g-${esc(e.id)}" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="${esc(e.colors[0])}"/><stop offset=".55" stop-color="${esc(e.colors[0])}"/><stop offset="1" stop-color="${esc(e.colors[1])}"/></radialGradient></defs>
              <ellipse cx="50" cy="47" rx="44" ry="38" fill="#f1e8db" stroke="#d8c8b0"/>
              <path filter="url(#ps-bleed)" fill="url(#ps-g-${esc(e.id)})" d="M50 18 C 72 16, 86 30, 82 48 C 79 66, 64 74, 48 73 C 30 72, 16 62, 18 45 C 20 28, 32 19, 50 18 Z"/>
              <ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity=".45"/>
            </svg>
            <span class="ps-well-n">${esc(e.name)}</span><span class="sr-only">, ${esc(d.short)}</span>
          </button>`).join("")}</div>
        </div>`).join("")}
        <svg class="ps-brush" id="ps-brush" viewBox="0 0 40 200" aria-hidden="true" focusable="false">
          <path d="M18 4 Q20 0 22 4 L24 130 L16 130Z" fill="#7a4b33"/>
          <rect x="13" y="128" width="14" height="24" rx="3" fill="#c9a24a"/>
          <path id="ps-tip" d="M13 150 L27 150 C 30 162, 30 184, 20 198 C 10 184, 10 162, 13 150Z" fill="#3a2a24"/>
        </svg>
      </div>
      <article class="ps-evcard" id="ps-evcard" aria-live="polite">
        <div class="ps-evpaint" aria-hidden="true"></div>
        <div class="ps-evbody"></div>
      </article>
    </div>
    <div class="ps-cal"><a class="ps-btn" target="_blank" rel="noopener" href="${cal.google}">Add to Google Calendar</a><button type="button" class="ps-btn ghost" id="ps-ics">Apple / Outlook (.ics)</button></div>
  </section>

  <section class="ps-sec ps-x" id="wear" aria-labelledby="wear-h">
    <p class="ps-kick">Mix your colours</p>
    <h2 id="wear-h" class="ps-h">Palette for each day</h2>
    <p class="ps-note">Every ritual gets its own paints. Pick a day to see the swatches, and a few outfit ideas to wear them in.</p>
    <div class="ps-x-card"><div id="ps-x-dress"></div></div>
  </section>

  <section class="ps-sec ps-gallery" id="gallery" aria-labelledby="ga-h">
    <p class="ps-kick">The Exhibition</p>
    <h2 id="ga-h" class="ps-h">A wall of us</h2>
    <p class="ps-note">Each photo, painted. Open a frame to see the original.</p>
    <ul class="ps-wall">${C.gallery.map((g, i) => `<li class="ps-frame" style="--r:${[-2.5, 1.8, -1.2, 2.6, -1.8, 1.2, -2.2, 1.6][i % 8]}deg;--d:${(i % 4) * .12}s">
      <button type="button" class="ps-frame-btn" data-i="${i}" aria-label="Open painting: ${esc(g.alt)}">
        <img src="photos/${esc(g.id)}-sm.jpg" alt="" loading="lazy" decoding="async">
      </button>
    </li>`).join("")}</ul>
  </section>

  <section class="ps-sec ps-easel-sec" id="easel" aria-labelledby="ea-h">
    <p class="ps-kick">Leave your blessing</p>
    <h2 id="ea-h" class="ps-h">The guest easel</h2>
    <p class="ps-note">We paint together, so paint something for us. A heart, a mandap, a doodle of your face. Download it and send it to us, or keep it.</p>
    <div class="ps-easel">
      <div class="ps-board">
        <canvas id="ps-draw" width="900" height="600" tabindex="0" aria-label="Blessing drawing canvas. Draw with a mouse, finger or stylus. With the keyboard, use arrow keys to paint, hold Shift for longer strokes, and press Space to lift or lower the brush." aria-describedby="ps-draw-help"></canvas>
        <canvas id="ps-wet" width="900" height="600" aria-hidden="true"></canvas>
        <span class="ps-kcursor" id="ps-kcur" aria-hidden="true" hidden></span>
      </div>
      <div class="ps-legs" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="ps-tools" role="toolbar" aria-label="Drawing tools" aria-controls="ps-draw">
        <div class="ps-swatches" role="group" aria-label="Paint colour">${[["Rose", "#c0506b"], ["Sage", "#5f8a5a"], ["Saffron", "#e39a2a"], ["Indigo", "#3d4f94"], ["Ink", "#3a2a24"]]
          .map(([n, c], i) => `<button type="button" class="ps-sw" data-c="${c}" style="--c:${c}" aria-pressed="${i === 0}" aria-label="${n}"></button>`).join("")}</div>
        <label class="ps-size">Brush <input type="range" id="ps-size" min="4" max="48" value="16"></label>
        <button type="button" class="ps-tool" id="ps-erase" aria-pressed="false">Eraser</button>
        <button type="button" class="ps-tool" id="ps-heart">Stamp a heart</button>
        <button type="button" class="ps-tool" id="ps-clear">Clear</button>
        <button type="button" class="ps-btn" id="ps-dl">Download my drawing</button>
      </div>
      <p id="ps-draw-help" class="ps-help">Text alternative: this is a free drawing space for guests. It is optional and nothing you draw is uploaded. Write your blessing in words in the RSVP below.</p>
      <p class="ps-status" id="ps-draw-status" role="status" aria-live="polite"></p>
    </div>
  </section>

  <section class="ps-sec ps-venue" id="venue" aria-labelledby="ve-h">
    <p class="ps-kick">Where</p>
    <h2 id="ve-h" class="ps-h">${esc(C.venueName)}</h2>
    <address>${esc(C.venueAddress)}</address>
    <div class="ps-venue-grid">
      <figure class="ps-mapcard">${mapArt}
        <figcaption><a class="ps-btn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&amp;destination=${mapsQ}">Get directions →</a>
          <button type="button" class="ps-btn ghost" id="ps-realmap" aria-expanded="false" aria-controls="ps-realmap-box">Show the real map</button></figcaption>
        <div id="ps-realmap-box" hidden></div>
      </figure>
      <ul class="ps-travel">${C.travel.map((t, i) => `<li style="--c:${WASHES[i % 4]}"><span class="ps-ti" aria-hidden="true">${esc(t.icon)}</span><div><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></div></li>`).join("")}</ul>
    </div>
  </section>

  <section class="ps-sec ps-tubes-sec" aria-labelledby="tg-h">
    <p class="ps-kick">Lovetags</p>
    <h2 id="tg-h" class="ps-h">Squeeze a hashtag</h2>
    <p class="ps-note">Tap a tube to copy its tag for your photos.</p>
    <ul class="ps-tubes">${C.lovetags.map((t, i) => `<li style="--c:${[PAINT.rose, PAINT.sage, PAINT.saffron, PAINT.indigo, PAINT.ochre][i % 5]}">
      <button type="button" class="ps-tube" data-tag="${esc(t.tag)}" aria-label="Copy ${esc(t.tag)}">
        <span class="ps-tube-cap" aria-hidden="true"></span><span class="ps-tube-body"><b>${esc(t.tag)}</b><small aria-hidden="true">Artist grade · no. ${String(i + 1).padStart(2, "0")}</small></span><span class="ps-tube-end" aria-hidden="true"></span>
      </button>
      <p>${esc(t.why)}</p>
    </li>`).join("")}</ul>
    <p class="ps-status" id="ps-tag-msg" role="status" aria-live="polite"></p>
  </section>

  <section class="ps-sec ps-x" id="colour" aria-labelledby="col-h">
    <p class="ps-kick">Before you sign the sketchbook</p>
    <h2 id="col-h" class="ps-h">Sign your colour</h2>
    <p class="ps-note">Bride's side, groom's side, or both? Pick your paint, sign your name and keep the badge.</p>
    <div class="ps-x-card"><div id="ps-x-badge"></div></div>
  </section>

  <section class="ps-sec ps-rsvp" id="rsvp" aria-labelledby="rs-h">
    <div class="ps-book">
      <div class="ps-rings" aria-hidden="true"></div>
      <div class="ps-page">
        <p class="ps-kick">RSVP</p>
        <h2 id="rs-h" class="ps-h">Sign our sketchbook</h2>
        <p class="ps-note">Kindly reply by <b>${esc(C.rsvpBy)}</b>.</p>
        <div id="ps-form"></div>
      </div>
      <svg class="ps-splash" id="ps-splash" viewBox="0 0 600 600" aria-hidden="true" focusable="false"><g filter="url(#ps-wash)">
        ${[[300, 300, 170, PAINT.rose], [190, 220, 110, PAINT.saffron], [420, 240, 120, PAINT.sage], [250, 430, 110, PAINT.indigo], [430, 420, 90, PAINT.rose]]
          .map(([x, y, r, c], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" style="--i:${i}"/>`).join("")}
      </g></svg>
    </div>
  </section>`;

  document.body.insertAdjacentHTML("beforeend", `
  <footer class="ps-foot">
    <div class="ps-foot-logo">${window.MSLogo()}</div>
    <p lang="hi">आपकी उपस्थिति हमारा सौभाग्य</p>
    <p class="ps-small">${esc(C.groomFull)} &amp; ${esc(C.brideFull)} · ${esc(C.dateText)} · ${esc(C.lovetags[0] ? C.lovetags[0].tag : "")}</p>
  </footer>
  <dialog class="ps-lb" id="ps-lb" aria-labelledby="ps-lb-cap">
    <figure>
      <img id="ps-lb-img" src="" alt="">
      <figcaption id="ps-lb-cap"></figcaption>
    </figure>
    <div class="ps-lb-bar">
      <button type="button" class="ps-tool" id="ps-lb-prev" aria-label="Previous painting">←</button>
      <button type="button" class="ps-tool" id="ps-lb-mode" aria-pressed="false">See it painted</button>
      <button type="button" class="ps-tool" id="ps-lb-next" aria-label="Next painting">→</button>
      <button type="button" class="ps-tool" id="ps-lb-close">Close</button>
    </div>
  </dialog>`);

  if (reduce) document.body.classList.add("ps-still");

  // ---------- Extras: wet-paint scratch card, palette per day, sign your colour ----------
  if (window.MSExtras) {
    window.MSExtras.scratch($("#ps-x-scratch"), { title: false });
    window.MSExtras.dressPlanner($("#ps-x-dress"), { title: false });
    window.MSExtras.badges($("#ps-x-badge"), { title: false });
  }

  // ---------- Cursor watercolour blooms (desktop, fine pointer only) ----------
  (function blooms() {
    if (reduce || !matchMedia("(pointer: fine) and (hover: hover)").matches) return;
    const c = document.createElement("canvas");
    c.className = "ps-bloom"; c.setAttribute("aria-hidden", "true");
    document.body.prepend(c);
    const ctx = c.getContext("2d");
    const fit = () => { const d = Math.min(2, devicePixelRatio || 1); c.width = innerWidth * d; c.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    fit(); addEventListener("resize", fit);
    const cols = [[197, 107, 127], [125, 154, 114], [227, 164, 60], [75, 90, 143]];
    const B = []; let last = 0, lx = -99, ly = -99, running = false;
    function draw(now) {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (let i = B.length - 1; i >= 0; i--) {
        const b = B[i], t = (now - b.t0) / 1600;
        if (t >= 1) { B.splice(i, 1); continue; }
        const r = b.r * (1 + Math.sqrt(t) * 1.8), a = .3 * (1 - t);
        const [R, G, Bl] = b.c;
        ctx.beginPath();
        for (let k = 0; k <= 12; k++) {
          const ang = k / 12 * Math.PI * 2, rr = r * b.w[k % 12];
          const x = b.x + Math.cos(ang) * rr, y = b.y + Math.sin(ang) * rr;
          k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, r);
        g.addColorStop(0, `rgba(${R},${G},${Bl},${a * .45})`);
        g.addColorStop(.75, `rgba(${R},${G},${Bl},${a * .6})`);
        g.addColorStop(.95, `rgba(${R},${G},${Bl},${a})`);
        g.addColorStop(1, `rgba(${R},${G},${Bl},0)`);
        ctx.fillStyle = g; ctx.fill();
      }
      if (B.length) requestAnimationFrame(draw); else running = false;
    }
    let ci = 0;
    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const now = performance.now();
      if (now - last < 55 || Math.hypot(e.clientX - lx, e.clientY - ly) < 22) return;
      last = now; lx = e.clientX; ly = e.clientY;
      if (B.length > 36) B.shift();
      B.push({ x: lx, y: ly, r: 10 + Math.random() * 14, t0: now, c: cols[(ci++ >> 3) % cols.length], w: Array.from({ length: 12 }, () => .8 + Math.random() * .35) });
      if (!running) { running = true; requestAnimationFrame(draw); }
    }, { passive: true });
  })();

  // ---------- Story: sketch floods with colour on scroll ----------
  const chapters = $$(".ps-ch");
  const cstrokes = chapters.map((ch) => $(".ps-cstroke", ch));
  const dips = $$(".ps-dip").map((el) => { const [s, m] = $$(".ps-dstroke", el); return { el, board: $(".ps-dip-board", el), s, m }; });
  // SVG <image> has no loading="lazy", so attach the photos as each diptych nears the viewport.
  const loadDip = (el) => $$("image[data-href]", el).forEach((im) => { im.setAttribute("href", im.dataset.href); im.removeAttribute("data-href"); });
  if ("IntersectionObserver" in window) {
    const dio = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { loadDip(x.target); dio.unobserve(x.target); } }), { rootMargin: "600px 0px" });
    dips.forEach((d) => dio.observe(d.el));
  } else dips.forEach((d) => loadDip(d.el));
  function onScroll() {
    const vh = innerHeight;
    chapters.forEach((ch, i) => {
      const r = $(".ps-canvas", ch).getBoundingClientRect();
      const p = reduce ? 1 : clamp((vh * .95 - r.top) / (vh * .7), 0, 1);
      cstrokes[i].style.strokeDashoffset = (1 - p).toFixed(3);
      ch.classList.toggle("painted", p > .98);
    });
    // Diptychs: her half paints in over the first ~60% of the scroll, his over the last ~60%.
    dips.forEach((d) => {
      const r = d.board.getBoundingClientRect();
      const p = reduce ? 1 : clamp((vh * .95 - r.top) / (vh * .75), 0, 1);
      d.s.style.strokeDashoffset = (1 - clamp(p / .6, 0, 1)).toFixed(3);
      d.m.style.strokeDashoffset = (1 - clamp((p - .4) / .6, 0, 1)).toFixed(3);
      d.el.classList.toggle("painted", p > .98);
    });
    $(".ps-top").classList.toggle("solid", scrollY > 40);
  }
  let ticking = false;
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { onScroll(); ticking = false; }); } }, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  // ---------- Palette events ----------
  const card = $("#ps-evcard"), body = $(".ps-evbody", card);
  const brush = $("#ps-brush"), tip = $("#ps-tip"), palette = $("#ps-palette");
  let brushAnim = null;
  function showEvent(id, animate) {
    const e = evs.find((x) => x.id === id); if (!e) return;
    $$(".ps-well").forEach((w) => w.setAttribute("aria-pressed", String(w.dataset.id === id)));
    card.style.setProperty("--a", e.colors[0]); card.style.setProperty("--b", e.colors[1]);
    const render = () => {
      body.innerHTML = `<p class="ps-ev-day">${esc(e.day)}</p>
        <h3><span aria-hidden="true">${esc(e.icon)}</span> ${esc(e.name)} <span lang="hi">${esc(e.hindi)}</span></h3>
        <p class="ps-ev-time">${esc(e.time)}</p>
        <p class="ps-ev-note">${esc(e.note)}</p>
        <p class="ps-ev-dress"><i aria-hidden="true"></i>Dress colour: <b>${esc(e.dress)}</b></p>`;
      card.classList.remove("wet"); void card.offsetWidth; card.classList.add("wet");
    };
    tip.setAttribute("fill", e.colors[0]);
    if (!animate || reduce) { render(); return; }
    const w = $(`.ps-well[data-id="${CSS.escape(id)}"]`).getBoundingClientRect(), pr = palette.getBoundingClientRect();
    // brush is drawn 32x160 with the tip at its bottom centre
    const x = w.left + w.width / 2 - pr.left - 16, y = w.top + w.width * .42 - pr.top - 158;
    if (brushAnim) brushAnim.cancel();
    brush.classList.add("live");
    brushAnim = brush.animate([
      { transform: `translate(${pr.width - 60}px, -40px) rotate(28deg)`, opacity: 0 },
      { transform: `translate(${x}px, ${y - 40}px) rotate(12deg)`, opacity: 1, offset: .4 },
      { transform: `translate(${x}px, ${y}px) rotate(0deg)`, opacity: 1, offset: .55 },
      { transform: `translate(${x + 6}px, ${y - 4}px) rotate(-8deg)`, opacity: 1, offset: .7 },
      { transform: `translate(${pr.width + 40}px, ${y - 120}px) rotate(-30deg)`, opacity: 0 }
    ], { duration: 1100, easing: "ease-in-out" });
    brushAnim.onfinish = () => brush.classList.remove("live");
    setTimeout(render, 620);
  }
  $$(".ps-well").forEach((w) => w.addEventListener("click", () => showEvent(w.dataset.id, true)));
  if (evs[0]) showEvent(evs[0].id, false);
  $("#ps-ics").addEventListener("click", cal.ics);

  // ---------- Gallery wall + lightbox ----------
  $$(".ps-frame img").forEach((img) => {
    const mark = () => { if (img.naturalWidth > img.naturalHeight) img.closest(".ps-frame").classList.add("wide"); };
    img.complete ? mark() : img.addEventListener("load", mark);
  });
  const lb = $("#ps-lb"), lbImg = $("#ps-lb-img"), lbCap = $("#ps-lb-cap"), lbMode = $("#ps-lb-mode");
  let gi = 0, opener = null;
  function lbShow(i) {
    gi = (i + C.gallery.length) % C.gallery.length;
    const g = C.gallery[gi];
    lbImg.src = `photos/${g.id}.jpg`; lbImg.alt = g.alt;
    lbCap.textContent = `${g.alt} · ${gi + 1} of ${C.gallery.length}`;
  }
  $$(".ps-frame-btn").forEach((b) => b.addEventListener("click", () => {
    opener = b; lbShow(+b.dataset.i);
    if (lb.showModal) lb.showModal(); else lb.setAttribute("open", "");
    $("#ps-lb-close").focus();
  }));
  const lbClose = () => { if (lb.open) lb.close(); };
  lb.addEventListener("close", () => { if (opener) opener.focus(); });
  lb.addEventListener("click", (e) => { if (e.target === lb) lbClose(); });
  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") lbShow(gi + 1);
    else if (e.key === "ArrowLeft") lbShow(gi - 1);
  });
  $("#ps-lb-prev").addEventListener("click", () => lbShow(gi - 1));
  $("#ps-lb-next").addEventListener("click", () => lbShow(gi + 1));
  $("#ps-lb-close").addEventListener("click", lbClose);
  lbMode.addEventListener("click", () => {
    const on = lbImg.classList.toggle("painted");
    lbMode.setAttribute("aria-pressed", String(on));
    lbMode.textContent = on ? "See the photo" : "See it painted";
  });

  // ---------- Blessing easel ----------
  (function easel() {
    const cv = $("#ps-draw"), wet = $("#ps-wet"), ctx = cv.getContext("2d"), wctx = wet.getContext("2d");
    const status = $("#ps-draw-status"), size = $("#ps-size"), eraseBtn = $("#ps-erase"), kcur = $("#ps-kcur");
    const PAPER = "#fbf6ec", W = cv.width, H = cv.height;
    let color = "#c0506b", erasing = false, drawing = false, lastPt = null, dirty = false;
    function blank() {
      ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
      ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
      // faint deckled wash in the corner so the empty canvas feels like paper
      const g = ctx.createRadialGradient(W * .85, H * .15, 10, W * .85, H * .15, 260);
      g.addColorStop(0, "rgba(227,164,60,.10)"); g.addColorStop(1, "rgba(227,164,60,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "rgba(122,90,70,.28)"; ctx.font = "500 30px Caveat, cursive"; ctx.textAlign = "left";
      ctx.fillText(`for ${C.groom} & ${C.bride} ✿`, 26, H - 26);
      dirty = false;
    }
    blank();
    if (document.fonts) document.fonts.ready.then(() => { if (!dirty) blank(); });
    const pt = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
    // Wet layer: a stroke is laid at full strength on the wet canvas (shown translucent),
    // then blotted onto the paper with multiply so overlaps build up like glazes.
    function seg(a, b) {
      const c2 = erasing ? ctx : wctx;
      c2.globalCompositeOperation = "source-over"; c2.globalAlpha = 1;
      c2.strokeStyle = erasing ? PAPER : color; c2.lineWidth = +size.value * (erasing ? 1.6 : 1);
      c2.lineCap = "round"; c2.lineJoin = "round";
      c2.beginPath(); c2.moveTo(a.x, a.y); c2.lineTo(b.x, b.y); c2.stroke();
      dirty = true;
    }
    function dry() {
      if (erasing) return;
      ctx.globalCompositeOperation = "multiply"; ctx.globalAlpha = .62;
      ctx.drawImage(wet, 0, 0);
      ctx.globalAlpha = .18; ctx.filter = "blur(3px)"; ctx.drawImage(wet, 0, 0); ctx.filter = "none";
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      wctx.clearRect(0, 0, W, H);
    }
    cv.addEventListener("pointerdown", (e) => {
      e.preventDefault(); cv.setPointerCapture(e.pointerId);
      drawing = true; lastPt = pt(e); seg(lastPt, { x: lastPt.x + .1, y: lastPt.y });
    });
    cv.addEventListener("pointermove", (e) => { if (!drawing) return; const p = pt(e); seg(lastPt, p); lastPt = p; });
    const up = () => { if (drawing) { drawing = false; dry(); } };
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("lostpointercapture", up);

    // Keyboard painting
    let kp = { x: W / 2, y: H / 2 }, pen = true;
    const placeCur = () => { kcur.style.setProperty("--x", kp.x / W); kcur.style.setProperty("--y", kp.y / H); kcur.classList.toggle("up", !pen); };
    cv.addEventListener("focus", () => { kcur.hidden = false; placeCur(); });
    cv.addEventListener("blur", () => { kcur.hidden = true; dry(); });
    cv.addEventListener("keydown", (e) => {
      const step = e.shiftKey ? 40 : 12;
      const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (e.key === " ") { e.preventDefault(); pen = !pen; dry(); placeCur(); status.textContent = pen ? "Brush down" : "Brush lifted"; return; }
      if (!d) return;
      e.preventDefault();
      const n = { x: clamp(kp.x + d[0], 0, W), y: clamp(kp.y + d[1], 0, H) };
      if (pen) seg(kp, n);
      kp = n; placeCur();
    });
    cv.addEventListener("keyup", (e) => { if (e.key.startsWith("Arrow")) dry(); });

    $$(".ps-sw").forEach((b) => b.addEventListener("click", () => {
      color = b.dataset.c; erasing = false; eraseBtn.setAttribute("aria-pressed", "false");
      $$(".ps-sw").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      status.textContent = `${b.getAttribute("aria-label")} selected`;
    }));
    eraseBtn.addEventListener("click", () => {
      erasing = !erasing; eraseBtn.setAttribute("aria-pressed", String(erasing));
      status.textContent = erasing ? "Eraser on" : "Eraser off";
    });
    $("#ps-clear").addEventListener("click", () => { blank(); wctx.clearRect(0, 0, W, H); status.textContent = "Canvas cleared"; });
    $("#ps-heart").addEventListener("click", () => {
      const cx = W * (.3 + Math.random() * .4), cy = H * (.35 + Math.random() * .3), s = 3 + Math.random() * 2.5;
      wctx.fillStyle = color; wctx.beginPath();
      for (let t = 0; t <= Math.PI * 2 + .01; t += .05) {
        const x = 16 * Math.pow(Math.sin(t), 3), y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        t ? wctx.lineTo(cx + x * s, cy + y * s) : wctx.moveTo(cx + x * s, cy + y * s);
      }
      wctx.fill(); const e0 = erasing; erasing = false; dry(); erasing = e0; dirty = true;
      status.textContent = "A heart, painted";
    });
    $("#ps-dl").addEventListener("click", () => {
      dry();
      const out = document.createElement("canvas"); out.width = W; out.height = H + 60;
      const o = out.getContext("2d");
      o.fillStyle = PAPER; o.fillRect(0, 0, out.width, out.height); o.drawImage(cv, 0, 0);
      o.fillStyle = "#7d2238"; o.font = "600 28px Caveat, cursive"; o.textAlign = "right";
      o.fillText(`for ${C.groom} & ${C.bride} · ${C.dateText}`, W - 24, H + 40);
      const a = document.createElement("a");
      a.href = out.toDataURL("image/png"); a.download = "blessing-for-" + C.groom.toLowerCase() + "-and-" + C.bride.toLowerCase() + ".png";
      document.body.appendChild(a); a.click(); a.remove();
      status.textContent = dirty ? "Your drawing is downloading. Thank you for the blessing." : "Downloading a blank page. Paint something first?";
    });
  })();

  // ---------- Real map on request ----------
  $("#ps-realmap").addEventListener("click", (e) => {
    const box = $("#ps-realmap-box"), open = box.hidden;
    if (open && !box.firstChild) box.innerHTML = `<iframe class="ps-iframe" title="Map of ${esc(C.venueName)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${mapsQ}&amp;z=12&amp;output=embed"></iframe>`;
    box.hidden = !open; e.currentTarget.setAttribute("aria-expanded", String(open));
    e.currentTarget.textContent = open ? "Hide the real map" : "Show the real map";
  });

  // ---------- Lovetag tubes ----------
  $$(".ps-tube").forEach((b) => b.addEventListener("click", () => {
    const msg = $("#ps-tag-msg");
    b.classList.remove("squeeze"); void b.offsetWidth; b.classList.add("squeeze");
    (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.tag) : Promise.reject())
      .then(() => { msg.textContent = `Copied ${b.dataset.tag} ✓`; }, () => { msg.textContent = `Copy this: ${b.dataset.tag}`; });
  }));

  // ---------- RSVP on the sketchbook ----------
  const splash = $("#ps-splash");
  window.MSRsvp.mount($("#ps-form"), {
    source: "studio", submitLabel: "Sign with a flourish ✒",
    onSuccess: (yes) => {
      if (!yes) return;
      splash.classList.remove("go"); void splash.getBoundingClientRect(); splash.classList.add("go");
      const r = splash.getBoundingClientRect();
      FX.confetti({ colors: ["#c56b7f", "#7d9a72", "#e3a43c", "#4b5a8f", "#f3d9c4", "#b13d5a"], x: r.left + r.width / 2, y: Math.max(80, r.top + r.height * .4), count: 180 });
    }
  });

  // ---------- Reveal + countdown ----------
  FX.reveal(".ps-ch, .ps-dip, .ps-frame, .ps-tubes li, .ps-travel li");
  const cdEls = $$(".ps-num b");
  let prev = [];
  const cdId = FX.countdown(C.weddingStart, (t) => {
    [t.d, t.h, t.m, t.s].forEach((v, i) => {
      const s = i ? String(v).padStart(2, "0") : String(v);
      if (prev[i] !== s) { cdEls[i].textContent = s; if (!reduce && prev[i] !== undefined) { cdEls[i].classList.remove("tick"); void cdEls[i].offsetWidth; cdEls[i].classList.add("tick"); } prev[i] = s; }
    });
  });
  addEventListener("pagehide", () => clearInterval(cdId));
})();
