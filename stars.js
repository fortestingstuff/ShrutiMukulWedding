/* ===== Written in the Stars: an interactive night-sky invitation ===== */
(function () {
  "use strict";
  const C = window.CONFIG, FX = window.MSFx;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const REDUCE = FX.reduce;
  const STARLIGHT = ["#fff7dc", "#e9c46a", "#ffffff", "#cbb8ff", "#9fd3ff", "#f6e3a1"];
  const galleryAlt = (id) => (C.gallery.find((g) => g.id === id) || {}).alt;

  // ---------- Page-specific copy and constellation shapes (0..100 grid) ----------
  const SHAPES = [
    { name: "Lusor", gloss: "The Controller", hobby: "gaming nights",
      pts: [[20, 36], [38, 31], [62, 31], [80, 36], [93, 64], [78, 75], [63, 58], [37, 58], [22, 75], [7, 64]],
      path: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0],
      ghost: `<path d="M24 46h10M29 41v10"/><circle cx="70" cy="42" r="2.6"/><circle cx="76" cy="48" r="2.6"/><circle cx="64" cy="48" r="2.6"/><circle cx="70" cy="54" r="2.6"/>` },
    { name: "Birota", gloss: "The Bicycle", hobby: "weekend rides",
      pts: [[22, 66], [48, 66], [40, 40], [70, 40], [80, 66], [64, 26]],
      path: [4, 3, 2, 0, 1, 3, 5],
      ghost: `<circle cx="22" cy="66" r="17"/><circle cx="80" cy="66" r="17"/><circle cx="48" cy="66" r="4"/><path d="M40 40l-2-8h-8M64 26h9"/>` },
    { name: "Volans Pluma", gloss: "The Shuttlecock", hobby: "badminton",
      pts: [[50, 88], [42, 72], [26, 20], [42, 13], [58, 13], [74, 20], [58, 72]],
      path: [0, 1, 2, 3, 4, 5, 6, 0],
      ghost: `<path d="M44 72L36 16M50 72V12M56 72L64 16"/><path d="M33 46h34M29 31h42"/><path d="M42 72q8 8 16 0"/>` },
    { name: "Pictor", gloss: "The Paintbrush", hobby: "painting",
      pts: [[84, 12], [72, 24], [56, 42], [40, 54], [22, 84], [50, 66]],
      path: [0, 1, 2, 3, 4, 5, 2],
      ghost: `<path d="M53 46l6 6"/><circle cx="76" cy="78" r="5"/><circle cx="86" cy="70" r="3"/><circle cx="68" cy="88" r="3.5"/>` }
  ];
  const WISH_COPY = "Every star you see tonight was already shining when two SDEs first met in Hyderabad.";

  // ---------- Render ----------
  const totalImgs = C.gallery.length;
  const days = C.events;
  const cal = FX.calendarLinks(C);
  const mapUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(C.venueName + ", " + C.venueAddress);
  const R_ORBIT = days.map((_, d) => 92 + d * 70); // svg units in a 400 box

  $("#st-nav").innerHTML = `
    <nav aria-label="Sections"><ul>
      <li><a href="#story">Story</a></li><li><a href="#orbits">Events</a></li><li><a href="#name-star">Name a star</a></li>
      <li><a href="#telescope">Gallery</a></li><li><a href="#wish">RSVP</a></li></ul></nav>
    <button class="st-pause" id="st-pause" type="button" aria-pressed="false">${REDUCE ? "Sky is still" : "Pause sky"}</button>`;
  if (REDUCE) $("#st-pause").disabled = true;

  $("#st-main").innerHTML = `
  <section class="st-hero" id="top" aria-labelledby="st-title">
    <p class="st-kicker st-fade">A celestial invitation</p>
    <div class="st-mark" id="st-mark" aria-hidden="true"></div>
    <h1 id="st-title" class="st-names st-fade"><span>${esc(C.groom)}</span> <i>&amp;</i> <span>${esc(C.bride)}</span></h1>
    <p class="st-hand st-fade">were always written in the stars</p>
    <p class="st-date st-fade">${esc(C.dateText)} · ${esc(C.venueName)}</p>
    <div class="st-meteor st-fade" role="timer" aria-live="off" aria-label="Countdown to the wedding">
      <p class="st-meteor-k">Next meteor shower in</p>
      <div class="st-cd" id="st-cd"><span><b>--</b>days</span><span><b>--</b>hrs</span><span><b>--</b>min</span><span><b>--</b>sec</span></div>
    </div>
    <a class="st-cta st-fade" href="#story">Begin stargazing <span aria-hidden="true">↓</span></a>
    <div class="st-horizon" aria-hidden="true">${skylineSvg()}${villageSvg()}</div>
  </section>

  <section class="st-sec" id="story" aria-labelledby="story-h">
    <header class="st-head">
      <p class="st-kicker">Chapter by chapter</p>
      <h2 id="story-h">Connect our constellations</h2>
      <p class="st-lede">Tap the glowing star, then the next, to trace each constellation. Finish one to open its chapter. Prefer the keyboard? Use <b>Connect</b>.</p>
      <p class="st-tally" id="st-tally" aria-live="polite">0 of ${C.story.length} constellations connected</p>
    </header>
    <div class="st-cons">${C.story.map((s, i) => conTile(s, i)).join("")}</div>
  </section>

  <section class="st-sec" id="orbits" aria-labelledby="orbits-h">
    <header class="st-head">
      <p class="st-kicker">Celestial calendar</p>
      <h2 id="orbits-h">The wedding orbits</h2>
      <p class="st-lede">Each ceremony is a planet circling the big day. Select one to read its star chart.</p>
    </header>
    <div class="st-orbit-wrap">
      <div class="st-orbit" id="st-orbit">
        <svg viewBox="-200 -200 400 400" aria-hidden="true" focusable="false">
          <defs><radialGradient id="st-sun-g"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#e9c46a" stop-opacity=".55"/><stop offset="1" stop-color="#e9c46a" stop-opacity="0"/></radialGradient></defs>
          <circle r="70" fill="url(#st-sun-g)"/>
          ${R_ORBIT.map((r, d) => `<circle class="st-ring st-ring-${d}" r="${r}"/>`).join("")}
          ${Array.from({ length: 24 }, (_, k) => { const a = k / 24 * Math.PI * 2, r1 = 192, r2 = k % 2 ? 186 : 180;
            return `<line class="st-tick" x1="${(Math.cos(a) * r1).toFixed(1)}" y1="${(Math.sin(a) * r1).toFixed(1)}" x2="${(Math.cos(a) * r2).toFixed(1)}" y2="${(Math.sin(a) * r2).toFixed(1)}"/>`; }).join("")}
        </svg>
        <div class="st-sun" aria-hidden="true"><span>M<i>♥</i>S</span></div>
        ${days.map((d, di) => d.items.map((e, ei) => `<button type="button" class="st-planet" data-d="${di}" data-i="${ei}" aria-pressed="false"
            style="--a:${esc(e.colors[0])};--b:${esc(e.colors[1])}" aria-label="${esc(e.name)}, ${esc(d.short)}">
            <span class="st-pl-orb" aria-hidden="true">${esc(e.icon)}</span><span class="st-pl-n" aria-hidden="true">${esc(e.name)}</span></button>`).join("")).join("")}
      </div>
      <div class="st-side">
        <div class="st-panel" id="st-ev" aria-live="polite"></div>
        <div class="st-legend">
          <h3>Star chart legend</h3>
          <ul>
            <li><i class="lg-sun" aria-hidden="true"></i><span><b>The sun</b> · ${esc(C.venueName)}</span></li>
            ${days.map((d, di) => `<li><i class="lg-ring lg-ring-${di}" aria-hidden="true"></i><span><b>${di === 0 ? "Inner" : di === 1 ? "Outer" : "Orbit " + (di + 1)} orbit</b> · ${esc(d.day)}</span></li>`).join("")}
            <li><i class="lg-planet" aria-hidden="true"></i><span><b>Planet glow</b> · suggested dress colours</span></li>
          </ul>
        </div>
      </div>
    </div>
    <div class="st-venue">
      <div>
        <p class="st-kicker">Observatory</p>
        <h3>${esc(C.venueName)}</h3>
        <p>${esc(C.venueAddress)}</p>
      </div>
      <div class="st-venue-btns">
        <a class="st-btn" href="${esc(mapUrl)}" target="_blank" rel="noopener noreferrer">Directions</a>
        <a class="st-btn" href="${esc(cal.google)}" target="_blank" rel="noopener noreferrer">Google Calendar</a>
        <button class="st-btn" type="button" id="st-ics">Download .ics</button>
      </div>
    </div>
    <ul class="st-travel" aria-label="Travel notes">
      ${C.travel.map((t) => `<li><span class="st-tr-ic" aria-hidden="true">${esc(t.icon)}</span><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></li>`).join("")}
    </ul>
  </section>

  <section class="st-sec st-namesec" id="name-star" aria-labelledby="name-h">
    <header class="st-head">
      <p class="st-kicker">A little magic</p>
      <h2 id="name-h">Name a star</h2>
      <p class="st-lede">Add your name to our sky. A new star will rise above you, labelled just for you. It stays on this device only.</p>
    </header>
    <form class="st-name-form" id="st-name-form" novalidate>
      <label for="st-nm">Your name</label>
      <div class="st-name-row">
        <input id="st-nm" name="starname" maxlength="24" autocomplete="given-name" placeholder="e.g. Dadi ji">
        <button class="st-btn st-btn-gold" type="submit">Name my star <span aria-hidden="true">✦</span></button>
      </div>
      <p class="st-nm-msg" id="st-nm-msg" role="status"></p>
    </form>
    <ul class="st-named" id="st-named" aria-label="Stars you named"></ul>
    <button class="st-link" type="button" id="st-nm-clear" hidden>Clear my stars</button>
  </section>

  <section class="st-sec" id="telescope" aria-labelledby="tel-h">
    <header class="st-head">
      <p class="st-kicker">Through the telescope</p>
      <h2 id="tel-h">Moments hidden in the sky</h2>
      <p class="st-lede">Drag the lens across the starfield to discover our photos. Tap the lens to look closer.</p>
    </header>
    <div class="st-tel" id="st-tel">
      <div class="st-tel-photos" aria-hidden="true">${C.gallery.map((g) => `<img src="photos/${esc(g.id)}-sm.jpg" alt="" loading="lazy" decoding="async">`).join("")}</div>
      <div class="st-tel-veil" aria-hidden="true"></div>
      <button type="button" class="st-lens" id="st-lens" aria-describedby="st-tel-help"><span class="sr-only">Telescope lens</span><i class="st-cross" aria-hidden="true"></i></button>
      <p class="st-tel-hint" aria-hidden="true">Drag me ✦</p>
    </div>
    <p class="sr-only" id="st-tel-help">Use the arrow keys to move the lens. Press Enter to open the photo in view.</p>
    <p class="st-tel-cap" id="st-tel-cap" aria-live="polite">&nbsp;</p>
    <details class="st-cat">
      <summary>Open the star catalogue · all ${totalImgs} photos</summary>
      <ul class="st-grid">${C.gallery.map((g, i) => `<li><button type="button" class="st-thumb" data-i="${i}">
        <img src="photos/${esc(g.id)}-sm.jpg" alt="${esc(g.alt)}" loading="lazy" decoding="async"><span>MS ${esc(g.id)}</span></button></li>`).join("")}</ul>
    </details>
  </section>

  <section class="st-sec st-wish" id="wish" aria-labelledby="wish-h">
    <div class="st-moon" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="st-moon-card">
      <p class="st-kicker">Make a wish</p>
      <h2 id="wish-h">Will you be under our sky?</h2>
      <p class="st-lede">${esc(WISH_COPY)} Kindly reply by <b>${esc(C.rsvpBy)}</b>.</p>
      <div id="st-form"></div>
    </div>
  </section>`;

  $("#st-foot").innerHTML = `
    <div class="st-seal">
      <svg class="st-seal-ring" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
        <defs><path id="st-seal-p" d="M100 100 m-86 0 a86 86 0 1 1 172 0 a86 86 0 1 1 -172 0"/></defs>
        <text><textPath href="#st-seal-p" textLength="530" lengthAdjust="spacing">${esc(C.groom)} ✦ ${esc(C.bride)} ✦ ${esc(C.dateText)} ✦ sealed by the sky ✦</textPath></text>
      </svg>
      <div class="st-seal-logo">${window.MSLogo({ labels: false })}</div>
    </div>
    <p class="st-foot-k">The sky seal</p>
    <ul class="st-tags" aria-label="Wedding hashtags">${C.lovetags.map((t) => `<li><button type="button" class="st-tag" data-tag="${esc(t.tag)}" title="${esc(t.why)}">${esc(t.tag)}</button></li>`).join("")}</ul>
    <p class="st-tag-msg" aria-live="polite"></p>
    <p class="st-foot-s">With love, ${esc(C.groomFull)} &amp; ${esc(C.brideFull)} · ${esc(C.groomHome)} ♥ ${esc(C.brideHome)}</p>
    <a class="st-link" href="#top">Back to the stars ↑</a>`;

  function conTile(s, i) {
    const sh = SHAPES[i % SHAPES.length];
    const links = sh.path.length - 1;
    return `<article class="st-con" data-i="${i}" aria-labelledby="con-h-${i}">
      <p class="st-kicker">${esc(s.season)} · ${esc(s.place)}</p>
      <h3 id="con-h-${i}">${esc(sh.name)} <span>${esc(sh.gloss)}</span></h3>
      <div class="st-board">
        <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g class="st-ghost">${sh.ghost}</g><g class="st-lines"></g></svg>
        ${sh.pts.map((p, j) => `<button type="button" class="st-star" data-j="${j}" style="left:${p[0]}%;top:${p[1]}%" aria-label="Star ${j + 1} of ${sh.pts.length} in ${esc(sh.name)}"><i></i></button>`).join("")}
      </div>
      <p class="st-prog" aria-live="polite">Tap the glowing star to begin · 0 of ${links} links</p>
      <div class="st-con-btns">
        <button type="button" class="st-btn st-auto">Connect</button>
        <button type="button" class="st-btn st-btn-gold st-open" hidden>Read “${esc(s.title)}”</button>
      </div>
    </article>`;
  }

  function skylineSvg() {
    let b = "";
    const blds = [[160, 70], [188, 96], [214, 58], [236, 112], [262, 84], [290, 128], [318, 76], [344, 100], [372, 62], [398, 88], [426, 48], [450, 66]];
    blds.forEach(([x, h], k) => {
      b += `<rect x="${x}" y="${160 - h}" width="${k % 3 ? 24 : 20}" height="${h}"/>`;
      for (let w = 0; w < 3; w++) if ((k + w) % 2) b += `<rect class="win" x="${x + 6 + w * 5}" y="${172 - h + w * 14}" width="2" height="3"/>`;
    });
    return `<svg class="st-hz st-hz-l" viewBox="0 0 600 160" preserveAspectRatio="xMinYMax meet">
      <path class="mtn" d="M250 160L372 74q12-9 26 0l150 86z"/><path class="snow" d="M372 74q12-9 26 0l-8 10-6-5-8 7z"/>
      <g class="sil">${b}<path d="M108 160l9-86h6l9 86z"/><ellipse cx="120" cy="70" rx="24" ry="6"/><rect x="117" y="40" width="6" height="26"/><rect x="119" y="22" width="2" height="20"/><rect x="0" y="152" width="600" height="8"/></g>
      <circle class="win" cx="120" cy="66" r="1.5"/></svg>`;
  }

  function villageSvg() {
    return `<svg class="st-hz st-hz-r" viewBox="0 0 600 160" preserveAspectRatio="xMaxYMax meet">
      <g class="sil">
        <rect x="0" y="152" width="600" height="8"/>
        <path d="M130 160v-34l26-20 26 20v34z"/><path d="M196 160v-26l20-16 20 16v26z"/>
        <circle cx="96" cy="112" r="20"/><circle cx="80" cy="124" r="14"/><circle cx="112" cy="126" r="14"/><rect x="93" y="124" width="6" height="36"/>
        <circle cx="560" cy="118" r="16"/><circle cx="574" cy="130" r="12"/><rect x="558" y="128" width="5" height="32"/>
        <rect x="350" y="96" width="6" height="64"/><rect x="460" y="96" width="6" height="64"/><rect x="380" y="104" width="5" height="56"/><rect x="431" y="104" width="5" height="56"/>
        <path d="M340 100q68-56 136 0z"/><rect x="404" y="34" width="8" height="12"/><circle cx="408" cy="32" r="5"/>
        <rect x="336" y="98" width="144" height="5"/>
      </g>
      <path class="toran" d="M346 104q62 22 124 0" fill="none" stroke-dasharray="2 5"/>
      <circle class="fire" cx="408" cy="150" r="5"/><circle class="win" cx="146" cy="138" r="2"/><circle class="win" cx="216" cy="144" r="2"/></svg>`;
  }

  // ---------- Night sky canvas ----------
  const Sky = (function () {
    const cv = $("#st-sky"), ctx = cv.getContext("2d");
    let W = 0, H = 0, dpr = 1, raf = 0, still = REDUCE, userPaused = false, lastW = 0;
    let px = 0, py = 0, tx = 0, ty = 0, nextShoot = 0;
    const t0 = performance.now();
    const stars = [], shooters = [], named = [];
    const sprites = {};
    const TINTS = ["255,255,255", "255,236,190", "203,184,255", "170,214,255"];

    function sprite(rgb) {
      if (sprites[rgb]) return sprites[rgb];
      const s = document.createElement("canvas"); s.width = s.height = 64;
      const g = s.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(.18, `rgba(${rgb},.55)`); gr.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      return (sprites[rgb] = s);
    }
    function fit() {
      dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (Math.abs(W - lastW) > 80 || !stars.length) {
        lastW = W; stars.length = 0;
        const n = Math.round(Math.min(340, W * H / 3800));
        for (let k = 0; k < n; k++) stars.push({ x: Math.random(), y: Math.random(), r: Math.pow(Math.random(), 2.4) * 1.7 + .35,
          d: Math.random() * .9 + .1, ph: Math.random() * 6.28, sp: Math.random() * 1.5 + .35, c: TINTS[k % 7 === 0 ? 1 : k % 11 === 0 ? 2 : k % 13 === 0 ? 3 : 0] });
      }
      draw(performance.now());
    }

    // --- Opening M & S constellation ---
    const M = [[0, 1], [.04, 0], [.19, .62], [.34, 0], [.38, 1]];
    const S = [[1, .12], [.86, 0], [.69, .07], [.66, .37], [.93, .58], [.96, .87], [.8, 1], [.62, .92]];
    const IP = [...M, ...S, [.5, .52]];
    const IE = [];
    for (let k = 0; k < M.length - 1; k++) IE.push([k, k + 1]);
    for (let k = 0; k < S.length - 1; k++) IE.push([M.length + k, M.length + k + 1]);
    const intro = { from: IP.map(() => [Math.random(), Math.random() * .85]), done: REDUCE, named: false, onNamed: null };
    const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
    const DRIFT = 2400, STAG = 55, EDGE = 170;
    const LINES_AT = DRIFT + IP.length * STAG;
    const NAMES_AT = LINES_AT + IE.length * EDGE;

    function drawIntro(el) {
      const r = $("#st-mark").getBoundingClientRect();
      if (r.bottom < -40 || r.top > H + 40) { if (!intro.done && el > NAMES_AT) finishIntro(); return; }
      const done = intro.done || el >= NAMES_AT;
      const P = IP.map((p, k) => {
        const tx2 = r.left + p[0] * r.width, ty2 = r.top + p[1] * r.height;
        if (done) return [tx2, ty2];
        const e = ease((el - k * STAG) / DRIFT);
        return [intro.from[k][0] * W + (tx2 - intro.from[k][0] * W) * e, intro.from[k][1] * H + (ty2 - intro.from[k][1] * H) * e];
      });
      const lp = done ? IE.length : Math.max(0, (el - LINES_AT) / EDGE);
      ctx.save();
      ctx.strokeStyle = "rgba(233,196,106,.75)"; ctx.lineWidth = 1.3; ctx.lineCap = "round";
      ctx.shadowColor = "rgba(233,196,106,.9)"; ctx.shadowBlur = 8;
      ctx.beginPath();
      for (let k = 0; k < IE.length && k < lp; k++) {
        const a = P[IE[k][0]], b = P[IE[k][1]], f = Math.min(1, lp - k);
        ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f);
      }
      ctx.stroke(); ctx.restore();
      const tt = el / 1000;
      P.forEach((p, k) => {
        const big = k === IP.length - 1 ? 1.8 : 1;
        const tw = still ? 1 : .8 + .2 * Math.sin(tt * 2 + k);
        glow(p[0], p[1], 2.6 * big * tw, "255,236,190", 1);
      });
      if (done && !intro.done) finishIntro();
    }
    function finishIntro() {
      intro.done = true;
      if (!intro.named) { intro.named = true; if (intro.onNamed) intro.onNamed(); }
    }

    function glow(x, y, r, rgb, a) {
      ctx.globalAlpha = a; ctx.drawImage(sprite(rgb), x - r * 4, y - r * 4, r * 8, r * 8);
      ctx.globalAlpha = 1;
    }

    function draw(now) {
      const t = (now - t0) / 1000;
      px += (tx - px) * .05; py += (ty - py) * .05;
      ctx.clearRect(0, 0, W, H);
      const sy = scrollY;
      for (const s of stars) {
        const x = s.x * W + px * s.d * 22;
        const y = (((s.y * H - sy * s.d * .08 + py * s.d * 16) % H) + H) % H;
        const a = still ? .75 : .5 + .5 * Math.sin(t * s.sp + s.ph);
        if (s.r > 1.1) glow(x, y, s.r, s.c, a * .9);
        else { ctx.globalAlpha = a * .9; ctx.fillStyle = `rgb(${s.c})`; ctx.fillRect(x - s.r / 2, y - s.r / 2, s.r, s.r); }
      }
      ctx.globalAlpha = 1;
      // Guest-named stars
      ctx.font = "600 17px Caveat, 'Segoe Print', cursive"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
      for (const n of named) {
        const x = n.x * W + px * 12, y = n.y * H + py * 9;
        glow(x, y, 3.2, "255,236,190", 1);
        const age = (now - n.born) / 1000;
        if (age < 3 && !still) {
          ctx.strokeStyle = `rgba(246,227,161,${1 - age / 3})`; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(x, y, 6 + age * 22, 0, 6.28); ctx.stroke();
        }
        ctx.fillStyle = "rgba(11,10,38,.55)";
        const tw2 = ctx.measureText(n.name).width;
        const lx = x + 12 + tw2 > W - 6 ? x - 12 - tw2 : x + 12;
        ctx.fillRect(lx - 5, y - 11, tw2 + 10, 22);
        ctx.fillStyle = "#f6e3a1"; ctx.fillText(n.name, lx, y + 1);
      }
      drawIntro(now - t0);
      // Shooting stars
      if (!still && now > nextShoot) { spawn(1); nextShoot = now + 6000 + Math.random() * 9000; }
      for (let k = shooters.length - 1; k >= 0; k--) {
        const s = shooters[k]; s.x += s.vx; s.y += s.vy; s.life++;
        const fade = 1 - s.life / s.max;
        if (fade <= 0) { shooters.splice(k, 1); continue; }
        const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 9, s.y - s.vy * 9);
        g.addColorStop(0, `rgba(${s.c},${fade})`); g.addColorStop(1, `rgba(${s.c},0)`);
        ctx.strokeStyle = g; ctx.lineWidth = s.w; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 9, s.y - s.vy * 9); ctx.stroke();
        glow(s.x, s.y, 1.6, s.c, fade);
      }
    }
    function spawn(n, ox, oy) {
      for (let k = 0; k < n; k++) {
        const burst = ox != null;
        const ang = burst ? Math.random() * Math.PI * 2 : Math.PI * (.78 + Math.random() * .12);
        const sp = burst ? 4 + Math.random() * 7 : 7 + Math.random() * 5;
        shooters.push({ x: burst ? ox : W * (.3 + Math.random() * .7), y: burst ? oy : H * Math.random() * .35,
          vx: Math.cos(ang) * sp, vy: Math.abs(Math.sin(ang)) * sp * (burst ? Math.sign(Math.sin(ang)) || 1 : 1),
          life: 0, max: burst ? 40 + Math.random() * 30 : 55 + Math.random() * 30, w: burst ? 1.4 : 1.8,
          c: burst ? TINTS[k % 4] : "255,246,220" });
      }
    }
    function loop(now) { raf = 0; draw(now); if (!still) raf = requestAnimationFrame(loop); }
    function setStill(v) {
      still = v || REDUCE;
      if (still) { if (raf) cancelAnimationFrame(raf); raf = 0; finishIntro(); shooters.length = 0; redraw(); }
      else if (!raf) raf = requestAnimationFrame(loop);
    }
    let pending = 0;
    function redraw() { if (still && !pending) pending = requestAnimationFrame((n) => { pending = 0; draw(n); }); }

    addEventListener("resize", fit);
    addEventListener("scroll", redraw, { passive: true });
    addEventListener("pointermove", (e) => { tx = e.clientX / W * 2 - 1; ty = e.clientY / H * 2 - 1; }, { passive: true });
    addEventListener("deviceorientation", (e) => {
      if (e.gamma == null) return;
      tx = Math.max(-1, Math.min(1, e.gamma / 30)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
    });
    document.addEventListener("visibilitychange", () => setStill(document.hidden || userPaused));
    fit();
    if (!REDUCE) raf = requestAnimationFrame(loop);

    return {
      intro,
      pause(v) { userPaused = v; setStill(v || document.hidden); },
      addNamed(list) { named.length = 0; list.forEach((n) => named.push(n)); redraw(); },
      burst(x, y) { if (still) return; spawn(42, x, y); spawn(6); },
      shoot(n) { if (!still) spawn(n || 1); }
    };
  })();

  // Opening: names fade in once the constellation is drawn
  const hero = $(".st-hero");
  Sky.intro.onNamed = () => hero.classList.add("named");
  if (REDUCE) hero.classList.add("named");
  setTimeout(() => Sky.intro.done || (Sky.intro.done = true, Sky.intro.onNamed()), 9000); // safety net

  const pauseBtn = $("#st-pause");
  pauseBtn.addEventListener("click", () => {
    const on = pauseBtn.getAttribute("aria-pressed") !== "true";
    pauseBtn.setAttribute("aria-pressed", String(on));
    pauseBtn.textContent = on ? "Play sky" : "Pause sky";
    Sky.pause(on);
    document.body.classList.toggle("st-still", on);
  });

  // Small helper: a rAF loop that only runs while its element is on screen, the page is visible and the sky is not paused
  function viewLoop(el, step) {
    let raf = 0, onScreen = false;
    const go = () => { const ok = onScreen && !document.hidden && !REDUCE && !document.body.classList.contains("st-still");
      if (ok && !raf) { let last = performance.now(); const f = (n) => { step(Math.min(64, n - last)); last = n; raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
      if (!ok && raf) { cancelAnimationFrame(raf); raf = 0; } };
    if ("IntersectionObserver" in window) new IntersectionObserver((en) => { onScreen = en[0].isIntersecting; go(); }).observe(el);
    else onScreen = true;
    document.addEventListener("visibilitychange", go);
    pauseBtn.addEventListener("click", go);
    return { refresh: go };
  }

  // ---------- Countdown ----------
  const cdB = $$("#st-cd b");
  FX.countdown(C.weddingStart, (t) => { [t.d, t.h, t.m, t.s].forEach((v, k) => { cdB[k].textContent = k ? String(v).padStart(2, "0") : v; }); });

  // ---------- Story constellations ----------
  const dlg = $("#st-dlg");
  dlg.innerHTML = `<div class="st-dlg-in">
      <button type="button" class="st-x" aria-label="Close chapter">×</button>
      <img id="st-dlg-img" alt="">
      <div class="st-dlg-body"><p class="st-kicker" id="st-dlg-k"></p><h3 id="st-dlg-h"></h3><p id="st-dlg-t"></p><p class="st-hand" id="st-dlg-c"></p></div>
    </div>`;
  $(".st-x", dlg).addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  function openChapter(i) {
    const s = C.story[i], sh = SHAPES[i % SHAPES.length];
    $("#st-dlg-img").src = `photos/${s.photo}.jpg`;
    $("#st-dlg-img").alt = galleryAlt(s.photo) || `${C.groom} and ${C.bride}: ${s.title}`;
    $("#st-dlg-k").textContent = `${s.season} · ${s.place}`;
    $("#st-dlg-h").textContent = s.title;
    $("#st-dlg-t").textContent = s.text;
    $("#st-dlg-c").textContent = `${sh.name}, ${sh.gloss.toLowerCase()}: for our ${sh.hobby}`;
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
  }

  let doneCount = 0;
  $$(".st-con").forEach((tile) => {
    const i = +tile.dataset.i, sh = SHAPES[i % SHAPES.length];
    const stars = $$(".st-star", tile), lines = $(".st-lines", tile), prog = $(".st-prog", tile);
    const autoBtn = $(".st-auto", tile), openBtn = $(".st-open", tile);
    const links = sh.path.length - 1;
    let k = 0, timer = 0;
    const mark = () => {
      stars.forEach((b, j) => {
        const lit = sh.path.slice(0, k).includes(j), next = k < sh.path.length && sh.path[k] === j;
        b.classList.toggle("lit", lit); b.classList.toggle("next", next);
        b.setAttribute("aria-label", `Star ${j + 1} of ${sh.pts.length} in ${sh.name}${next ? ", next to connect" : lit ? ", connected" : ""}`);
      });
    };
    const step = (j) => {
      if (k >= sh.path.length) return;
      if (sh.path[k] !== j) { prog.textContent = "Not that one. Follow the glowing star ✦"; tile.classList.remove("nope"); void tile.offsetWidth; tile.classList.add("nope"); return; }
      if (k > 0) {
        const a = sh.pts[sh.path[k - 1]], b = sh.pts[j];
        const ln = document.createElementNS("http://www.w3.org/2000/svg", "line");
        ln.setAttribute("x1", a[0]); ln.setAttribute("y1", a[1]); ln.setAttribute("x2", b[0]); ln.setAttribute("y2", b[1]);
        ln.setAttribute("pathLength", "1"); lines.appendChild(ln);
      }
      k++; mark();
      const made = Math.max(0, k - 1);
      prog.textContent = k >= sh.path.length ? `${sh.name} is complete ✦ all ${links} links` : `${made} of ${links} links`;
      if (k >= sh.path.length) complete();
    };
    const complete = () => {
      clearInterval(timer); timer = 0;
      tile.classList.add("done"); autoBtn.hidden = true; openBtn.hidden = false;
      doneCount++;
      $("#st-tally").textContent = doneCount >= C.story.length ? `All ${C.story.length} constellations connected. The whole story is in the sky ✦` : `${doneCount} of ${C.story.length} constellations connected`;
      Sky.shoot(doneCount >= C.story.length ? 6 : 1);
      setTimeout(() => { openChapter(i); }, REDUCE ? 0 : 700);
    };
    stars.forEach((b) => b.addEventListener("click", () => { if (!timer) step(+b.dataset.j); }));
    autoBtn.addEventListener("click", () => {
      if (timer) return;
      if (REDUCE) { while (k < sh.path.length) step(sh.path[k]); return; }
      autoBtn.disabled = true;
      step(sh.path[k]);
      timer = setInterval(() => { if (k < sh.path.length) step(sh.path[k]); }, 260);
    });
    openBtn.addEventListener("click", () => openChapter(i));
    mark();
  });

  // ---------- Event orbits ----------
  const orbit = $("#st-orbit"), planets = $$(".st-planet", orbit), panel = $("#st-ev");
  const ang = planets.map((p) => { const d = +p.dataset.d, i = +p.dataset.i, n = days[d].items.length; return -Math.PI / 2 + i * Math.PI * 2 / n + d * .9; });
  let hold = false;
  const place = () => planets.forEach((p, k) => {
    const r = R_ORBIT[+p.dataset.d] / 400 * 100;
    p.style.left = (50 + Math.cos(ang[k]) * r).toFixed(3) + "%";
    p.style.top = (50 + Math.sin(ang[k]) * r).toFixed(3) + "%";
  });
  place();
  viewLoop(orbit, (dt) => {
    if (hold) return;
    planets.forEach((p, k) => { ang[k] += dt / 1000 * (+p.dataset.d ? .045 : .07); });
    place();
  });
  orbit.addEventListener("pointerenter", () => { hold = true; });
  orbit.addEventListener("pointerleave", () => { hold = false; });
  orbit.addEventListener("focusin", () => { hold = true; });
  orbit.addEventListener("focusout", () => { hold = false; });
  function selectEvent(p) {
    planets.forEach((x) => x.setAttribute("aria-pressed", String(x === p)));
    const d = days[+p.dataset.d], e = d.items[+p.dataset.i];
    panel.style.setProperty("--a", e.colors[0]); panel.style.setProperty("--b", e.colors[1]);
    panel.innerHTML = `<p class="st-kicker">${esc(d.day)}</p>
      <h3><span class="st-ev-ic" aria-hidden="true">${esc(e.icon)}</span>${esc(e.name)} <span lang="hi" class="st-hi">${esc(e.hindi)}</span></h3>
      <p class="st-ev-time">${esc(e.time)}</p><p>${esc(e.note)}</p>
      <p class="st-ev-dress"><i aria-hidden="true"></i>Dress colour: <b>${esc(e.dress)}</b></p>`;
  }
  planets.forEach((p) => p.addEventListener("click", () => selectEvent(p)));
  if (planets[0]) selectEvent(planets[0]);
  $("#st-ics").addEventListener("click", cal.ics);

  // ---------- Name a star ----------
  const KEY = "ms-stars-named";
  const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v.filter((n) => n && typeof n.name === "string").slice(-12) : []; } catch (e) { return []; } };
  const save = (l) => { try { localStorage.setItem(KEY, JSON.stringify(l.map(({ name, x, y }) => ({ name, x, y })))); } catch (e) { /* private mode */ } };
  let mine = load().map((n) => ({ name: n.name.slice(0, 24), x: +n.x || .5, y: +n.y || .3, born: 0 }));
  const namedUl = $("#st-named"), clearBtn = $("#st-nm-clear");
  const showNamed = () => {
    namedUl.innerHTML = mine.map((n) => `<li><span aria-hidden="true">✦</span> ${esc(n.name)}</li>`).join("");
    clearBtn.hidden = !mine.length; Sky.addNamed(mine);
  };
  showNamed();
  $("#st-name-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const inp = $("#st-nm"), msg = $("#st-nm-msg");
    const name = inp.value.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 24);
    if (!name) { msg.textContent = "Please write a name for your star."; inp.focus(); return; }
    const side = mine.length % 2, n = { name, x: side ? .8 + Math.random() * .1 : .03 + Math.random() * .1, y: .14 + Math.random() * .6, born: performance.now() };
    mine = [...mine, n].slice(-12); save(mine); showNamed();
    msg.textContent = `A new star called “${name}” now shines in your sky. Look up ✦`;
    inp.value = "";
  });
  clearBtn.addEventListener("click", () => { mine = []; save(mine); showNamed(); $("#st-nm-msg").textContent = "Your stars have gently set."; $("#st-nm").focus(); });

  // ---------- Telescope gallery ----------
  const tel = $("#st-tel"), lens = $("#st-lens"), photosLayer = $(".st-tel-photos", tel), cap = $("#st-tel-cap");
  const cols = Math.ceil(Math.sqrt(totalImgs)), rows = Math.ceil(totalImgs / cols);
  photosLayer.style.setProperty("--cols", cols); photosLayer.style.setProperty("--rows", rows);
  let lx = .5, ly = .5, touched = false, dragged = false, tAuto = 0, lastCell = -1;
  const lensR = () => lens.offsetWidth / 2;
  const cellAt = () => Math.min(totalImgs - 1, Math.floor(ly * rows) * cols + Math.floor(lx * cols));
  function setLens(x, y, announce) {
    lx = Math.max(0, Math.min(1, x)); ly = Math.max(0, Math.min(1, y));
    const w = tel.clientWidth, h = tel.clientHeight, r = lensR();
    const X = lx * w, Y = ly * h;
    tel.style.setProperty("--lx", X + "px"); tel.style.setProperty("--ly", Y + "px"); tel.style.setProperty("--lr", (r - 4) + "px");
    lens.style.transform = `translate(${X - r}px, ${Y - r}px)`;
    const c = cellAt();
    if (announce && c !== lastCell) { lastCell = c; cap.textContent = "In view: " + C.gallery[c].alt; }
  }
  setLens(.5, .5, false);
  addEventListener("resize", () => setLens(lx, ly, false));
  viewLoop(tel, (dt) => {
    if (touched) return;
    tAuto += dt / 1000;
    setLens(.5 + Math.sin(tAuto * .35) * .36, .5 + Math.sin(tAuto * .5 + 1) * .34, false);
  });
  const fromEvent = (e) => { const r = tel.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  let dragId = null, sx = 0, sy = 0;
  lens.addEventListener("pointerdown", (e) => {
    touched = true; dragged = false; dragId = e.pointerId; sx = e.clientX; sy = e.clientY;
    lens.setPointerCapture(e.pointerId); tel.classList.add("used");
  });
  lens.addEventListener("pointermove", (e) => {
    if (dragId !== e.pointerId) return;
    if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 6) dragged = true;
    if (dragged) { const p = fromEvent(e); setLens(p[0], p[1], true); }
  });
  const endDrag = () => { dragId = null; };
  lens.addEventListener("pointerup", endDrag); lens.addEventListener("pointercancel", endDrag);
  tel.addEventListener("click", (e) => {
    if (e.target.closest(".st-lens")) return;
    touched = true; tel.classList.add("used"); const p = fromEvent(e); setLens(p[0], p[1], true);
  });
  lens.addEventListener("click", () => { if (dragged) { dragged = false; return; } touched = true; openLb(cellAt()); });
  lens.addEventListener("keydown", (e) => {
    const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!m) return;
    e.preventDefault(); touched = true; tel.classList.add("used");
    setLens(lx + m[0] / cols, ly + m[1] / rows, true);
  });
  lens.addEventListener("focus", () => { touched = true; setLens((Math.floor(lx * cols) + .5) / cols, (Math.floor(ly * rows) + .5) / rows, true); });

  // Lightbox
  const lb = $("#st-lb");
  lb.innerHTML = `<div class="st-lb-in">
    <button type="button" class="st-x" aria-label="Close photo">×</button>
    <figure><img id="st-lb-img" alt=""><figcaption id="st-lb-cap" aria-live="polite"></figcaption></figure>
    <div class="st-lb-nav"><button type="button" class="st-btn" data-go="-1">← Previous</button><button type="button" class="st-btn" data-go="1">Next →</button></div></div>`;
  let lbI = 0;
  function showLb(i) {
    lbI = (i + totalImgs) % totalImgs;
    const g = C.gallery[lbI];
    $("#st-lb-img").src = `photos/${g.id}.jpg`; $("#st-lb-img").alt = g.alt;
    $("#st-lb-cap").textContent = `MS ${g.id} · ${g.alt} (${lbI + 1} of ${totalImgs})`;
  }
  function openLb(i) { showLb(i); if (typeof lb.showModal === "function") lb.showModal(); else lb.setAttribute("open", ""); }
  $(".st-x", lb).addEventListener("click", () => lb.close());
  lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
  $$("[data-go]", lb).forEach((b) => b.addEventListener("click", () => showLb(lbI + +b.dataset.go)));
  lb.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") showLb(lbI - 1); if (e.key === "ArrowRight") showLb(lbI + 1); });
  $$(".st-thumb").forEach((b) => b.addEventListener("click", () => openLb(+b.dataset.i)));

  // ---------- RSVP: make a wish ----------
  window.MSRsvp.mount($("#st-form"), { source: "stars", submitLabel: "Make a wish ✦",
    onSuccess: (yes) => {
      const card = $(".st-moon-card").getBoundingClientRect();
      if (yes) {
        Sky.burst(card.left + card.width / 2, Math.max(60, card.top + 40));
        FX.confetti({ colors: STARLIGHT, count: 180, y: innerHeight / 3 });
      } else Sky.shoot(1);
    } });

  // ---------- Lovetags ----------
  $$(".st-tag").forEach((b) => b.addEventListener("click", () => {
    const msg = $(".st-tag-msg");
    (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.tag) : Promise.reject())
      .then(() => { msg.textContent = `Copied ${b.dataset.tag} ✓`; }, () => { msg.textContent = b.dataset.tag; });
  }));

  // ---------- Reveal ----------
  FX.reveal(".st-head, .st-con, .st-orbit-wrap, .st-venue, .st-travel li, .st-name-form, .st-tel, .st-moon-card, .st-seal");

  // Scratch/preview helper: ?view=<section id> jumps there instantly
  const v = new URLSearchParams(location.search).get("view");
  if (v && document.getElementById(v)) document.getElementById(v).scrollIntoView();
})();
