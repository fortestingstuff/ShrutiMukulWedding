/* AIR SHAADI: a boarding-pass / airport themed wedding invite.
 * Flow: paper boarding pass (tear along the perforation) -> terminal:
 * hero + "Boarding in" split-flap countdown -> Solari departures board
 * (events as flights) -> flight path with story layovers -> passport with
 * two holders + ink stamps -> travel history (arrivals board of trips, each
 * opening her shot + his shot) -> visa-photo gallery + lightbox -> in-flight safety card
 * (travel + venue) -> baggage-tag lovetags -> check-in (RSVP) that prints
 * a personal boarding pass.
 */
(function () {
  "use strict";
  const C = window.CONFIG, FX = window.MSFx;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const R = FX.reduce;
  const photo = (id, sm) => `photos/${id}${sm ? "-sm" : ""}.jpg`;
  const up = (s) => String(s).toUpperCase();
  const city = (s) => String(s).split(",")[0].trim();
  const surname = (s) => String(s).trim().split(/\s+/).pop();
  const vParts = C.venueAddress.split(",");
  const vState = (vParts[vParts.length - 2] || "").replace(/\d+/g, "").trim() || "India";
  const FLIGHT = "MS 2027";
  const MARIGOLD = ["#f2a007", "#e8740c", "#13294b", "#c3195d", "#fff4d6", "#2f6b3a"];

  // Every interval/timeout we start lives here so it can be cleared.
  const timers = new Set();
  const every = (fn, ms) => { const id = setInterval(fn, ms); timers.add(id); return id; };
  const stop = (id) => { clearInterval(id); timers.delete(id); };
  addEventListener("pagehide", () => { timers.forEach((id) => clearInterval(id)); timers.clear(); });

  // ---------- Optional cabin sounds (WebAudio, OFF until the user turns them on) ----------
  const Sound = {
    on: false, ac: null, last: 0,
    ctx() {
      if (!this.ac) { try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ac = null; } }
      return this.ac;
    },
    tone(f, t0, dur, vol, type) {
      const ac = this.ctx(); if (!ac) return;
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0;
      o.type = type || "sine"; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01);
      g.gain.exponentialRampToValueAtTime(.0005, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .05);
    },
    tick() {
      if (!this.on) return;
      const now = performance.now(); if (now - this.last < 40) return; this.last = now;
      this.tone(2200 + Math.random() * 600, 0, .025, .04, "square");
    },
    chime() { if (this.on) { this.tone(784, 0, 1.1, .18); this.tone(622, .45, 1.4, .18); } },
    thump() { if (this.on) { this.tone(90, 0, .25, .35, "triangle"); this.tone(45, 0, .3, .3); } },
    tear() {
      if (!this.on) return;
      for (let i = 0; i < 14; i++) this.tone(900 + Math.random() * 2400, i * .028, .03, .05, "sawtooth");
    }
  };

  // ---------- Deterministic barcodes ----------
  function rng(seed) {
    let s = 2166136261;
    for (const ch of String(seed)) s = Math.imul(s ^ ch.charCodeAt(0), 16777619) >>> 0;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }
  function bars(r, w, y, h) {
    let x = 0, out = "";
    while (x < w) {
      const bw = 1 + Math.floor(r() * 3), gap = 1 + Math.floor(r() * 2.6);
      if (x + bw > w) break;
      out += `<rect x="${x}" y="${y}" width="${bw}" height="${h}"/>`;
      x += bw + gap;
    }
    return out;
  }
  const barcode = (seed, w, h) => `<svg class="bc" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true" focusable="false"><g fill="currentColor">${bars(rng(seed), w, 0, h)}</g></svg>`;
  function pdf417(seed, w, rows) {
    const r = rng(seed); let out = "";
    for (let i = 0; i < rows; i++) {
      out += `<rect x="0" y="${i * 4}" width="8" height="4"/><rect x="10" y="${i * 4}" width="1" height="4"/><rect x="13" y="${i * 4}" width="1" height="4"/>`;
      out += `<g transform="translate(18 0)">${bars(r, w - 36, i * 4, 4)}</g>`;
      out += `<rect x="${w - 14}" y="${i * 4}" width="7" height="4"/><rect x="${w - 4}" y="${i * 4}" width="2" height="4"/>`;
    }
    return `<svg class="pdf" viewBox="0 0 ${w} ${rows * 4}" preserveAspectRatio="none" aria-hidden="true" focusable="false"><g fill="currentColor">${out}</g></svg>`;
  }

  // ---------- Split-flap cells ----------
  const CHARS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-·♥";
  const flaps = (text, n, cls) => {
    const s = up(text).padEnd(n, " ").slice(0, n);
    return `<span class="flaps ${cls || ""}">${Array.from(s).map((c) => `<span class="fl" data-c="${esc(c)}"><i>${R ? esc(c) : " "}</i></span>`).join("")}</span>`;
  };
  function setFlap(cell, ch, anim) {
    const i = cell.firstElementChild;
    if (i.textContent === ch) return;
    i.textContent = ch;
    if (anim && i.animate) i.animate([{ transform: "rotateX(80deg)", filter: "brightness(.55)" }, { transform: "rotateX(0)", filter: "none" }], { duration: 70, easing: "ease-out" });
  }
  // Each cell steps through CHARS (like a real Solari board) until it lands on its letter.
  function runFlaps(cells, opts) {
    opts = opts || {};
    if (R) { cells.forEach((c) => setFlap(c, c.dataset.c, false)); return 0; }
    const st = cells.map((el, k) => {
      const tgt = CHARS.indexOf(el.dataset.c);
      return { el, tgt: tgt < 0 ? 0 : tgt, cur: opts.fromBlank === false ? Math.max(0, CHARS.indexOf(el.firstElementChild.textContent)) : 0,
        wait: (opts.delay ? opts.delay(el, k) : k) | 0, raw: el.dataset.c };
    });
    if (opts.fromBlank !== false) st.forEach((s) => setFlap(s.el, " ", false));
    const id = every(() => {
      let live = 0;
      st.forEach((s) => {
        if (s.wait > 0) { s.wait--; live++; return; }
        if (s.cur === s.tgt) { if (CHARS.indexOf(s.raw) < 0) setFlap(s.el, s.raw, true); return; }
        s.cur = (s.cur + 1) % CHARS.length; live++;
        setFlap(s.el, CHARS[s.cur], true);
      });
      if (live) Sound.tick(); else stop(id);
    }, 42);
    return id;
  }

  // ---------- Data ----------
  const evs = C.events.flatMap((d, di) => d.items.map((e, i) => {
    const n = (String(d.short).match(/\d+/) || [String(di + 1)])[0];
    return Object.assign({ day: d.day, short: d.short, code: "MS" + n + (i + 1) }, e);
  }));
  const lastId = evs.length ? evs[evs.length - 1].id : "";
  const status = (e) => (e.id === lastId ? "Forever" : "On time");
  const W_NAME = Math.max(6, ...evs.map((e) => e.name.length));
  const W_DRESS = Math.max(6, ...evs.map((e) => e.dress.length));
  const W_CODE = Math.max(5, ...evs.map((e) => e.code.length));
  const cal = FX.calendarLinks(C);
  // Instagram portraits + trips (same place, two cameras).
  const IG = C.insta || { bride: [], groom: [], trips: [] };
  const pick = (list, id) => list.find((p) => p.id === id) || list[0] || null;
  const HOLDERS = [
    { pic: pick(IG.groom, "ig-m-bandhgala"), full: C.groomFull, given: C.groom, home: C.groomHome, no: "M" },
    { pic: pick(IG.bride, "ig-s-portrait"), full: C.brideFull, given: C.bride, home: C.brideHome, no: "S" }
  ];
  const TRIPS = IG.trips.map((t, i) => Object.assign({ code: "MS" + String(i + 1).padStart(3, "0"), i }, t));
  const W_TRIP = Math.max(6, ...TRIPS.map((t) => t.place.length));
  // Place names flap word by word so a long name can wrap on a phone.
  const wflaps = (text) => String(text).split(/\s+/).map((w) => flaps(w, w.length)).join("");
  const families = `${surname(C.groomFull)} &amp; ${surname(C.brideFull)}`;

  // ---------- The paper boarding pass (gate) ----------
  const gate = $("#bp-gate"), site = $("#bp-site");
  const passFields = [
    ["Flight", FLIGHT], ["Date", C.dateText], ["Gate", "Mandap"],
    ["Seat", "Front Row"], ["Class", "Family First"], ["Boarding", "With love"]
  ];
  gate.className = "bp-gate";
  gate.innerHTML = `
    <div class="bp-runway" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <section class="bp-gate-in" aria-labelledby="bp-gate-h">
      <p class="bp-sign mono" aria-hidden="true"><span>Gate</span><b>Mandap</b><span class="bp-sign-arrow">→</span></p>
      <h1 id="bp-gate-h" class="sr-only">Your boarding pass to the wedding of ${esc(C.groom)} and ${esc(C.bride)}</h1>
      <div class="bp-pass" id="bp-pass">
        <div class="bp-pmain">
          <div class="bp-phead">
            <span class="bp-plogo" aria-hidden="true">${window.MSLogo()}</span>
            <span class="bp-air">Air Shaadi<small lang="hi">एयर शादी</small></span>
            <span class="bp-ptype mono">Boarding pass</span>
          </div>
          <div class="bp-pbody">
            <div class="bp-pax"><span class="lbl">Passenger</span><b>Our Dear Guest</b>
              <span class="bp-pax-sub">to the wedding of ${esc(C.groomFull)} &amp; ${esc(C.brideFull)}</span></div>
            <div class="bp-od">
              <div><b class="mono">SEA</b><span>Seattle</span></div>
              <span class="bp-od-line" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" fill="currentColor" transform="rotate(90 12 12)"/></svg></span>
              <div><b class="mono">DEL</b><span>Delhi</span></div>
            </div>
            <dl class="bp-grid">${passFields.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd class="mono">${esc(v)}</dd></div>`).join("")}</dl>
          </div>
          <div class="bp-pfoot">${pdf417("MS2027-" + C.groom + C.bride, 300, 9)}
            <p class="mono">Operated by the ${families} families · Destination: ${esc(C.venueName)}</p></div>
        </div>
        <div class="bp-stub" aria-hidden="true">
          <span class="bp-stub-air">Air Shaadi</span>
          <dl class="bp-sgrid">
            <div><dt>Passenger</dt><dd>Our Dear Guest</dd></div>
            <div><dt>Flight</dt><dd class="mono">${FLIGHT}</dd></div>
            <div><dt>Route</dt><dd class="mono">SEA → DEL</dd></div>
            <div><dt>Seat</dt><dd class="mono">Front Row</dd></div>
            <div><dt>Gate</dt><dd class="mono">Mandap</dd></div>
          </dl>
          <div class="bp-sbar">${barcode("stub" + C.weddingStart, 160, 40)}</div>
        </div>
      </div>
      <button class="bp-tear" id="bp-tear" type="button"><span aria-hidden="true">✂</span> Tear along the perforation to board</button>
      <p class="bp-gate-hint">Or tap the pass. Press <kbd>Enter</kbd> on the button.</p>
    </section>`;

  document.body.classList.add("bp-locked");
  site.inert = true;
  site.setAttribute("aria-hidden", "true");
  let torn = false;
  function tear() {
    if (torn) return;
    torn = true;
    Sound.tear(); setTimeout(() => Sound.chime(), 500);
    gate.classList.add("torn");
    const done = () => {
      gate.hidden = true;
      document.body.classList.remove("bp-locked");
      site.inert = false; site.removeAttribute("aria-hidden");
      $("#bp-hero-h").focus({ preventScroll: true });
      startSite();
    };
    if (R) done(); else setTimeout(done, 1700);
  }
  $("#bp-tear").addEventListener("click", tear);
  $("#bp-pass").addEventListener("click", tear);
  $("#bp-skip").addEventListener("click", () => tear());
  $("#bp-tear").focus({ preventScroll: true });

  // ---------- Header ----------
  const NAV = [["departures", "Departures"], ["route", "Flight path"], ["passport", "Passport"], ["travels", "Travel history"], ["gallery", "Visa photos"], ["safety", "Safety card"]];
  if (window.MSExtras) { NAV.splice(1, 0, ["dress", "Dress"]); NAV.push(["cabin", "Cabin"]); }
  $("#bp-top").innerHTML = `
    <a class="bp-brand" href="#bp-main"><span class="bp-brand-fin" aria-hidden="true">${window.MSLogo()}</span><span>Air Shaadi</span></a>
    <nav class="bp-nav" aria-label="Sections"><ul>${NAV.map(([id, l]) => `<li><a href="#${id}">${l}</a></li>`).join("")}</ul></nav>
    <button class="bp-snd" id="bp-snd" type="button" aria-pressed="false"><span aria-hidden="true">🔇</span><span class="bp-snd-t">Cabin sounds off</span></button>
    <a class="bp-btn sm" href="#checkin">Check-in</a>`;
  $("#bp-snd").addEventListener("click", (e) => {
    const b = e.currentTarget; Sound.on = !Sound.on;
    b.setAttribute("aria-pressed", String(Sound.on));
    b.firstElementChild.textContent = Sound.on ? "🔊" : "🔇";
    b.lastElementChild.textContent = Sound.on ? "Cabin sounds on" : "Cabin sounds off";
    if (Sound.on) { const ac = Sound.ctx(); if (ac && ac.resume) ac.resume(); Sound.chime(); }
  });

  // ---------- Map geometry ----------
  const proj = (lon, lat) => [((lon + 180) * 1000 / 360), ((90 - lat) * 500 / 180)];
  const poly = (pts) => "M" + pts.map(([a, b]) => proj(a, b).map((v) => v.toFixed(1)).join(" ")).join(" L") + "Z";
  const LAND = [
    [[-168, 66], [-140, 70], [-95, 72], [-80, 63], [-60, 55], [-55, 48], [-67, 45], [-75, 38], [-81, 30], [-80, 25], [-90, 29], [-97, 26], [-97, 18], [-88, 15], [-83, 9], [-78, 8], [-90, 14], [-105, 20], [-110, 23], [-117, 32], [-124, 40], [-124, 48], [-135, 58], [-150, 60], [-165, 60]],
    [[-80, 10], [-62, 11], [-50, 0], [-35, -7], [-40, -22], [-48, -28], [-58, -38], [-65, -55], [-72, -50], [-72, -30], [-70, -18], [-81, -5]],
    [[-55, 60], [-45, 60], [-20, 70], [-22, 82], [-60, 82], [-70, 77]],
    [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [5, 52], [8, 57], [5, 62], [15, 69], [30, 71], [45, 68], [60, 70], [80, 73], [105, 78], [140, 72], [170, 70], [180, 66], [160, 60], [155, 52], [142, 47], [135, 43], [129, 35], [121, 31], [122, 25], [110, 20], [106, 10], [100, 13], [98, 8], [100, 2], [104, 1], [98, 16], [92, 22], [88, 22], [80, 15], [78, 8], [73, 18], [72, 22], [67, 25], [57, 25], [52, 27], [56, 24], [59, 22], [52, 16], [44, 12], [42, 16], [35, 28], [34, 32], [27, 37], [25, 40], [20, 40], [15, 38], [12, 44], [8, 44], [3, 42], [-5, 36]],
    [[-17, 21], [-10, 30], [-5, 36], [10, 37], [20, 32], [32, 31], [35, 28], [43, 12], [51, 12], [40, -5], [40, -15], [35, -25], [28, -34], [18, -34], [12, -17], [13, -5], [9, 4], [-8, 5], [-17, 14]],
    [[114, -22], [122, -17], [131, -12], [137, -12], [142, -11], [146, -19], [153, -26], [150, -37], [140, -38], [131, -31], [115, -34]],
    [[-6, 50], [-3, 58], [1, 53], [-4, 50]],
    [[130, 31], [136, 34], [141, 41], [140, 36], [135, 33]]
  ];
  const CITY = {
    HYD: { p: proj(78.5, 17.4), name: "Hyderabad", code: "HYD" },
    SEA: { p: proj(-122.3, 47.6), name: "Seattle", code: "SEA" },
    DEL: { p: proj(77.2, 28.6), name: "Delhi · Home", code: "DEL" }
  };
  const [hx, hy] = CITY.HYD.p, [sx, sy] = CITY.SEA.p, [dx, dy] = CITY.DEL.p;
  const LEG1 = `M${hx} ${hy} C 640 30, 300 20, ${sx} ${sy}`;
  const LEG2 = `C 300 230, 560 250, ${dx} ${dy}`;
  const stopOf = (place) => /seattle/i.test(place) ? "SEA" : /hyderabad/i.test(place) ? "HYD" : "DEL";

  // ---------- Passport stamps ----------
  const STAMPS = [
    { place: city(C.groomHome), top: "Arrival", mid: "♥", sub: `${C.groom}'s home`, ink: "#a3203a", shape: "circle", r: -12 },
    { place: city(C.brideHome), top: "Arrival", mid: "♥", sub: `${C.bride}'s home`, ink: "#1f4e9c", shape: "rect", r: 9 },
    { place: (C.story[0] && C.story[0].place) || "Hyderabad", top: "Entry", mid: "Met", sub: "Two engineers", ink: "#2f6b3a", shape: "oval", r: -6 },
    { place: "Seattle", top: "Admitted", mid: "Home", sub: "Team for life", ink: "#6b2fa0", shape: "rect", r: -14 },
    { place: vState, top: "Final destination", mid: "Mandap", sub: C.dateText, ink: "#b4530a", shape: "circle", r: 7, big: true }
  ];
  let sid = 0;
  function stampSvg(s) {
    const id = "st" + (++sid), P = esc(up(s.place)), T = esc(up(s.top)), M = esc(up(s.mid)), S = esc(up(s.sub));
    if (s.shape === "rect") {
      return `<svg viewBox="0 0 220 150" aria-hidden="true" focusable="false"><g filter="url(#bp-ink)" fill="none" stroke="currentColor">
        <rect x="6" y="6" width="208" height="138" rx="10" stroke-width="5"/><rect x="16" y="16" width="188" height="118" rx="4" stroke-width="2"/>
        <g fill="currentColor" stroke="none" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800">
          <text x="110" y="42" font-size="15" letter-spacing="3">${T}</text>
          <text x="110" y="82" font-size="${Math.min(28, 176 / (s.place.length * .62)).toFixed(1)}" letter-spacing="1">${P}</text>
          <text x="110" y="118" font-size="13" letter-spacing="2">${S}</text></g>
        <path d="M30 92 H190" stroke-width="2" stroke-dasharray="6 4"/></g></svg>`;
    }
    const oval = s.shape === "oval";
    return `<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false"><g filter="url(#bp-ink)" fill="none" stroke="currentColor">
      ${oval ? `<ellipse cx="100" cy="100" rx="94" ry="70" stroke-width="5"/><ellipse cx="100" cy="100" rx="82" ry="58" stroke-width="2"/>`
        : `<circle cx="100" cy="100" r="92" stroke-width="5"/><circle cx="100" cy="100" r="66" stroke-width="2"/>`}
      <defs><path id="${id}a" d="${oval ? "M24 100 A76 52 0 0 1 176 100" : "M22 100 A78 78 0 0 1 178 100"}"/><path id="${id}b" d="${oval ? "M18 100 A82 60 0 0 0 182 100" : "M14 100 A86 86 0 0 0 186 100"}"/></defs>
      <g fill="currentColor" stroke="none" font-family="JetBrains Mono, monospace" font-weight="800">
        <text font-size="${oval ? 14 : 16}" letter-spacing="2"><textPath href="#${id}a" startOffset="50%" text-anchor="middle">${P}</textPath></text>
        <text font-size="11" letter-spacing="2"><textPath href="#${id}b" startOffset="50%" text-anchor="middle">${S}</textPath></text>
        <text x="100" y="${oval ? 94 : 90}" font-size="11" text-anchor="middle" letter-spacing="2">${T}</text>
        <text x="100" y="${oval ? 120 : 122}" font-size="${M.length > 4 ? 24 : 30}" text-anchor="middle">${M}</text></g>
      <path d="M${oval ? 50 : 52} ${oval ? 100 : 98} H${oval ? 150 : 148}" stroke-width="2"/></g></svg>`;
  }

  // ---------- Page-specific copy ----------
  const ANNOUNCE = [
    `Flight ${FLIGHT} to the Mandap is now boarding`,
    "Passengers with dancing shoes may proceed to Gate: Sangeet",
    "Kindly keep your phones on. Photos are mandatory",
    "Baggage allowance: unlimited love, two suitcases of mithai",
    `Families ${surname(C.groomFull)} and ${surname(C.brideFull)} welcome you on board`,
    "Turbulence expected during the baraat. Please dance accordingly"
  ];
  const SAFETY_FUN = [
    { icon: "🙌", title: "Brace position", text: "Lean forward, arms up, shoulders moving. Applies to bhangra only." },
    { icon: "🤧", title: "Oxygen & tissues", text: "During the vidaai, secure your own tissue first before helping the person next to you." },
    { icon: "🚪", title: "Emergency exits", text: "There are none. Once the dhol starts, nobody leaves the dance floor." }
  ];
  const tagColors = ["#f2a007", "#e8740c", "#c3195d", "#2f6b3a", "#1f4e9c"];
  const stopNames = { HYD: "Hyderabad", SEA: "Seattle", DEL: "Home" };
  // Extras: couple-on-a-scooter for the first Hyderabad layover, plus scratch / dress / badges.
  const SCOOT = window.MSScooter ? window.MSScooter({ animate: true }) : "";
  const scootAt = C.story.findIndex((s) => stopOf(s.place) === "HYD");
  const X = window.MSExtras;

  // ---------- Terminal (main site) ----------
  $("#bp-main").innerHTML = `
  <section class="bp-hero" aria-labelledby="bp-hero-h">
    <div class="bp-sky" aria-hidden="true">
      <i class="cl c1"></i><i class="cl c2"></i><i class="cl c3"></i>
      <svg class="bp-fly" viewBox="0 0 120 40"><path d="M0 22 H70" class="trail"/><path d="M118 20 L96 17 L82 4 L76 4 L84 17 L70 18 L64 11 L60 11 L63 20 L60 29 L64 29 L70 22 L84 23 L76 36 L82 36 L96 23 L118 20Z" fill="currentColor"/></svg>
    </div>
    <div class="bp-hero-copy">
      <p class="bp-kick mono">Flight ${FLIGHT} · SEA <span aria-hidden="true">✈</span><span class="sr-only">to</span> DEL · Gate: Mandap</p>
      <p class="bp-ganesh" lang="hi">॥ श्री गणेशाय नमः ॥</p>
      <h1 id="bp-hero-h" tabindex="-1"><span class="w" style="--i:0">${esc(C.groom)}</span> <em class="w" style="--i:1">&amp;</em> <span class="w" style="--i:2">${esc(C.bride)}</span></h1>
      <p class="bp-sub">Two software engineers are flying home from Seattle to get married, and your name is on the passenger list.</p>
      <p class="bp-date mono">${esc(C.dateText)} · ${esc(C.venueName)}, ${esc(vState)}</p>
      <div class="bp-cd" role="timer" aria-labelledby="bp-cd-l">
        <p class="bp-cd-l mono" id="bp-cd-l">Boarding in</p>
        <div class="bp-cd-g" aria-hidden="true">
          ${[["d", "Days", 3], ["h", "Hrs", 2], ["m", "Min", 2], ["s", "Sec", 2]].map(([k, l, n]) => `<div class="bp-cd-u"><span class="flaps cd" data-k="${k}">${Array.from({ length: n }, () => `<span class="fl" data-c="0"><i>0</i></span>`).join("")}</span><small class="mono">${l}</small></div>`).join("")}
        </div>
        <p class="sr-only" id="bp-cd-sr" aria-live="off"></p>
      </div>
      <div class="bp-cta"><a class="bp-btn" href="#checkin">Check in now</a><a class="bp-btn ghost" href="#departures">View departures</a></div>
    </div>
    <div class="bp-tail" aria-hidden="true">
      <div class="bp-fin"><span class="bp-fin-stripe"></span><span class="bp-fin-logo">${window.MSLogo()}</span><span class="bp-fin-reg mono">VT-MS27</span></div>
      <div class="bp-body"><span class="bp-windows">${"<i></i>".repeat(9)}</span><span class="bp-livery mono">Air Shaadi</span></div>
    </div>
  </section>

  <div class="bp-ticker" aria-hidden="true"><div>${[...ANNOUNCE, ...ANNOUNCE].map((a) => `<span>📢 ${esc(a)}</span>`).join("")}</div></div>

  ${X ? `<section class="bp-sec bp-lotto" id="lucky-draw" aria-labelledby="lt-h">
    <p class="bp-kick">Lucky draw · <span lang="hi">लकी ड्रॉ</span></p>
    <h2 class="bp-h" id="lt-h">Scratch to reveal your flight date</h2>
    <p class="bp-note">Every passenger wins. Scratch the gold panel, or select Reveal.</p>
    <div class="bp-ticket">
      <div class="bp-ticket-main">
        <div class="bp-ticket-top mono" aria-hidden="true"><span>Air Shaadi · Lucky draw</span><span>Ticket No. MS-2027-♥</span></div>
        <div id="bp-scratch"></div>
      </div>
      <div class="bp-ticket-stub" aria-hidden="true">
        <span class="bp-ticket-win mono">Winner</span>
        <b class="mono">${FLIGHT}</b>
        <span class="mono">SEA → DEL</span>
        <span class="mono">Gate: Mandap</span>
        ${barcode("lotto" + C.weddingStart, 120, 34)}
      </div>
    </div>
  </section>` : ""}

  <section class="bp-sec bp-dep" id="departures" aria-labelledby="dep-h">
    <p class="bp-kick">Departures · <span lang="hi">प्रस्थान</span></p>
    <h2 class="bp-h" id="dep-h">Today's celebrations</h2>
    <p class="bp-note">All flights depart from ${esc(C.venueName)}. Timings will be announced. Select a flight for details.</p>
    <div class="bp-board" id="bp-board" style="--nc:${W_CODE};--nn:${W_NAME};--nd:${W_DRESS}">
      <div class="bp-board-top"><span class="mono">✈ Departures</span><span class="bp-clock mono" id="bp-clock" aria-hidden="true">--:--</span>
        <button class="bp-refresh" id="bp-refresh" type="button">↻ Refresh board</button></div>
      <div class="bp-bhead mono" aria-hidden="true"><span>Flight</span><span>Destination</span><span>Time</span><span>Gate · Dress</span><span>Status</span></div>
      ${C.events.map((d) => `<h3 class="bp-bday mono">${esc(d.day)}</h3>
        <ul class="bp-rows">${evs.filter((e) => e.day === d.day).map((e) => `<li>
          <button class="bp-row" type="button" id="dr-${esc(e.id)}" aria-expanded="false" aria-controls="dd-${esc(e.id)}">
            <span class="sr-only">Flight ${esc(e.code)} to ${esc(e.name)}. ${esc(e.time)}. Gate colour ${esc(e.dress)}. ${esc(status(e))}.</span>
            <span class="bp-c code" aria-hidden="true">${flaps(e.code, W_CODE)}</span>
            <span class="bp-c dest" aria-hidden="true">${flaps(e.name, W_NAME)}</span>
            <span class="bp-c time mono" aria-hidden="true">${esc(e.time)}</span>
            <span class="bp-c gate" aria-hidden="true"><i class="sw" style="--a:${esc(e.colors[0])};--b:${esc(e.colors[1])}"></i>${flaps(e.dress, W_DRESS)}</span>
            <span class="bp-c stat ${e.id === lastId ? "gold" : ""}" aria-hidden="true">${flaps(status(e), 7)}</span>
            <span class="bp-c chev" aria-hidden="true">▾</span>
          </button>
          <div class="bp-dd" id="dd-${esc(e.id)}" role="region" aria-labelledby="dr-${esc(e.id)}" hidden style="--a:${esc(e.colors[0])};--b:${esc(e.colors[1])}">
            <div class="bp-dd-card">
              <div class="bp-dd-band"><span class="bp-dd-ic" aria-hidden="true">${e.icon}</span><div><b>${esc(e.name)}</b> <span lang="hi">${esc(e.hindi)}</span></div><span class="mono bp-dd-code">${esc(e.code)}</span></div>
              <dl class="bp-dd-grid">
                <div><dt>Date</dt><dd class="mono">${esc(e.day)}</dd></div>
                <div><dt>Departs</dt><dd class="mono">${esc(e.time)}</dd></div>
                <div><dt>Gate (dress colour)</dt><dd class="mono">${esc(e.dress)}</dd></div>
                <div><dt>Terminal</dt><dd class="mono">${esc(C.venueName)}</dd></div>
              </dl>
              <p class="bp-dd-note">${esc(e.note)}</p>
            </div>
          </div></li>`).join("")}</ul>`).join("")}
    </div>
    <div class="bp-cal"><a class="bp-btn" target="_blank" rel="noopener" href="${cal.google}">Add trip to Google Calendar</a><button class="bp-btn ghost" type="button" id="bp-ics">Apple / Outlook (.ics)</button></div>
  </section>

  ${X ? `<section class="bp-sec bp-dc" id="dress" aria-labelledby="dc-h">
    <p class="bp-kick">Baggage &amp; dress code</p>
    <h2 class="bp-h" id="dc-h">Pack for every flight</h2>
    <p class="bp-note">Each celebration has its own colours. Choose a day to see what to pack.</p>
    <div class="bp-dc-card">
      <div class="bp-card-top mono" aria-hidden="true"><span>Air Shaadi · ${FLIGHT}</span><span>In-flight service · Dress code</span></div>
      <div class="bp-dc-in" id="bp-dress"></div>
    </div>
  </section>` : ""}

  <section class="bp-sec bp-rt" id="route" aria-labelledby="rt-h">
    <p class="bp-kick">Flight path</p>
    <h2 class="bp-h" id="rt-h">Our route, with layovers</h2>
    <p class="bp-note">Scroll through the layovers and watch the plane fly.</p>
    <div class="bp-rt-wrap">
      <div class="bp-map-box">
        <svg class="bp-map" viewBox="90 30 740 300" role="img" aria-labelledby="bp-map-t">
          <title id="bp-map-t">Stylised world map. Route: Hyderabad to Seattle, then Seattle to Delhi and home.</title>
          <defs>
            <pattern id="bp-dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.7" fill="#c9b994"/></pattern>
            <linearGradient id="bp-rg" x1="0" x2="1"><stop offset="0" stop-color="#e8740c"/><stop offset="1" stop-color="#f2a007"/></linearGradient>
          </defs>
          <g class="bp-grat" aria-hidden="true">${[60, 120, 180, 240, 300].map((y) => `<path d="M0 ${y} H1000"/>`).join("")}${[200, 300, 400, 500, 600, 700, 800].map((x) => `<path d="M${x} 0 V500"/>`).join("")}</g>
          <g class="bp-land">${LAND.map((p) => `<path d="${poly(p)}"/>`).join("")}</g>
          <path id="bp-leg1" d="${LEG1}" fill="none" stroke="none"/>
          <path class="bp-route-base" d="${LEG1} ${LEG2}"/>
          <path class="bp-route-prog" id="bp-route" d="${LEG1} ${LEG2}"/>
          ${Object.values(CITY).map((c) => `<g class="bp-city" data-c="${c.code}"><circle cx="${c.p[0]}" cy="${c.p[1]}" r="9" class="halo"/><circle cx="${c.p[0]}" cy="${c.p[1]}" r="4.5"/>
            <text x="${c.p[0] + (c.code === "SEA" ? 0 : c.code === "DEL" ? -12 : 12)}" y="${c.p[1] + (c.code === "SEA" ? 26 : c.code === "DEL" ? -10 : 18)}" text-anchor="${c.code === "SEA" ? "middle" : c.code === "DEL" ? "end" : "start"}">${c.code}</text></g>`).join("")}
          <g id="bp-plane" class="bp-plane"><path d="M14 0 L4 -2 L-4 -12 L-8 -12 L-3 -2 L-10 -1.5 L-13 -6 L-15 -6 L-14 0 L-15 6 L-13 6 L-10 1.5 L-3 2 L-8 12 L-4 12 L4 2Z"/></g>
        </svg>
        <p class="bp-leg mono" id="bp-leg" aria-live="polite">Now at: Hyderabad</p>
      </div>
      <ol class="bp-lays">${C.story.map((s, i) => `<li class="bp-lay" data-i="${i}" data-stop="${stopOf(s.place)}">
        <article class="bp-lay-card">
          <p class="bp-lay-k mono">Layover ${i + 1} · ${esc(s.season)} · <b>${stopOf(s.place)}</b></p>
          <img src="${photo(s.photo, true)}" alt="${esc(C.groom)} and ${esc(C.bride)}: ${esc(s.title)}" loading="lazy" width="600" height="400">
          <h3>${esc(s.title)}</h3><p class="bp-lay-place">${esc(s.place)}</p><p>${esc(s.text)}</p>
          ${i === scootAt && SCOOT ? `<figure class="bp-scoot"><span class="bp-scoot-tag mono" aria-hidden="true">Layover souvenir · HYD</span>${SCOOT}</figure>` : ""}
        </article></li>`).join("")}</ol>
    </div>
  </section>

  <section class="bp-sec bp-pp" id="passport" aria-labelledby="pp-h">
    <p class="bp-kick">Passport · <span lang="hi">पासपोर्ट</span></p>
    <h2 class="bp-h" id="pp-h">Stamped with love</h2>
    <svg width="0" height="0" class="sr-only" aria-hidden="true" focusable="false"><filter id="bp-ink" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.55" result="m"/>
      <feComposite in="SourceGraphic" in2="m" operator="in" result="s"/>
      <feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="9" result="w"/>
      <feDisplacementMap in="s" in2="w" scale="3"/></filter></svg>
    <div class="bp-book">
      <div class="bp-page bp-data">
        <p class="bp-pp-head mono"><span>Republic of Shaadi</span><span>Passport · P&lt;MS</span></p>
        <div class="bp-holders">${HOLDERS.map((h, i) => `<div class="bp-holder">
          <figure class="bp-data-ph">${h.pic ? `<img src="${photo(h.pic.id, true)}" alt="${esc(h.pic.alt)}" loading="lazy" width="480" height="600">` : ""}<span class="bp-holo" aria-hidden="true"></span></figure>
          <dl class="bp-data-f">
            <div><dt>Holder ${i + 1} · Passport No.</dt><dd class="mono">P&lt;MS2027${esc(h.no)}</dd></div>
            <div><dt>Surname</dt><dd>${esc(surname(h.full))}</dd></div>
            <div><dt>Given name</dt><dd>${esc(h.given)}</dd></div>
            <div><dt>Place of birth</dt><dd>${esc(h.home)}</dd></div>
          </dl></div>`).join("")}</div>
        <div class="bp-data-in">
          <dl class="bp-data-f bp-data-joint">
            <div><dt>Occupation</dt><dd>Software engineers, Seattle</dd></div>
            <div><dt>Hobbies</dt><dd>Painting · cycling · gaming · badminton</dd></div>
            <div><dt>Date of issue</dt><dd>${esc(C.dateText)}</dd></div>
            <div><dt>Validity</dt><dd>Forever</dd></div>
          </dl>
        </div>
        <p class="bp-mrz mono" aria-hidden="true">P&lt;LOV${esc(up(surname(C.groomFull)))}&lt;&lt;${esc(up(C.groom))}&lt;&lt;${esc(up(C.bride))}&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;<br>MS2027&lt;&lt;7IND1102${esc(up(surname(C.brideFull)))}&lt;&lt;FOREVER&lt;&lt;&lt;&lt;&lt;&lt;06</p>
      </div>
      <div class="bp-page bp-visa-page">
        <p class="bp-pp-head mono"><span>Visas</span><span>Arrivals · Departures</span></p>
        <ul class="bp-stamps">${STAMPS.map((s, i) => `<li class="bp-stamp ${s.big ? "big" : ""}" style="--r:${s.r}deg;--ink:${s.ink};--d:${i * 0.05}s">
          ${stampSvg(s)}<span class="sr-only">Stamp: ${esc(s.place)}, ${esc(s.top)}, ${esc(s.mid === "♥" ? "" : s.mid)} ${esc(s.sub)}</span></li>`).join("")}</ul>
      </div>
    </div>
  </section>

  ${TRIPS.length ? `<section class="bp-sec bp-th" id="travels" aria-labelledby="th-h">
    <p class="bp-kick">Travel history · <span lang="hi">यात्रा इतिहास</span></p>
    <h2 class="bp-h" id="th-h">Same place, two cameras</h2>
    <p class="bp-note">Every trip we have taken together, as flown. Select an arrival to see her shot and his shot from the same spot.</p>
    <div class="bp-board bp-arr" id="bp-arr" style="--nc:5;--nn:${W_TRIP}">
      <div class="bp-board-top"><span class="mono">✈ Arrivals</span><span class="bp-arr-sub mono">${TRIPS.length} trips · 2 passengers</span></div>
      <div class="bp-ahead mono" aria-hidden="true"><span>Flight</span><span>From</span><span>Region</span><span>Status</span></div>
      <ul class="bp-rows">${TRIPS.map((t) => `<li>
        <button class="bp-row bp-arow" type="button" id="tr-${t.i}" aria-expanded="false" aria-controls="td-${t.i}">
          <span class="sr-only">Trip ${t.i + 1}: ${esc(t.place)}, ${esc(t.region)}. Landed.</span>
          <span class="bp-c code" aria-hidden="true">${flaps(t.code, 5)}</span>
          <span class="bp-c dest" aria-hidden="true">${wflaps(t.place)}</span>
          <span class="bp-c reg mono" aria-hidden="true">${esc(t.region)}</span>
          <span class="bp-c stat" aria-hidden="true">${flaps("Landed", 6)}</span>
          <span class="bp-c chev" aria-hidden="true">▾</span>
        </button>
        <div class="bp-dd bp-tdd" id="td-${t.i}" role="region" aria-labelledby="tr-${t.i}" hidden>
          <div class="bp-dd-card bp-tcard">
            <div class="bp-dd-band"><span class="bp-dd-ic" aria-hidden="true">📸</span><div><b>${esc(t.place)}</b> <span class="bp-tcard-reg">${esc(t.region)}</span></div><span class="mono bp-dd-code">${esc(t.code)}</span></div>
            <ul class="bp-tpair">${[["s", "Her shot", C.bride], ["m", "His shot", C.groom]].map(([k, lab, who]) => `<li>
              <button class="bp-tph" type="button" data-trip="${t.i}" data-k="${k}" aria-label="Open ${esc(lab.toLowerCase())}: ${esc(who)} at ${esc(t.place)}">
                <img src="${photo(t[k], true)}" alt="" loading="lazy" width="480" height="600">
                <span class="bp-tph-l mono" aria-hidden="true">${esc(lab)} · ${esc(who)}</span></button></li>`).join("")}</ul>
          </div>
        </div></li>`).join("")}</ul>
    </div>
  </section>` : ""}

  <section class="bp-sec bp-gal" id="gallery" aria-labelledby="gal-h">
    <p class="bp-kick">Visa photos</p>
    <h2 class="bp-h" id="gal-h">Approved for forever</h2>
    <p class="bp-note">Each photo has been checked by the immigration aunties. Select one to view it.</p>
    <ul class="bp-visas">${C.gallery.map((g, i) => `<li><button class="bp-visa" type="button" data-i="${i}" style="--r:${[-2, 1.5, -1, 2, -1.5, 1][i % 6]}deg" aria-label="Open photo ${i + 1}: ${esc(g.alt)}">
      <span class="bp-visa-ph"><img src="${photo(g.id, true)}" alt="" loading="lazy" width="600" height="750"></span>
      <span class="bp-visa-m mono"><b>Visa No. MS-${String(i + 1).padStart(4, "0")}</b><span>Type: Love · Multiple entry</span></span>
      <span class="bp-ok mono" aria-hidden="true">Approved</span></button></li>`).join("")}</ul>
  </section>

  <section class="bp-sec bp-safe" id="safety" aria-labelledby="sf-h">
    <p class="bp-kick">Safety information</p>
    <h2 class="bp-h" id="sf-h">Please read before you fly</h2>
    <div class="bp-card">
      <div class="bp-card-top mono"><span>Air Shaadi · ${FLIGHT}</span><span>Safety instructions · <span lang="hi">सुरक्षा निर्देश</span></span></div>
      <ol class="bp-panels">
        ${C.travel.map((t) => `<li class="bp-panel"><span class="bp-pic" aria-hidden="true">${esc(t.icon)}</span><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></li>`).join("")}
        ${SAFETY_FUN.map((t) => `<li class="bp-panel fun"><span class="bp-pic" aria-hidden="true">${t.icon}</span><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></li>`).join("")}
      </ol>
      <div class="bp-dest">
        <div class="bp-dest-t">
          <p class="bp-kick">Final destination</p>
          <h3>${esc(C.venueName)}</h3>
          <address>${esc(C.venueAddress)}</address>
          <a class="bp-btn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(C.venueName + " " + C.venueAddress)}">Get directions →</a>
        </div>
        <iframe class="bp-gmap" title="Map of ${esc(C.venueName)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
          src="https://maps.google.com/maps?q=${encodeURIComponent(C.venueName + ", " + C.venueAddress)}&amp;z=12&amp;output=embed"></iframe>
      </div>
    </div>
  </section>

  <section class="bp-sec bp-bags" aria-labelledby="bg-h">
    <p class="bp-kick">Baggage tags</p>
    <h2 class="bp-h" id="bg-h">Tag your photos</h2>
    <ul class="bp-tags">${C.lovetags.map((t, i) => `<li><button class="bp-tag" type="button" data-tag="${esc(t.tag)}" style="--c:${tagColors[i % tagColors.length]};--r:${[-3, 2, -1, 3, -2][i % 5]}deg">
      <span class="bp-tag-code mono" aria-hidden="true">MS${String(i + 1).padStart(3, "0")} · DEL</span><b>${esc(t.tag)}</b><span class="bp-tag-why">${esc(t.why)}</span>
      <span class="bp-tag-bc">${barcode(t.tag, 120, 24)}</span></button></li>`).join("")}</ul>
    <p class="bp-tag-msg" id="bp-tag-msg" role="status" aria-live="polite">Select a tag to copy it.</p>
  </section>

  ${X ? `<section class="bp-sec bp-cabin" id="cabin" aria-labelledby="cb-h">
    <p class="bp-kick">Seat selection</p>
    <h2 class="bp-h" id="cb-h">Choose your cabin: Team Bride or Team Groom</h2>
    <p class="bp-note">Pick your side before check-in, add your name, and download your cabin badge.</p>
    <div class="bp-dc-card">
      <div class="bp-card-top mono" aria-hidden="true"><span>Cabin assignment</span><span>Ladkiwale · Ladkewale · Neutral zone</span></div>
      <div class="bp-dc-in" id="bp-badges"></div>
    </div>
  </section>` : ""}

  <section class="bp-sec bp-ci" id="checkin" aria-labelledby="ci-h">
    <p class="bp-kick">Online check-in</p>
    <h2 class="bp-h" id="ci-h">Check in for Flight ${FLIGHT}</h2>
    <p class="bp-note">Check-in closes on <b>${esc(C.rsvpBy)}</b>. Your boarding pass prints right here.</p>
    <div class="bp-ci-grid">
      <div class="bp-kiosk">
        <div class="bp-kiosk-top mono"><span>Self check-in</span><span>Kiosk 07</span></div>
        <ol class="bp-steps mono" aria-label="Check-in steps"><li>Details</li><li>Reply</li><li>Print pass</li></ol>
        <div id="bp-form"></div>
      </div>
      <div class="bp-printer">
        <div class="bp-printer-head" aria-hidden="true"><span class="bp-led"></span><span class="mono">Boarding pass printer</span></div>
        <div class="bp-slot" aria-hidden="true"></div>
        <div class="bp-out" id="bp-out" tabindex="-1"><p class="bp-out-empty mono">Waiting for check-in…</p></div>
      </div>
    </div>
  </section>`;

  $("#bp-foot").innerHTML = `
    <div class="bp-foot-logo">${window.MSLogo()}</div>
    <p class="bp-foot-a">Air Shaadi · Flight ${FLIGHT} · SEA → DEL · Gate: Mandap</p>
    <p lang="hi">आपकी उपस्थिति हमारा सौभाग्य</p>
    <p class="mono">${esc(C.lovetags[0] ? C.lovetags[0].tag : "")} · ${esc(C.groom)} &amp; ${esc(C.bride)} · ${esc(C.dateText)}</p>
    <p class="bp-small">No real airline was harmed in the making of this invitation. Frequent-flyer miles are redeemable for hugs only.</p>
    <p class="bp-small">A fan-made parody for our wedding. Not affiliated with any brand.</p>`;

  // ---------- Extras ----------
  if (X) {
    X.scratch($("#bp-scratch"), {
      title: false,
      reveal: `<p class="x-sc-kicker">Your flight date</p>
        <p class="x-sc-big">${esc(C.dateText)}</p>
        <p class="x-sc-small">Flight ${FLIGHT} · SEA → DEL · Gate: Mandap</p>`
    });
    X.dressPlanner($("#bp-dress"), { title: false });
    X.badges($("#bp-badges"), { title: false });
  }

  // ---------- Departures board ----------
  const board = $("#bp-board");
  let boardRuns = [];
  function flipBoard() {
    boardRuns.forEach(stop);
    boardRuns = $$(".bp-row", board).map((row, r) => runFlaps($$(".fl", row), { delay: (el, k) => r * 6 + k * 1.5 }));
  }
  let boardDone = false;
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((en) => {
      if (en[0].isIntersecting && torn && !boardDone) { boardDone = true; flipBoard(); io.disconnect(); }
    }, { threshold: .25 });
    io.observe(board);
  } else { boardDone = true; flipBoard(); }
  $("#bp-refresh").addEventListener("click", flipBoard);
  $$(".bp-row", board).forEach((b) => b.addEventListener("click", () => {
    const open = b.getAttribute("aria-expanded") !== "true";
    $$(".bp-row", board).forEach((o) => { o.setAttribute("aria-expanded", "false"); $("#" + o.getAttribute("aria-controls")).hidden = true; });
    if (open) { b.setAttribute("aria-expanded", "true"); $("#" + b.getAttribute("aria-controls")).hidden = false; Sound.chime(); }
  }));
  $("#bp-ics").addEventListener("click", cal.ics);

  // ---------- Travel history (arrivals board) ----------
  const arr = $("#bp-arr");
  if (arr) {
    const arows = $$(".bp-arow", arr);
    let arrDone = false;
    const flipArr = () => arows.forEach((row, r) => runFlaps($$(".fl", row), { delay: (el, k) => r * 5 + k * 1.5 }));
    if ("IntersectionObserver" in window) {
      const aio = new IntersectionObserver((en) => {
        if (en[0].isIntersecting && torn && !arrDone) { arrDone = true; flipArr(); aio.disconnect(); }
      }, { threshold: .2 });
      aio.observe(arr);
    } else flipArr();
    arows.forEach((b) => b.addEventListener("click", () => {
      const open = b.getAttribute("aria-expanded") !== "true";
      arows.forEach((o) => { o.setAttribute("aria-expanded", "false"); $("#" + o.getAttribute("aria-controls")).hidden = true; });
      if (open) { b.setAttribute("aria-expanded", "true"); $("#" + b.getAttribute("aria-controls")).hidden = false; Sound.chime(); }
    }));
  }

  // ---------- Flight path ----------
  const route = $("#bp-route"), plane = $("#bp-plane"), leg = $("#bp-leg");
  const LEN = route.getTotalLength(), LEN1 = $("#bp-leg1").getTotalLength();
  const posOf = { HYD: 0, SEA: LEN1 / LEN, DEL: 1 };
  route.style.strokeDasharray = LEN; route.style.strokeDashoffset = LEN;
  const lays = $$(".bp-lay");
  let pCur = 0, pTgt = 0, raf = 0, activeLay = -1;
  function drawPlane(t) {
    const L = LEN * t, a = route.getPointAtLength(Math.max(0, Math.min(LEN - .5, L))), b = route.getPointAtLength(Math.min(LEN, L + .5));
    const ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
    plane.setAttribute("transform", `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(1.25)`);
    route.style.strokeDashoffset = (LEN * (1 - t)).toFixed(1);
    $$(".bp-city").forEach((c) => c.classList.toggle("on", t >= posOf[c.dataset.c] - .005));
  }
  function tween() {
    raf = 0;
    const d = pTgt - pCur;
    pCur = Math.abs(d) < .001 ? pTgt : pCur + d * .06;
    drawPlane(pCur);
    if (pCur !== pTgt) raf = requestAnimationFrame(tween);
  }
  function setLay(i) {
    if (i === activeLay) return;
    activeLay = i;
    lays.forEach((l, k) => l.classList.toggle("on", k === i));
    const st = lays[i].dataset.stop;
    leg.textContent = `Layover ${i + 1}: ${stopNames[st]}${st === "DEL" ? " · " + city(C.groomHome) + " ♥ " + city(C.brideHome) : ""}`;
    pTgt = posOf[st];
    if (R) { pCur = pTgt; drawPlane(pCur); } else if (!raf) raf = requestAnimationFrame(tween);
  }
  drawPlane(0);
  function onScroll() {
    const mid = innerHeight * .62;
    let best = 0;
    lays.forEach((l, k) => { if (l.getBoundingClientRect().top < mid) best = k; });
    setLay(best);
  }
  let ticking = false;
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { onScroll(); ticking = false; }); } }, { passive: true });
  onScroll();

  // ---------- Passport stamps thump in ----------
  const book = $(".bp-book");
  const stamps = $$(".bp-stamp");
  if (!("IntersectionObserver" in window) || R) stamps.forEach((s) => s.classList.add("in"));
  else {
    const sio = new IntersectionObserver((en) => en.forEach((x) => {
      if (!x.isIntersecting || !torn) return;
      sio.unobserve(x.target);
      const delay = parseFloat(getComputedStyle(x.target).getPropertyValue("--d")) * 1000 || 0;
      x.target.classList.add("in");
      setTimeout(() => {
        Sound.thump();
        if (book.animate) book.animate([{ transform: "translateY(0)" }, { transform: "translateY(3px) rotate(.25deg)" }, { transform: "translateY(0)" }], { duration: 180 });
      }, delay + 260);
    }), { threshold: .6 });
    stamps.forEach((s) => sio.observe(s));
  }

  // ---------- Visa lightbox ----------
  const lb = $("#bp-lb");
  let lbI = 0, lbFrom = null, lbList = [];
  const GAL = C.gallery.map((g, i) => ({ id: g.id, alt: g.alt, n: `Visa ${i + 1} / ${C.gallery.length} · Approved` }));
  const tripShots = (t) => [
    { id: t.s, alt: `${C.bride} at ${t.place}, ${t.region}`, n: `${t.code} · ${t.place} · Her shot` },
    { id: t.m, alt: `${C.groom} at ${t.place}, ${t.region}`, n: `${t.code} · ${t.place} · His shot` }];
  lb.innerHTML = `<div class="bp-lb-in">
    <div class="bp-lb-bar mono"><span id="bp-lb-n"></span><button type="button" class="bp-lb-x" id="bp-lb-x" aria-label="Close photo">✕</button></div>
    <figure><img id="bp-lb-img" alt=""><figcaption id="bp-lb-cap"></figcaption></figure>
    <div class="bp-lb-nav"><button type="button" id="bp-lb-p" aria-label="Previous photo">← Prev</button><button type="button" id="bp-lb-nx" aria-label="Next photo">Next →</button></div></div>`;
  function lbShow(i) {
    lbI = (i + lbList.length) % lbList.length;
    const g = lbList[lbI];
    $("#bp-lb-img").src = photo(g.id); $("#bp-lb-img").alt = g.alt;
    $("#bp-lb-cap").textContent = g.alt;
    $("#bp-lb-n").textContent = g.n;
  }
  function lbOpen(from, list, i) {
    lbFrom = from; lbList = list; lbShow(i);
    if (lb.showModal) lb.showModal(); else lb.setAttribute("open", "");
    $("#bp-lb-x").focus();
  }
  $$(".bp-visa").forEach((b) => b.addEventListener("click", () => lbOpen(b, GAL, +b.dataset.i)));
  $$(".bp-tph").forEach((b) => b.addEventListener("click", () => lbOpen(b, tripShots(TRIPS[+b.dataset.trip]), b.dataset.k === "s" ? 0 : 1)));
  const lbClose = () => { if (lb.open) lb.close(); };
  lb.addEventListener("close", () => { if (lbFrom) lbFrom.focus(); });
  $("#bp-lb-x").addEventListener("click", lbClose);
  $("#bp-lb-p").addEventListener("click", () => lbShow(lbI - 1));
  $("#bp-lb-nx").addEventListener("click", () => lbShow(lbI + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) lbClose(); });
  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") lbShow(lbI - 1);
    if (e.key === "ArrowRight") lbShow(lbI + 1);
  });

  // ---------- Baggage tags ----------
  $$(".bp-tag").forEach((b) => b.addEventListener("click", () => {
    const msg = $("#bp-tag-msg");
    (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.tag) : Promise.reject())
      .then(() => { msg.textContent = `Copied ${b.dataset.tag} ✓`; }, () => { msg.textContent = `Use ${b.dataset.tag}`; });
  }));

  // ---------- Check-in (RSVP) -> printed boarding pass ----------
  const out = $("#bp-out");
  function printPass(yes, name) {
    const seat = yes ? "Front Row" : "In our hearts";
    const pnr = Array.from({ length: 6 }, (_, i) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(rng(name + i)() * 32)]).join("");
    out.innerHTML = `<article class="bp-printed ${yes ? "" : "no"}" aria-labelledby="bp-pr-h">
      <div class="bp-pr-head"><span class="bp-plogo" aria-hidden="true">${window.MSLogo()}</span><span class="bp-air">Air Shaadi</span><span class="mono">${yes ? "Boarding pass" : "Blessings pass"}</span></div>
      <h3 id="bp-pr-h" class="bp-pr-name"><span class="lbl">Passenger</span>${esc(name)}</h3>
      <div class="bp-od sm"><div><b class="mono">SEA</b><span>Seattle</span></div><span class="bp-od-line" aria-hidden="true">✈</span><div><b class="mono">DEL</b><span>Delhi</span></div></div>
      <dl class="bp-grid">
        <div><dt>Flight</dt><dd class="mono">${FLIGHT}</dd></div><div><dt>Date</dt><dd class="mono">${esc(C.dateText)}</dd></div>
        <div><dt>Gate</dt><dd class="mono">Mandap</dd></div><div><dt>Seat</dt><dd class="mono">${seat}</dd></div>
        <div><dt>Class</dt><dd class="mono">Family First</dd></div><div><dt>PNR</dt><dd class="mono">${pnr}</dd></div>
      </dl>
      <p class="bp-pr-st mono">${yes ? "✓ Checked in · See you at the mandap" : "♥ We'll miss you · Thank you for your blessings"}</p>
      ${barcode(name + pnr, 300, 40)}
      <button type="button" class="bp-btn ghost sm bp-print-btn">🖨 Print / save as PDF</button>
    </article>`;
    out.classList.remove("printing"); void out.offsetWidth; out.classList.add("printing");
    $(".bp-print-btn", out).addEventListener("click", () => window.print());
    out.focus({ preventScroll: true });
    out.scrollIntoView({ behavior: R ? "auto" : "smooth", block: "center" });
    Sound.chime();
    if (yes) setTimeout(() => FX.confetti({ colors: MARIGOLD, count: 200 }), R ? 0 : 900);
    $$(".bp-steps li").forEach((li) => li.classList.add("done"));
  }
  window.MSRsvp.mount($("#bp-form"), { source: "boarding", submitLabel: "Check in & print boarding pass ✈", onSuccess: printPass });
  const form = $("#bp-form form");
  form.addEventListener("input", () => { $$(".bp-steps li")[0].classList.add("done"); });
  form.addEventListener("change", (e) => { if (e.target.name === "attending") $$(".bp-steps li")[1].classList.add("done"); });

  // ---------- Things that start once the guest has boarded ----------
  let cdTimer = 0, clockTimer = 0;
  function startSite() {
    FX.reveal(".bp-sec, .bp-lay, .bp-panel");
    // Countdown on split-flap digits
    const groups = {}; $$(".flaps.cd").forEach((g) => { groups[g.dataset.k] = $$(".fl", g); });
    let lastMin = -1;
    stop(cdTimer);
    cdTimer = FX.countdown(C.weddingStart, (t) => {
      const vals = { d: String(Math.min(999, t.d)).padStart(3, "0"), h: String(t.h).padStart(2, "0"), m: String(t.m).padStart(2, "0"), s: String(t.s).padStart(2, "0") };
      Object.keys(vals).forEach((k) => groups[k].forEach((c, i) => { if (c.dataset.c !== vals[k][i]) { c.dataset.c = vals[k][i]; setFlap(c, vals[k][i], !R); } }));
      if (t.m !== lastMin) { lastMin = t.m; $("#bp-cd-sr").textContent = `${t.d} days, ${t.h} hours, ${t.m} minutes`; }
    });
    timers.add(cdTimer);
    // Board clock (local time)
    const tick = () => { const d = new Date(); $("#bp-clock").textContent = d.toTimeString().slice(0, 5); };
    tick(); stop(clockTimer); clockTimer = every(tick, 15000);
    // Board may already be on screen
    const r = board.getBoundingClientRect();
    if (!boardDone && r.top < innerHeight && r.bottom > 0) { boardDone = true; flipBoard(); }
    onScroll();
  }
})();
