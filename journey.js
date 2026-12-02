/* Journey: a cinematic scroll story.
 * Hero monogram -> scroll-driven illustrated map (Patiala & Charkhi Dadri ->
 * Hyderabad -> Seattle -> the mandap) -> "Adventures together" postcards
 * (her shot + his shot of the same place) -> polaroid wall -> flip-card events ->
 * lovetag marquee -> venue -> envelope RSVP.
 */
(function () {
  "use strict";
  const C = window.CONFIG, FX = window.MSFx;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- Landmark line art (drawn in a 3000 x 600 panorama) ----------
  const ART = {
    patiala: `<g transform="translate(150 40)">
      <path d="M0 150 V70 h30 V150 M170 150 V70 h30 V150 M30 150 V95 h140 V150 M75 150 V118 a25 25 0 0 1 50 0 V150"/>
      <path d="M-4 70 h38 M166 70 h38 M4 70 q11 -30 22 0 M174 70 q11 -30 22 0 M15 40 v-10 M185 40 v-10"/>
      <path d="M30 95 l10 -10 h120 l10 10 M45 85 v-8 h110 v8 M60 77 q40 -22 80 0"/>
      <path d="M-30 150 H230"/></g>`,
    dadri: `<g transform="translate(140 390)">
      <circle cx="170" cy="20" r="26"/><path d="M170 -18 v-10 M206 20 h10 M134 20 h-10 M196 -6 l7 -7 M144 -6 l-7 -7"/>
      <path d="M10 130 V60 l40 -30 l40 30 V130 M30 130 V95 h40 V130 M40 60 h20 v18 h-20z"/>
      <path d="M120 130 q4 -40 0 -70 M120 80 q-12 -6 -16 -18 M120 80 q12 -6 16 -18 M120 100 q-12 -6 -16 -18 M120 100 q12 -6 16 -18
               M150 130 q4 -36 0 -60 M150 86 q-12 -6 -16 -18 M150 86 q12 -6 16 -18 M180 130 q4 -40 0 -66 M180 90 q-12 -6 -16 -18 M180 90 q12 -6 16 -18"/>
      <path d="M-30 130 H240"/></g>`,
    hyderabad: `<g transform="translate(800 150)">
      <path d="M20 250 V40 M180 250 V40 M10 40 h20 M170 40 h20 M14 40 q6 -40 6 -40 q0 0 6 40 M174 40 q6 -40 6 -40 q0 0 6 40"/>
      <path d="M20 110 h-8 M20 170 h-8 M180 110 h8 M180 170 h8"/>
      <path d="M20 120 H180 M20 250 V190 q80 -110 160 0 V250 M20 120 v-20 h160 v20 M40 100 v-14 h120 v14"/>
      <path d="M60 86 q40 -40 80 0"/><path d="M-30 250 H230"/></g>`,
    seattle: `<g transform="translate(1600 80)">
      <path d="M-120 320 L-20 150 L0 166 L22 140 L140 320"/><path d="M-20 150 L0 166 L22 140 L40 170 L20 162 L0 180 L-10 168 L-36 175"/>
      <path d="M210 320 L222 120 M240 320 L228 120 M214 230 h22"/>
      <path d="M190 116 q35 -16 70 0 q-35 10 -70 0 M200 110 v-12 h50 v12 M225 98 v-40"/>
      <path d="M260 320 V200 h30 V320 M296 320 V170 h26 l-13 -18 l-13 18 M330 320 V230 h24 V320"/>
      <path d="M-150 320 H380 M-120 334 q14 -6 28 0 t28 0 M40 336 q14 -6 28 0 t28 0 M220 334 q14 -6 28 0 t28 0"/></g>`,
    mandap: `<g transform="translate(2480 90)">
      <path d="M0 300 V90 M220 300 V90 M50 300 V110 M170 300 V110"/>
      <path d="M-20 90 H240 M-10 90 q120 -110 240 0 M110 -10 v-20 M100 -20 h20"/>
      <path d="M0 140 q55 30 110 0 q55 30 110 0"/>
      <path d="M90 300 l20 -40 l20 40z M110 250 q-14 -18 0 -36 q14 18 0 36"/>
      <path d="M-60 300 H280 M-40 300 v-40 q10 -14 20 0 v40 M240 300 v-40 q10 -14 20 0 v40"/></g>`
  };
  // Solo portraits (from Instagram) for the two starting points.
  const IG = C.insta || { bride: [], groom: [], trips: [] };
  const pick = (list, id) => list.find((p) => p.id === id) || list[0] || null;
  const STOPS = [
    { id: "patiala", x: 250, y: 190, at: 0, title: "Patiala, Punjab", hi: "पटियाला", text: `${C.groomFull} grows up among forts, phulkari and Punjabi parathas.`, pic: pick(IG.groom, "ig-m-haldi") },
    { id: "dadri", x: 250, y: 420, at: .06, title: "Charkhi Dadri, Haryana", hi: "चरखी दादरी", text: `${C.brideFull} grows up among golden fields and Haryanvi warmth.`, pic: pick(IG.bride, "ig-s-portrait") },
    { id: "hyderabad", x: 900, y: 330, at: .3, title: "Hyderabad", hi: "हैदराबाद", text: "Two engineers join Amazon in Hyderabad. Paths cross. Chai turns into forever." },
    { id: "seattle", x: 1800, y: 330, at: .62, title: "Seattle", hi: "सिएटल", text: "A new home by the Space Needle. Cycling trails, badminton courts, paint and pixels." },
    { id: "mandap", x: 2590, y: 330, at: .92, title: "Home, to the mandap", hi: "शुभ विवाह", text: `${C.dateText} · ${C.venueName}, Haryana.` }
  ];

  // ---------- Page ----------
  const evs = C.events.flatMap((d) => d.items.map((e) => Object.assign({ day: d.day, short: d.short }, e)));
  const cal = FX.calendarLinks(C);
  const polas = ["6979", "6955", "6993", "6845", "6965", "6884", "6972", "6995", "6969"];
  // Couple-on-a-scooter illustration for the Hyderabad chapter (lib/scooter.js).
  const SCOOT = window.MSScooter ? window.MSScooter({ animate: true }) : "";
  const X = window.MSExtras;
  const notes = ["under the moon 🌕", "roka day ❤️", "our garden walk", "tilak & blessings", "hands held", "chunni & smiles", "that look", "strolling", "balloons everywhere"];

  $("#jr-main").innerHTML = `
  <section class="jr-hero" aria-labelledby="jr-title">
    <div class="jr-hero-logo">${window.MSLogo({ labels: matchMedia("(min-width: 700px)").matches, animate: true })}</div>
    <div class="jr-hero-copy">
      <p class="jr-ganesh" lang="hi">॥ श्री गणेशाय नमः ॥</p>
      <h1 id="jr-title"><span class="jr-w" style="--i:0">Mukul</span> <span class="jr-amp" style="--i:1">&amp;</span> <span class="jr-w" style="--i:2">Shruti</span></h1>
      <p class="jr-sub">are getting married · ${esc(C.dateText)}</p>
      <a href="#jr-map" class="jr-scroll">Scroll to begin our story <span aria-hidden="true">↓</span></a>
    </div>
  </section>

  ${X ? `<section class="jr-sec jr-std" id="save-the-date" aria-labelledby="std-h">
    <p class="jr-kick">Save the date</p>
    <h2 id="std-h" class="jr-h">A postcard for you</h2>
    <p class="jr-note">Scratch the gold foil to read the date, or tap Reveal.</p>
    <div class="jr-std-card">
      <div class="jr-std-front" id="jr-scratch"></div>
      <div class="jr-std-back" aria-hidden="true">
        <span class="jr-pc-stamp jr-std-stamp">27<small>♥</small></span>
        <span class="jr-std-post">Seattle → Haryana</span>
        <p class="jr-std-to"><span>To,</span> Our dear family &amp; friends</p>
        <p class="jr-std-line">wherever you are reading this</p>
        <p class="jr-std-from">with love, ${esc(C.groom)} &amp; ${esc(C.bride)}</p>
      </div>
    </div>
  </section>` : ""}

  <section class="jr-mapsec" id="jr-map" aria-label="Our journey map">
    <div class="jr-sticky">
      <p class="jr-chapter">Chapter <b id="jr-ch">I</b></p>
      <div class="jr-pan" id="jr-pan">
        <svg class="jr-svg" viewBox="0 0 3000 600" aria-hidden="true">
          <defs>
            <linearGradient id="jrg" x1="0" x2="1"><stop offset="0" stop-color="#b8475d"/><stop offset=".5" stop-color="#c9a24a"/><stop offset="1" stop-color="#4f6e48"/></linearGradient>
          </defs>
          <g class="jr-art">${STOPS.map((s) => `<g class="jr-lm" data-id="${s.id}">${ART[s.id]}</g>`).join("")}</g>
          <path id="jr-p1" class="jr-route r1" d="M250 190 C 450 190, 650 330, 900 330"/>
          <path id="jr-p2" class="jr-route r2" d="M250 420 C 450 420, 650 330, 900 330"/>
          <path id="jr-p3" class="jr-route r3" d="M900 330 C 1150 60, 1550 60, 1800 330"/>
          <path id="jr-p4" class="jr-route r4" d="M1800 330 C 2050 560, 2350 560, 2590 330"/>
          ${STOPS.map((s) => `<g class="jr-pin" data-id="${s.id}"><circle cx="${s.x}" cy="${s.y}" r="14"/><circle cx="${s.x}" cy="${s.y}" r="5" class="jr-pin-c"/></g>`).join("")}
          <g id="jr-plane" class="jr-plane"><path d="M-22 0 L18 -4 L28 0 L18 4Z M-4 -2 L-14 -20 L-7 -20 L8 -2Z M-4 2 L-14 20 L-7 20 L8 2Z M-22 0 l-6 -9 h6 l6 7z"/></g>
          <g id="jr-heart" class="jr-heart"><path d="M0 -6 c-6 -12 -24 -8 -22 6 c2 10 22 22 22 22 s20 -12 22 -22 c2 -14 -16 -18 -22 -6z"/></g>
        </svg>
      </div>
      <div class="jr-caps">${STOPS.map((s, i) => `<article class="jr-cap${s.pic ? " has-pic" : ""}${s.id === "hyderabad" && SCOOT ? " has-scoot" : ""}" data-i="${i}">${s.pic ? `<img class="jr-cap-pic" src="photos/${esc(s.pic.id)}-sm.jpg" alt="${esc(s.pic.alt)}" loading="lazy" width="480" height="600">` : ""}${s.id === "hyderabad" && SCOOT ? `<div class="jr-cap-scoot">${SCOOT}</div>` : ""}<div><p class="jr-cap-hi" lang="hi">${esc(s.hi)}</p><h2>${esc(s.title)}</h2><p>${esc(s.text)}</p></div></article>`).join("")}</div>
    </div>
  </section>

  ${IG.trips.length ? `<section class="jr-sec jr-adv" aria-labelledby="ad-h">
    <p class="jr-kick">Seattle &amp; beyond</p>
    <h2 id="ad-h" class="jr-h">Adventures together</h2>
    <p class="jr-note">Same place, two cameras. Each postcard turns over to show her shot and his. Tap one to flip it back.</p>
    <div class="jr-strip-wrap">
      <ul class="jr-strip" id="jr-strip">${IG.trips.map((t, i) => `<li>
        <button class="jr-pc" type="button" aria-pressed="false" style="--r:${[-2.5, 2, -1.5, 3, -3, 1.5, -2, 2.5][i % 8]}deg"
          aria-label="Postcard ${i + 1} of ${IG.trips.length}: ${esc(t.place)}, ${esc(t.region)}. Flip to see both photos.">
          <span class="jr-pc-face jr-pc-note" aria-hidden="true">
            <span class="jr-pc-txt"><span class="jr-pc-hi">Greetings from</span><b>${esc(t.place)}</b><span class="jr-pc-reg">${esc(t.region)}</span><span class="jr-pc-sig">wish you were here · S ♥ M</span></span>
            <span class="jr-pc-side"><span class="jr-pc-stamp">${String(i + 1).padStart(2, "0")}<small>♥</small></span><span class="jr-pc-post">${esc(t.region)}</span></span>
          </span>
          <span class="jr-pc-face jr-pc-pics">
            <span class="jr-pc-ph"><img src="photos/${esc(t.s)}-sm.jpg" alt="${esc(C.bride)} at ${esc(t.place)}" loading="lazy" width="480" height="600"><i aria-hidden="true">her shot</i></span>
            <span class="jr-pc-ph"><img src="photos/${esc(t.m)}-sm.jpg" alt="${esc(C.groom)} at ${esc(t.place)}" loading="lazy" width="480" height="600"><i aria-hidden="true">his shot</i></span>
            <span class="jr-pc-cap" aria-hidden="true">${esc(t.place)} <small>${esc(t.region)}</small></span>
          </span>
        </button></li>`).join("")}</ul>
      <div class="jr-strip-nav"><button class="jr-arrow" type="button" data-d="-1" aria-label="Previous postcards">←</button><button class="jr-arrow" type="button" data-d="1" aria-label="Next postcards">→</button></div>
    </div>
  </section>` : ""}

  <section class="jr-sec jr-moments" aria-labelledby="mo-h">
    <p class="jr-kick">Moments</p>
    <h2 id="mo-h" class="jr-h">Little frames of us</h2>
    <div class="jr-wall">${polas.map((p, i) => `<figure class="jr-pola" style="--r:${[-6, 4, -3, 7, -5, 3, -8, 5, -2][i]}deg;--sp:${[.12, .28, .18, .34, .1, .24, .3, .16, .22][i]}">
      <img src="photos/${p}-sm.jpg" alt="" loading="lazy"><figcaption>${esc(notes[i])}</figcaption></figure>`).join("")}</div>
  </section>

  <section class="jr-sec jr-events" aria-labelledby="ev-h">
    <p class="jr-kick">The Celebrations</p>
    <h2 id="ev-h" class="jr-h">Two days, six rituals</h2>
    <p class="jr-note">Tap a card to flip it. Exact timings coming soon.</p>
    ${C.events.map((d) => `<h3 class="jr-day">${esc(d.day)}</h3>
      <div class="jr-flips">${d.items.map((e) => `<button class="jr-flip" style="--a:${e.colors[0]};--b:${e.colors[1]}" aria-pressed="false" aria-label="${esc(e.name)}: ${esc(e.time)}. ${esc(e.note)}">
        <span class="jr-face jr-front"><span class="jr-ic" aria-hidden="true">${e.icon}</span><b>${esc(e.name)}</b><span lang="hi">${esc(e.hindi)}</span></span>
        <span class="jr-face jr-back"><b>${esc(e.name)}</b><span class="jr-time">${esc(e.time)}</span><span>${esc(e.note)}</span><span class="jr-dress">Colour: ${esc(e.dress)}</span></span>
      </button>`).join("")}</div>`).join("")}
    <div class="jr-cal"><a class="jr-btn" target="_blank" rel="noopener" href="${cal.google}">Add to Google Calendar</a><button class="jr-btn ghost" id="jr-ics">Apple / Outlook</button></div>
  </section>

  ${X ? `<section class="jr-sec jr-dresssec" id="what-to-wear" aria-labelledby="dp-h">
    <p class="jr-kick">A chapter of colours</p>
    <h2 id="dp-h" class="jr-h">What to wear</h2>
    <p class="jr-note">One look per ritual. Pick a day, see the colours, tick it off when your outfit is ready.</p>
    <div class="jr-xbox" id="jr-dress"></div>
  </section>` : ""}

  <section class="jr-tags" aria-label="Wedding hashtags">
    <div class="jr-marq"><div>${[...C.lovetags, ...C.lovetags].map((t) => `<button class="jr-tag" data-tag="${esc(t.tag)}">${esc(t.tag)}</button>`).join("<span aria-hidden='true'>✿</span>")}</div></div>
    <div class="jr-marq rev" aria-hidden="true"><div>${[...C.lovetags, ...C.lovetags].reverse().map((t) => `<span>${esc(t.why)}</span>`).join("<span>❦</span>")}</div></div>
    <p class="jr-tag-msg" role="status" aria-live="polite">Tap a hashtag to copy it</p>
  </section>

  <section class="jr-sec jr-venue" aria-labelledby="ve-h">
    <p class="jr-kick">Where</p>
    <h2 id="ve-h" class="jr-h">${esc(C.venueName)}</h2>
    <address>${esc(C.venueAddress)}</address>
    <div class="jr-venue-grid">
      <iframe class="jr-map" title="Map of ${esc(C.venueName)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
        src="https://maps.google.com/maps?q=${encodeURIComponent(C.venueName + ", " + C.venueAddress)}&amp;z=12&amp;output=embed"></iframe>
      <ul class="jr-travel">${C.travel.map((t) => `<li><span aria-hidden="true">${esc(t.icon)}</span><div><b>${esc(t.title)}</b><p>${esc(t.text)}</p></div></li>`).join("")}
        <li class="jr-dir"><a class="jr-btn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(C.venueName + " " + C.venueAddress)}">Get directions →</a></li></ul>
    </div>
  </section>

  ${X ? `<section class="jr-sec jr-badgesec" id="pick-your-side" aria-labelledby="bg-h">
    <p class="jr-kick">Before you reply</p>
    <h2 id="bg-h" class="jr-h">Ladkiwale or ladkewale?</h2>
    <p class="jr-note">Pick your side, add your name and download a badge for the big days.</p>
    <div class="jr-xbox" id="jr-badges"></div>
  </section>` : ""}

  <section class="jr-sec jr-rsvp" id="rsvp" aria-labelledby="rs-h">
    <p class="jr-kick">RSVP</p>
    <h2 id="rs-h" class="jr-h">A letter for you</h2>
    <p class="jr-note">Kindly reply by <b>${esc(C.rsvpBy)}</b>.</p>
    <div class="jr-env" id="jr-env">
      <div class="jr-env-back"></div>
      <div class="jr-letter" aria-hidden="true"><span class="jr-letter-t">You're invited</span><span>${esc(C.groom)} &amp; ${esc(C.bride)}</span></div>
      <div class="jr-env-front"></div>
      <div class="jr-flap"></div>
      <button class="jr-seal" id="jr-seal" aria-label="Open the envelope to RSVP"><span>M<em>&amp;</em>S</span></button>
    </div>
    <div class="jr-form-card" id="jr-form" hidden></div>
  </section>

  <footer class="jr-foot">
    <div class="jr-foot-logo">${window.MSLogo()}</div>
    <p class="jr-cd" aria-live="off"><b id="jr-cd">–</b> until we say “I do”</p>
    <p lang="hi">आपकी उपस्थिति हमारा सौभाग्य</p>
    <p class="jr-small">#MuSkurahat · ${esc(C.groom)} &amp; ${esc(C.bride)} · ${esc(C.dateText)}</p>
  </footer>`;

  // ---------- Extras: postcard scratch card, dress chapter, side badges ----------
  if (X) {
    X.scratch($("#jr-scratch"), {
      title: false,
      reveal: `<p class="x-sc-kicker">Save the date</p>
        <p class="x-sc-big">${esc(C.dateText)}</p>
        <p class="x-sc-small">${esc(C.venueName)}, Haryana · see you there</p>`
    });
    X.dressPlanner($("#jr-dress"), { title: false });
    X.badges($("#jr-badges"), { title: false });
  }

  // ---------- Petals in the hero ----------
  const petals = FX.petals({ count: 30, z: 0 });
  const hero = $(".jr-hero");
  new IntersectionObserver((en) => { if (petals.el) petals.el.style.opacity = en[0].isIntersecting ? "1" : "0"; }).observe(hero);

  // ---------- Scroll-driven map ----------
  const sec = $("#jr-map"), pan = $("#jr-pan"), svg = $(".jr-svg");
  const routes = ["#jr-p1", "#jr-p2", "#jr-p3", "#jr-p4"].map((s) => $(s));
  const lens = routes.map((p) => p.getTotalLength());
  routes.forEach((p, i) => { p.style.strokeDasharray = lens[i]; p.style.strokeDashoffset = lens[i]; });
  const plane = $("#jr-plane"), heart = $("#jr-heart");
  const caps = $$(".jr-cap"), lms = $$(".jr-lm"), pins = $$(".jr-pin");
  const romans = ["I", "II", "III", "IV", "V"];
  // segment windows within overall progress
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);

  function onScroll() {
    const r = sec.getBoundingClientRect();
    const total = sec.offsetHeight - innerHeight;
    const p = clamp(-r.top / total, 0, 1);
    // camera: scale panorama to viewport height and pan across
    const scale = Math.min(innerHeight * .78, 640) / 600;
    const W = 3000 * scale;
    svg.style.width = W + "px";
    const focusX = 250 + p * 2340; // follow the journey
    const x = clamp(focusX * scale - innerWidth * .5, 0, Math.max(0, W - innerWidth));
    pan.style.transform = `translate3d(${-x}px,0,0)`;

    const s1 = seg(p, 0, .3), s3 = seg(p, .32, .62), s4 = seg(p, .64, .92);
    routes[0].style.strokeDashoffset = lens[0] * (1 - s1);
    routes[1].style.strokeDashoffset = lens[1] * (1 - seg(p, .05, .3));
    routes[2].style.strokeDashoffset = lens[2] * (1 - s3);
    routes[3].style.strokeDashoffset = lens[3] * (1 - s4);

    // plane rides Hyderabad -> Seattle; heart rides Seattle -> mandap
    const place = (el, path, len, t) => {
      const a = path.getPointAtLength(len * t), b = path.getPointAtLength(Math.min(len, len * t + 1));
      const ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      el.setAttribute("transform", `translate(${a.x} ${a.y}) rotate(${ang})`);
    };
    plane.style.opacity = s3 > 0 && s3 < 1 ? 1 : 0;
    if (s3 > 0) place(plane, routes[2], lens[2], s3);
    heart.style.opacity = s4 > 0 ? 1 : 0;
    if (s4 > 0) { const a = routes[3].getPointAtLength(lens[3] * s4); heart.setAttribute("transform", `translate(${a.x} ${a.y}) scale(${1 + s4 * .6})`); }

    let cur = 0;
    STOPS.forEach((s, i) => { if (p >= s.at - .02) cur = i; });
    caps.forEach((c, i) => c.classList.toggle("on", i === cur));
    lms.forEach((l, i) => l.classList.toggle("on", p >= STOPS[i].at - .04));
    pins.forEach((l, i) => l.classList.toggle("on", p >= STOPS[i].at - .02));
    $("#jr-ch").textContent = romans[cur];
    if (p >= .97 && !sec.dataset.done) { sec.dataset.done = 1; FX.confetti({ colors: ["#b8475d", "#c9a24a", "#4f6e48", "#f6b21b", "#fff"] }); }

    // polaroid parallax
    $$(".jr-pola").forEach((el) => {
      const rr = el.getBoundingClientRect();
      const off = (rr.top + rr.height / 2 - innerHeight / 2) * -parseFloat(el.style.getPropertyValue("--sp"));
      el.style.setProperty("--y", off.toFixed(1) + "px");
    });
    // page progress bar
    $("#jr-bar").style.width = (scrollY / (document.documentElement.scrollHeight - innerHeight) * 100) + "%";
  }
  let ticking = false;
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { onScroll(); ticking = false; }); } }, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  // ---------- Flip cards ----------
  $$(".jr-flip").forEach((b) => b.addEventListener("click", () => {
    const on = b.classList.toggle("flipped"); b.setAttribute("aria-pressed", String(on));
  }));
  $("#jr-ics").addEventListener("click", cal.ics);

  // ---------- Adventures: postcards turn over as they scroll into view ----------
  const strip = $("#jr-strip");
  if (strip) {
    const pcs = $$(".jr-pc", strip);
    const setPc = (b, on) => { b.classList.toggle("flipped", on); b.setAttribute("aria-pressed", String(on)); };
    pcs.forEach((b) => b.addEventListener("click", () => { b.dataset.seen = 1; setPc(b, !b.classList.contains("flipped")); }));
    if ("IntersectionObserver" in window && !FX.reduce) {
      // Root is the viewport, so cards hidden sideways in the strip wait until they are scrolled to.
      const pio = new IntersectionObserver((en) => en.forEach((x) => {
        if (!x.isIntersecting) return;
        pio.unobserve(x.target);
        setTimeout(() => { if (!x.target.dataset.seen) setPc(x.target, true); }, 450);
      }), { threshold: .8 });
      pcs.forEach((b) => pio.observe(b));
    } else pcs.forEach((b) => setPc(b, true)); // no motion: show the photos straight away

    $$(".jr-arrow").forEach((a) => a.addEventListener("click", () => {
      const step = (pcs[0] ? pcs[0].parentElement.offsetWidth : 300) + 22;
      strip.scrollBy({ left: +a.dataset.d * step, behavior: FX.reduce ? "auto" : "smooth" });
    }));
  }

  // ---------- Lovetags ----------
  $$(".jr-tag").forEach((b) => b.addEventListener("click", () => {
    const msg = $(".jr-tag-msg");
    (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.tag) : Promise.reject())
      .then(() => { msg.textContent = `Copied ${b.dataset.tag} ✓`; }, () => { msg.textContent = b.dataset.tag; });
  }));

  // ---------- Envelope RSVP ----------
  const env = $("#jr-env"), form = $("#jr-form");
  window.MSRsvp.mount(form, { source: "journey", submitLabel: "Send with love ❤",
    onSuccess: (yes) => { if (yes) FX.confetti({ colors: ["#b8475d", "#c9a24a", "#4f6e48", "#f6b21b"] }); } });
  $("#jr-seal").addEventListener("click", () => {
    env.classList.add("open");
    setTimeout(() => { env.classList.add("gone"); form.hidden = false; form.classList.add("in"); form.querySelector("input").focus({ preventScroll: true }); }, FX.reduce ? 0 : 1500);
  });

  // ---------- Reveal + countdown ----------
  FX.reveal(".jr-sec, .jr-pola, .jr-flip, .jr-day");
  FX.countdown(C.weddingStart, (t) => { $("#jr-cd").textContent = `${t.d} days ${t.h}h ${t.m}m`; });
})();
