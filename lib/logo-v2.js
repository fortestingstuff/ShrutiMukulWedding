/* Logo v2: the original illustrated M & S monogram, redrawn in six aesthetics.
 * Each look has its own fonts, colours and intro animation.
 * New in v2: Hyderabad (Charminar, Cyber Towers) and Seattle (Space Needle,
 * Mt Rainier, the Spheres) in the background, the two of us on a motorbike,
 * burger + pizza, and a small parcel box (a quiet nod to work, no trademark).
 *
 * MSLogoV2({ theme: "blush" | "sunset" | "royal" | "neon" | "candy" | "vintage", animate })
 * returns an SVG string. Also registers all six at the front of window.MSLogos
 * so the logo studio page (logos.html) shows them first.
 */
(function () {
  "use strict";
  let uid = 0;
  const reduced = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  const FONTS = "https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@1&family=Parisienne&family=Cormorant+Garamond:wght@600&family=Lobster&family=Righteous&family=Cinzel+Decorative:wght@700&family=Cinzel:wght@600&family=Italianno&family=Monoton&family=Audiowide&family=Pacifico&family=Fredoka:wght@600;700&family=Caveat:wght@700&family=Abril+Fatface&family=Bebas+Neue&family=Satisfy&display=swap";

  // Natural icon colours; a theme may override some keys.
  const NAT = { ink: "#33395a", red: "#e2445c", yel: "#f6b21b", grn: "#5dbb63", blu: "#4fb3e9", wood: "#b9783f",
    steel: "#b7bcc6", paper: "#fffaf3", rose: "#b8475d", racket: "#2f4f46", sage: "#4f6e48", skin: "#c98b62",
    hair: "#2b1d1a", shirt: "#2f6db5", kurta: "#d6336c", dup: "#f6b21b", helmet: "#e2445c", tank: "#b8475d" };

  const T = {
    blush: {
      id: "v2-blush", name: "Blush Watercolor", anim: "bloom", mode: "fill",
      blurb: "The original look, softer. DM Serif italic letters, watercolour washes. Animation: washes bloom, letters ink in, the bike rides in.",
      bg: { type: "paper", c: "#fffaf3" }, washes: ["#f6c9cf", "#d5e4c8", "#fbe2b0"],
      border: "#c9a24a", dots: "#c9a24a",
      ring: { font: "'Cormorant Garamond', serif", w: 600, size: 19, ls: 6, top: "#7d2238", bot: "#4f6e48" },
      lf: { font: "'DM Serif Display', serif", w: 400, style: "italic", size: 236, mx: 176, sx: 326, y: 350 },
      m: ["#e58a9a", "#b8475d", "#7d2238"], s: ["#b9d0a8", "#7f9f72", "#4f6e48"], lsk: "#7d2238",
      sig: { font: "'Parisienne', cursive", w: 400, size: 25, c: "#7d2238" },
      sky: { hyd: "#e9c6a3", hydD: "#d9ab84", sea: "#9aaecb", needle: "#6f84a6", rain: "#d7e1ec", snow: "#ffffff", sph: "#a9c7b2", water: "#a9bcd4", ground: "#7f95b5" },
      cut: "#fffaf3", fly: "#c9a24a"
    },
    sunset: {
      id: "v2-sunset", name: "Retro Sunset", anim: "rise", mode: "fill",
      blurb: "Seventies poster. Lobster letters with a thick outline, a striped sun. Animation: the sun rises, the city slides up, letters drop in.",
      bg: { type: "grad", stops: ["#ffd59e", "#ff9a8b", "#b06ab3"] }, sun: ["#fff3b0", "#ff7e5f"],
      border: "#3b1d4a", dots: "#fff3e0",
      ring: { font: "'Righteous', sans-serif", w: 400, size: 20, ls: 5, top: "#3b1d4a", bot: "#3b1d4a" },
      lf: { font: "'Lobster', cursive", w: 400, size: 236, mx: 176, sx: 326, y: 350, stroke: "#3b1d4a", sw: 8 },
      m: ["#ffe66d", "#ff6b6b", "#c9184a"], s: ["#a0f0ed", "#2ec4b6", "#147a8a"],
      sig: { font: "'Lobster', cursive", w: 400, size: 24, c: "#3b1d4a" },
      sky: { hyd: "#4a2559", hydD: "#3b1d4a", sea: "#4a2559", needle: "#3b1d4a", rain: "#7a4a8c", snow: "#ffd1dc", sph: "#5c2f6e", water: "#fff3e0", ground: "#3b1d4a" },
      cut: "#ff9a8b", fly: "#3b1d4a", ic: { ink: "#3b1d4a" }
    },
    royal: {
      id: "v2-royal", name: "Royal Night", anim: "gild", mode: "line", ln: "#e3c27a",
      blurb: "Navy and gold, like a royal card. Cinzel Decorative letters, gold line-art. Animation: gold lines draw themselves, letters shimmer, stars twinkle.",
      bg: { type: "radial", stops: ["#26336e", "#121a3d", "#0a0f26"] }, stars: true,
      border: "#e3c27a", dots: "#e3c27a",
      ring: { font: "'Cinzel', serif", w: 600, size: 17, ls: 6, top: "#f3e2b3", bot: "#e3c27a" },
      lf: { font: "'Cinzel Decorative', serif", w: 700, size: 190, mx: 168, sx: 334, y: 334 },
      m: ["#a8781f", "#fff1c1", "#e3c27a"], s: ["#a8781f", "#fff1c1", "#e3c27a"], shimmer: true,
      sig: { font: "'Italianno', cursive", w: 400, size: 34, c: "#f3e2b3" },
      sky: {}, cut: "#121a3d", fly: "#e3c27a", fg: "#e3c27a"
    },
    neon: {
      id: "v2-neon", name: "Neon Nights", anim: "flicker", mode: "line", glow: true,
      ln: { hyd: "#ff4fd8", sea: "#33e1ff", ic: "#ffe45e", bike: "#7cff6b", food: "#ff9f43", toran: "#ff9f43", heart: "#ff4fd8", ground: "#33e1ff" },
      blurb: "Hyderabad and Seattle after dark. Monoton neon letters, glowing signs. Animation: every sign flickers on, then hums.",
      bg: { type: "radial", stops: ["#1d1442", "#0d0a24", "#05040f"] }, stars: true, grid: "#ff4fd8",
      border: "#ff4fd8", dots: "#33e1ff",
      ring: { font: "'Audiowide', sans-serif", w: 400, size: 17, ls: 5, top: "#ff9ff3", bot: "#7df9ff" },
      lf: { font: "'Monoton', cursive", w: 400, size: 176, mx: 168, sx: 334, y: 334 },
      m: ["#ff4fd8", "#ff9ff3", "#ff4fd8"], s: ["#33e1ff", "#a6f6ff", "#33e1ff"],
      sig: { font: "'Pacifico', cursive", w: 400, size: 23, c: "#ffe45e" },
      sky: {}, cut: "#0d0a24", fly: "#ffe45e", fg: "#ffe45e", beam: true
    },
    candy: {
      id: "v2-candy", name: "Candy Doodle", anim: "jelly", mode: "doodle", ol: "#4a3f6b",
      blurb: "Pastel stickers with a hand-drawn outline. Rounded Fredoka letters. Animation: everything wobbles in like jelly, then floats.",
      bg: { type: "dots", c: "#f6f1ff", dot: "#e6dcff" },
      border: "#4a3f6b", dots: "#ff8fb1",
      ring: { font: "'Fredoka', sans-serif", w: 700, size: 19, ls: 5, top: "#ff5c8a", bot: "#4a3f6b" },
      lf: { font: "'Fredoka', sans-serif", w: 700, size: 226, mx: 174, sx: 328, y: 350, stroke: "#4a3f6b", sw: 7 },
      m: ["#ffd6e2", "#ff8fb1", "#ff5c8a"], s: ["#d6fbe9", "#7fdcb8", "#3fbf8f"],
      sig: { font: "'Caveat', cursive", w: 700, size: 30, c: "#4a3f6b" },
      sky: { hyd: "#ffd6a5", hydD: "#ffc085", sea: "#bde0fe", needle: "#a2d2ff", rain: "#e7dcff", snow: "#ffffff", sph: "#caffbf", water: "#a2d2ff", ground: "#4a3f6b" },
      cut: "#f6f1ff", fly: "#ff8fb1", ic: { ink: "#4a3f6b" }
    },
    vintage: {
      id: "v2-vintage", name: "Vintage Stamp", anim: "stamp", mode: "fill", sepia: true, grain: true, double: true,
      blurb: "Old postage stamp in sepia ink. Abril Fatface letters, paper grain. Animation: the stamp thumps down, the ring spins into place.",
      bg: { type: "paper", c: "#f6ead0" },
      border: "#5a3a22", dots: "#5a3a22",
      ring: { font: "'Bebas Neue', sans-serif", w: 400, size: 23, ls: 7, top: "#5a3a22", bot: "#5a3a22" },
      lf: { font: "'Abril Fatface', serif", w: 400, size: 224, mx: 172, sx: 330, y: 348 },
      m: ["#9c6b4a", "#6e4428", "#3d2414"], s: ["#9c6b4a", "#6e4428", "#3d2414"],
      sig: { font: "'Satisfy', cursive", w: 400, size: 25, c: "#5a3a22" },
      sky: { hyd: "#d9b48c", hydD: "#c79a6c", sea: "#a99a86", needle: "#7d6a55", rain: "#e3d6c1", snow: "#fbf4e6", sph: "#b8a88f", water: "#a99a86", ground: "#5a3a22" },
      cut: "#f6ead0", fly: "#5a3a22"
    }
  };

  // ---------- small helpers ----------
  function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

  function garland(x1, y1, x2, y2, sag, n) {
    let out = "";
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + Math.sin(Math.PI * t) * sag;
      const c = i % 2 ? "#f6b21b" : "#ef7d0c";
      out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="${c}"/>`;
      if (i % 3 === 1) out += `<path d="M${x.toFixed(1)} ${(y + 6).toFixed(1)} q-4 9 0 15 q4 -6 0 -15z" fill="#5f8f4e"/><circle cx="${x.toFixed(1)}" cy="${(y + 24).toFixed(1)}" r="4.5" fill="#ef7d0c"/>`;
    }
    return out;
  }
  function strings() {
    let s = "";
    for (let i = -18; i <= 18; i += 6) s += `<line x1="${i}" y1="-32" x2="${i}" y2="32"/>`;
    for (let j = -26; j <= 26; j += 6) s += `<line x1="-24" y1="${j}" x2="24" y2="${j}"/>`;
    return s;
  }

  // ---------- the builder ----------
  function build(th, opts) {
    opts = opts || {};
    const id = "m2x" + (++uid);
    const A = !!opts.animate;
    const line = th.mode === "line";
    const P = Object.assign({}, NAT, th.ic || {});
    const S = th.sky;
    const lnOf = (k) => typeof th.ln === "string" ? th.ln : (th.ln && (th.ln[k] || th.ln.ic)) || "#000";
    // Line themes: give every shape pathLength=1 so CSS can "draw" it.
    const PL = (s) => line ? s.replace(/<(path|circle|rect|ellipse|line)\b/g, '<$1 pathLength="1"') : s;
    const lnk = (k, body) => `<g class="m2-lnk" style="--ln:${lnOf(k)}"${th.glow ? ` filter="url(#${id}gl)"` : ""}>${PL(body)}</g>`;
    const wrap = (cls, d, k, body) => `<g class="${cls}" style="--d:${d}s">${lnk(k, body)}</g>`;

    // Background
    let bgFill = th.bg.c || "#fff", defsBg = "";
    if (th.bg.type === "grad") {
      defsBg = `<linearGradient id="${id}bg" x1="0" y1="0" x2="0" y2="1">${th.bg.stops.map((c, i) => `<stop offset="${i / (th.bg.stops.length - 1)}" stop-color="${c}"/>`).join("")}</linearGradient>`;
      bgFill = `url(#${id}bg)`;
    } else if (th.bg.type === "radial") {
      defsBg = `<radialGradient id="${id}bg" cx=".5" cy=".38" r=".7">${th.bg.stops.map((c, i) => `<stop offset="${i / (th.bg.stops.length - 1)}" stop-color="${c}"/>`).join("")}</radialGradient>`;
      bgFill = `url(#${id}bg)`;
    } else if (th.bg.type === "dots") {
      defsBg = `<pattern id="${id}dt" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="2.2" fill="${th.bg.dot}"/><circle cx="16" cy="16" r="2.2" fill="${th.bg.dot}"/></pattern>`;
    }
    const bg = `<circle cx="250" cy="250" r="238" fill="${bgFill}"/>` + (th.bg.type === "dots" ? `<circle cx="250" cy="250" r="238" fill="url(#${id}dt)"/>` : "");

    const washes = th.washes ? `<g filter="url(#${id}soft)" clip-path="url(#${id}cc)">
      <circle class="m2-wash" cx="168" cy="230" r="130" fill="${th.washes[0]}" opacity=".75"/>
      <circle class="m2-wash" cx="340" cy="270" r="130" fill="${th.washes[1]}" opacity=".75"/>
      <circle class="m2-wash" cx="255" cy="130" r="90" fill="${th.washes[2]}" opacity=".75"/></g>` : "";

    let stars = "";
    if (th.stars) {
      const r = rng(th.id.length * 977);
      for (let i = 0; i < 48; i++) {
        const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 215, x = 250 + Math.cos(a) * d, y = 250 + Math.sin(a) * d;
        if (y > 300) continue;
        stars += `<circle class="m2-star" style="--d:${(r() * 2).toFixed(2)}s" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.6 + r() * 1.3).toFixed(2)}" fill="${th.ring.top}"/>`;
      }
      stars = `<g clip-path="url(#${id}cc)">${stars}</g>`;
    }

    let grid = "";
    if (th.grid) {
      let g = "";
      [398, 406, 418, 434, 456].forEach((y) => { g += `<path d="M20 ${y} H480"/>`; });
      for (let k = -7; k <= 7; k++) g += `<path d="M${250 + k * 16} 392 L${250 + k * 64} 490"/>`;
      grid = `<g clip-path="url(#${id}cc)" stroke="${th.grid}" stroke-width="1" opacity=".4" fill="none">${g}</g>`;
    }

    const sun = th.sun ? `<g class="m2-sun"><circle cx="250" cy="300" r="98" fill="url(#${id}sun)"/>
      ${[[316, 3], [332, 4], [347, 5], [361, 6], [374, 7]].map(([y, h]) => `<rect x="140" y="${y}" width="220" height="${h}" fill="${th.bg.stops[1]}"/>`).join("")}</g>` : "";

    // ---------- skylines ----------
    const sea = `
      <path d="M212 392 L322 262 L338 276 L356 254 L472 392Z" fill="${S.rain || "#ccc"}" opacity=".9"/>
      <path d="M322 262 L338 276 L356 254 L374 282 L358 276 L342 290 L330 280 L308 286Z" fill="${S.snow || "#fff"}"/>
      <g fill="${S.sea || "#999"}"><rect x="272" y="330" width="14" height="62"/><rect x="288" y="306" width="16" height="86"/><path d="M288 306 l8 -12 l8 12z"/></g>
      <path d="M298 392 a15 15 0 0 1 30 0Z M314 392 a22 22 0 0 1 44 0Z M348 392 a14 14 0 0 1 28 0Z" fill="${S.sph || "#9c9"}"/>
      <g data-fine="1" stroke="${th.cut}" stroke-width="1" opacity=".55" clip-path="url(#${id}sph)">
        <path d="M296 392 l20 -24 M306 392 l24 -30 M318 392 l28 -34 M332 392 l26 -30 M346 392 l22 -24 M358 392 l16 -18 M300 372 l26 20 M312 368 l30 24 M326 366 l32 26 M342 370 l28 22 M356 376 l20 16"/></g>
      <g fill="${S.needle || "#678"}"><path d="M418 392 L423 262 L427 262 L432 392Z"/><path d="M411 332 H439 L437 336 H413Z"/>
        <ellipse cx="425" cy="258" rx="24" ry="6"/><path d="M414 252 h22 l-3 -8 h-16z"/><rect x="424" y="226" width="2.2" height="18"/></g>`;
    const hyd = `
      <g fill="${S.hydD || "#a87"}"><rect x="154" y="318" width="16" height="74"/><rect x="172" y="300" width="15" height="92"/><path d="M172 300 q7.5 -12 15 0z"/></g>
      <g transform="translate(110 392)" fill="${S.hyd || "#cba"}">
        <rect x="-30" y="-74" width="60" height="74"/><rect x="-34" y="-88" width="68" height="14"/><path d="M-14 -88 Q0 -106 14 -88Z"/>
        <rect x="-40" y="-132" width="10" height="132"/><rect x="30" y="-132" width="10" height="132"/>
        <rect x="-43" y="-100" width="16" height="4"/><rect x="27" y="-100" width="16" height="4"/><rect x="-43" y="-120" width="16" height="4"/><rect x="27" y="-120" width="16" height="4"/>
        <path d="M-41 -132 Q-35 -147 -29 -132Z M29 -132 Q35 -147 41 -132Z"/><path d="M-35 -145 v-9 M35 -145 v-9" stroke="${S.hyd || "#cba"}" stroke-width="1.6"/>
        <path d="M-18 0 V-36 Q0 -62 18 -36 V0Z" fill="${th.cut}"/>
        <path d="M-26 -76 v-6 q4 -5 8 0 v6Z M-4 -76 v-6 q4 -5 8 0 v6Z M18 -76 v-6 q4 -5 8 0 v6Z" fill="${th.cut}"/>
        <circle cx="0" cy="-64" r="3.5" fill="${th.cut}"/></g>`;
    const ground = `<path d="M60 392 H440" stroke="${S.ground || lnOf("ground")}" stroke-width="2.2"/>`;

    // ---------- icons ----------
    const controller = `<g transform="translate(84 150) rotate(-16) scale(.85)">
      <path d="M14 0 H56 C68 0 76 10 76 22 L72 40 C70 48 60 50 55 43 L49 34 H27 L21 43 C16 50 6 48 4 40 L0 22 C0 10 8 0 14 0Z" fill="${P.ink}"/>
      <path d="M17 18 h4 v-4 h4 v4 h4 v4 h-4 v4 h-4 v-4 h-4z" fill="#fff"/>
      <circle cx="56" cy="14" r="3.2" fill="${P.yel}"/><circle cx="63" cy="20" r="3.2" fill="${P.red}"/><circle cx="49" cy="20" r="3.2" fill="${P.blu}"/><circle cx="56" cy="26" r="3.2" fill="${P.grn}"/></g>`;
    const pizza = `<g transform="translate(30 200) rotate(-14)">
      <path d="M2 10 Q22 1 42 10 L22 52Z" fill="#ffcf4a"/>
      <path d="M0 6 Q22 -4 44 6 L42 12 Q22 3 2 12Z" fill="#d9963f"/>
      <circle cx="15" cy="18" r="4.4" fill="#d64545"/><circle cx="29" cy="17" r="4" fill="#d64545"/><circle cx="22" cy="30" r="3.8" fill="#d64545"/>
      <ellipse cx="30" cy="27" rx="3" ry="1.6" fill="#5dbb63"/><circle cx="17" cy="28" r="1.6" fill="${P.ink}"/></g>`;
    const bicycle = `<g transform="translate(42 262) scale(.6)"><g data-keep="1" fill="none" stroke="${P.ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="0" cy="20" r="15"/><circle cx="56" cy="20" r="15"/>
      <path d="M0 20 L18 -2 L44 -2 L56 20 M18 -2 L28 20 L44 -2 M28 20 L0 20 M13 -8 H23 M44 -2 L41 -12 H51" stroke="${P.rose}"/>
      <circle cx="28" cy="20" r="3" fill="${P.ink}"/></g></g>
      <path d="M26 287 H82" stroke="${P.ink}" stroke-width="1.5" stroke-linecap="round" opacity=".45"/>`;
    const racket = `<g transform="translate(398 166) rotate(32)">
      <clipPath id="${id}rk"><ellipse rx="22" ry="30"/></clipPath>
      <g data-fine="1" clip-path="url(#${id}rk)" stroke="#9aa7a0" stroke-width=".9">${strings()}</g>
      <ellipse rx="22" ry="30" fill="none" stroke="${P.racket}" stroke-width="4.5"/>
      <path d="M0 30 L0 74" stroke="${P.racket}" stroke-width="5" stroke-linecap="round"/><rect x="-4" y="70" width="8" height="30" rx="3" fill="${P.rose}"/></g>
      <path d="M410 132 q10 -10 18 -14" fill="none" stroke="${th.fly}" stroke-width="1.6" stroke-dasharray="3 5"/>
      <g transform="translate(436 106) rotate(40)">
        <path d="M-6 0 L-13 -26 H13 L6 0Z" fill="#fff" stroke="#9aa7a0" stroke-width="1.4"/>
        <path d="M-4 -2 L-7 -24 M0 -2 V-26 M4 -2 L7 -24" stroke="#c6cfca" stroke-width="1"/>
        <circle cy="3" r="6.5" fill="#f4efe6" stroke="#9aa7a0" stroke-width="1.4"/></g>`;
    const burger = `<g transform="translate(418 228)">
      <path d="M2 16 Q2 0 23 0 Q44 0 44 16Z" fill="#e9a23b"/>
      <g fill="#fff3d6"><ellipse cx="14" cy="7" rx="2" ry="1.2"/><ellipse cx="23" cy="5" rx="2" ry="1.2"/><ellipse cx="31" cy="8" rx="2" ry="1.2"/><ellipse cx="19" cy="11" rx="2" ry="1.2"/><ellipse cx="28" cy="12" rx="2" ry="1.2"/></g>
      <path d="M0 18 q4 4 8 0 t8 0 t8 0 t8 0 t8 0 t6 0 v4 H0Z" fill="#7bc043"/>
      <path d="M2 21 H44 L39 28 L34 24 L28 30 L22 24 L7 26Z" fill="#ffd23f"/>
      <rect x="1" y="24" width="44" height="8" rx="4" fill="#7a4a2b"/>
      <path d="M2 32 H44 Q44 40 36 40 H10 Q2 40 2 32Z" fill="#e9a23b"/></g>`;
    const paint = `<g transform="translate(70 360) rotate(-28)">
      <rect x="-4" y="-96" width="8" height="78" rx="4" fill="${P.wood}"/><rect x="-5" y="-110" width="10" height="16" rx="2" fill="${P.steel}"/>
      <path d="M-5 -110 C-5 -126 0 -136 0 -142 C0 -136 5 -126 5 -110Z" fill="${P.rose}"/></g>
      <g transform="translate(94 350)">
      <path d="M0 0 C20 -20 62 -18 76 0 C88 15 72 30 54 23 C44 19 41 32 28 32 C8 32 -12 13 0 0Z" fill="#ead6b4" stroke="#b08a5a" stroke-width="1.6"/>
      <circle cx="18" cy="6" r="5" fill="${P.red}"/><circle cx="34" cy="-4" r="5" fill="${P.yel}"/><circle cx="52" cy="-4" r="5" fill="${P.blu}"/><circle cx="64" cy="8" r="5" fill="${P.grn}"/>
      <circle cx="30" cy="18" r="4.6" fill="${P.paper}" stroke="#b08a5a"/></g>`;
    const laptop = `<g transform="translate(350 312) rotate(-5) scale(.74)">
      <rect x="0" y="0" width="80" height="52" rx="5" fill="${P.ink}"/><rect x="5" y="5" width="70" height="42" rx="2" fill="#eef4ef"/>
      <text x="40" y="27" text-anchor="middle" font-family="'JetBrains Mono', Menlo, monospace" font-size="15" font-weight="700" fill="${P.sage}">&lt;/&gt;</text>
      <path d="M40 41 c-2 -3 -6 -2 -5.5 1.5 c.5 2.5 5.5 5 5.5 5 s5 -2.5 5.5 -5 c.5 -3.5 -3.5 -4.5 -5.5 -1.5z" fill="${P.red}"/>
      <path d="M-10 54 H90 L83 63 H-3Z" fill="#8a96ad"/></g>`;
    const parcel = `<g transform="translate(398 362) scale(.8)">
      <path d="M0 0 L6 -6 H38 L32 0Z" fill="#dcb07a"/><path d="M32 0 L38 -6 V16 L32 22Z" fill="#b07f4b"/>
      <rect x="0" y="0" width="32" height="22" rx="1.5" fill="#c99a62"/><rect x="13" y="0" width="6" height="22" fill="#ecd2a4"/><path d="M19 -6 H25 L19 0 H13Z" fill="#ecd2a4"/></g>`;

    // The two of us on a motorbike (Hyderabad days).
    const bikeParts = `
      <path d="M-30 -30 h16 M-40 -20 h22 M-30 -10 h14" stroke="${P.ink}" stroke-width="2" stroke-linecap="round" opacity=".5"/>
      <path d="M-16 -2 Q-12 -20 6 -20" fill="none" stroke="${P.tank}" stroke-width="4" stroke-linecap="round"/>
      <path d="M0 0 L30 -8" stroke="${P.ink}" stroke-width="4" stroke-linecap="round"/>
      <path d="M4 -6 L34 -4" stroke="#9aa3b2" stroke-width="4" stroke-linecap="round"/>
      <rect x="26" y="-18" width="22" height="14" rx="3" fill="#5b6475"/>
      <path d="M30 -8 L50 -10 L64 -30" fill="none" stroke="${P.ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M64 -32 L74 0" stroke="#9aa3b2" stroke-width="4" stroke-linecap="round"/>
      <g><circle r="14" fill="none" stroke="${P.ink}" stroke-width="4"/><g class="m2-spin"><path d="M0 -12 V12 M-12 0 H12 M-8.5 -8.5 L8.5 8.5 M8.5 -8.5 L-8.5 8.5" stroke="${P.ink}" stroke-width="1.2"/></g><circle r="3.5" fill="${P.ink}"/></g>
      <g transform="translate(74 0)"><circle r="14" fill="none" stroke="${P.ink}" stroke-width="4"/><g class="m2-spin"><path d="M0 -12 V12 M-12 0 H12 M-8.5 -8.5 L8.5 8.5 M8.5 -8.5 L-8.5 8.5" stroke="${P.ink}" stroke-width="1.2"/></g><circle r="3.5" fill="${P.ink}"/></g>
      <path class="m2-dup" d="M24 -47 C12 -52 2 -40 -16 -46 C-10 -37 6 -38 22 -39Z" fill="${P.dup}"/>
      <path d="M22 -20 L32 -8 L39 -8" fill="none" stroke="#7d2238" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M20 -22 L28 -47" stroke="${P.kurta}" stroke-width="9" stroke-linecap="round"/>
      <path d="M28 -43 L43 -36" stroke="${P.kurta}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="30" cy="-55" r="7.5" fill="${P.skin}"/>
      <path d="M22 -57 C22 -66 38 -66 38 -58 C33 -61 27 -60 24 -52Z" fill="${P.hair}"/><circle cx="21.5" cy="-55" r="4" fill="${P.hair}"/>
      <path d="M4 -20 Q18 -28 36 -22 L34 -18 L6 -16Z" fill="${P.ink}"/>
      <path d="M34 -22 Q44 -36 60 -30 L58 -18 L34 -18Z" fill="${P.tank}"/>
      <path d="M41 -22 L49 -8 L57 -8" fill="none" stroke="${P.ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M37 -24 L46 -50" stroke="${P.shirt}" stroke-width="9" stroke-linecap="round"/>
      <path d="M46 -46 L61 -36" stroke="${P.shirt}" stroke-width="5" stroke-linecap="round"/>
      <path d="M60 -34 L66 -42 L72 -42" fill="none" stroke="${P.ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="50" cy="-58" r="8" fill="${P.skin}"/>
      <path d="M41.5 -58 a8.5 8.5 0 0 1 17 0Z" fill="${P.helmet}"/><path d="M52 -59 h7" stroke="${P.ink}" stroke-width="2" stroke-linecap="round"/>
      <circle cx="70" cy="-28" r="4.5" fill="#ffd166"/>
      <path d="M40 -78 c-2 -4 -8 -3 -7 1.5 c.6 3 7 6.5 7 6.5 s6.4 -3.5 7 -6.5 c1 -4.5 -5 -5.5 -7 -1.5z" fill="${P.red}"/>`;
    const beam = th.beam ? `<path d="M74 -28 L128 -46 L128 -8Z" fill="#fff7c2" opacity=".28"/>` : "";

    // ---------- letters ----------
    const lf = th.lf;
    const grad = (gid, c) => `<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"${th.shimmer ? ' spreadMethod="reflect"' : ""}>
      <stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/>
      ${th.shimmer && A && !reduced() ? `<animateTransform attributeName="gradientTransform" type="translate" values="-1 -1;1 1" dur="2.4s" begin="1.8s" repeatCount="2" fill="freeze"/>` : ""}</linearGradient>`;
    const ltAttrs = `text-anchor="middle" font-family="${lf.font}" font-weight="${lf.w}" font-style="${lf.style || "normal"}" font-size="${lf.size}"` +
      (lf.stroke ? ` stroke="${lf.stroke}" stroke-width="${lf.sw}" stroke-linejoin="round" paint-order="stroke"` : "");
    const letters = `<g class="m2-letters"${th.glow ? ` filter="url(#${id}gl)"` : ""}>
      <text class="m2-lt m2-m" style="--lsk:${th.lsk || lf.stroke || "#000"}" x="${lf.mx}" y="${lf.y}" ${ltAttrs} fill="url(#${id}gm)">M</text>
      <text class="m2-lt m2-s" style="--lsk:${th.lsk || lf.stroke || "#000"}" x="${lf.sx}" y="${lf.y}" ${ltAttrs} fill="url(#${id}gs)">S</text></g>`;

    const R = th.ring;
    const ring = `<g class="m2-ring" font-family="${R.font}" font-weight="${R.w}" font-size="${R.size}" letter-spacing="${R.ls}">
      <text fill="${R.top}"><textPath href="#${id}top" startOffset="50%" text-anchor="middle">MUKUL &#9829; SHRUTI</textPath></text>
      <text fill="${R.bot}" font-size="${Math.round(R.size * .9)}" letter-spacing="${Math.max(3, R.ls - 2)}"><textPath href="#${id}bot" startOffset="50%" text-anchor="middle">11 &#183; 12 FEB 2027</textPath></text></g>`;
    const sig = `<text class="m2-sig" x="250" y="414" text-anchor="middle" font-family="${th.sig.font}" font-weight="${th.sig.w}" font-size="${Math.round(th.sig.size * .74)}" fill="${th.sig.c}">Hyderabad &#183; Seattle &#183; Forever</text>`;

    const border = `<circle cx="250" cy="250" r="232" fill="none" stroke="${th.border}" stroke-width="2.4"/>
      <circle cx="250" cy="250" r="224" fill="none" stroke="${th.dots}" stroke-width="1.2" stroke-dasharray="1.5 5" stroke-linecap="round"/>` +
      (th.double ? `<circle cx="250" cy="250" r="237" fill="none" stroke="${th.border}" stroke-width="1"/>` : "");

    const cls = ["m2", "m2-" + th.mode, A ? "m2a" : ""].join(" ").trim();
    return `<svg class="${cls}" data-anim="${th.anim}" viewBox="0 0 500 500" role="img" aria-label="Mukul and Shruti wedding monogram, ${th.name} style" xmlns="http://www.w3.org/2000/svg" style="color:${th.fg || P.ink};--ol:${th.ol || P.ink}">
  <title>Mukul &amp; Shruti &#183; ${th.name}</title>
  <defs>
    ${defsBg}
    <linearGradient id="${id}sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${th.sun ? th.sun[0] : "#fff"}"/><stop offset="1" stop-color="${th.sun ? th.sun[1] : "#fff"}"/></linearGradient>
    ${grad(id + "gm", th.m)}${grad(id + "gs", th.s)}
    <clipPath id="${id}cc"><circle cx="250" cy="250" r="226"/></clipPath>
    <clipPath id="${id}sph"><path d="M298 392 a15 15 0 0 1 30 0Z M314 392 a22 22 0 0 1 44 0Z M348 392 a14 14 0 0 1 28 0Z"/></clipPath>
    <filter id="${id}soft"><feGaussianBlur stdDeviation="8"/></filter>
    <filter id="${id}gl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="${id}sep" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".33 .33 .33 0 0 .33 .33 .33 0 0 .33 .33 .33 0 0 0 0 0 1 0"/>
      <feComponentTransfer><feFuncR type="table" tableValues=".2 .97"/><feFuncG type="table" tableValues=".12 .92"/><feFuncB type="table" tableValues=".07 .8"/></feComponentTransfer></filter>
    <filter id="${id}gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer><feFuncA type="table" tableValues="0 .22"/></feComponentTransfer></filter>
    <path id="${id}top" d="M60 250 A190 190 0 0 1 440 250"/>
    <path id="${id}bot" d="M38 250 A212 212 0 0 0 462 250"/>
  </defs>
  <g class="m2-all"${th.sepia ? ` filter="url(#${id}sep)"` : ""}>
  ${bg}${washes}${stars}
  <g clip-path="url(#${id}cc)">${sun}
    <g class="m2-sky m2-sea" style="--d:0s">${lnk("sea", sea)}</g>
    <g class="m2-sky m2-hyd" style="--d:.15s">${lnk("hyd", hyd)}</g>
  </g>
  ${grid}
  <g class="m2-sky m2-gnd" style="--d:.3s">${lnk("ground", ground)}</g>
  ${border}${ring}
  <g class="m2-fly" style="--d:.4s">${lnk("ic", `<path d="M152 146 Q240 74 336 124" fill="none" stroke="${th.fly}" stroke-width="2" stroke-dasharray="5 6"/>
    <g transform="translate(346 128) rotate(24)"><path d="M-12 0 L10 -2 L16 0 L10 2Z M-2 -1 L-8 -11 L-4 -11 L4 -1Z M-2 1 L-8 11 L-4 11 L4 1Z M-12 0 l-3 -5 h3 l3 4z" fill="#5a6f92"/></g>`)}</g>
  ${letters}
  ${wrap("m2-heart", .2, "heart", `<path d="M250 210 c-6 -10 -20 -6 -18 6 c2 9 18 18 18 18 s16 -9 18 -18 c2 -12 -12 -16 -18 -6z" fill="#e2445c"/>`)}
  ${wrap("m2-toran", .1, "toran", garland(96, 186, 392, 180, 34, 22))}
  ${wrap("m2-ic", 0, "ic", controller)}
  ${wrap("m2-ic", .15, "food", pizza)}
  ${wrap("m2-ic", .3, "ic", bicycle)}
  ${wrap("m2-ic", .45, "ic", racket)}
  ${wrap("m2-ic", .6, "food", burger)}
  ${wrap("m2-ic", .75, "ic", paint)}
  ${wrap("m2-ic", .9, "ic", laptop)}
  ${wrap("m2-ic", 1.05, "food", parcel)}
  <g clip-path="url(#${id}cc)"><g class="m2-bike" style="--d:1.2s"><g transform="translate(212 378)">${beam}${lnk("bike", bikeParts)}</g></g></g>
  ${sig}
  ${th.grain ? `<rect x="12" y="12" width="476" height="476" filter="url(#${id}gr)" clip-path="url(#${id}cc)" style="mix-blend-mode:multiply"/>` : ""}
  </g>
</svg>`;
  }

  // ---------- animation styles (inserted once) ----------
  const ICONS = (a) => [".m2-ic", ".m2-toran", ".m2-heart", ".m2-fly"].map((c) => `.m2a[data-anim=${a}] ${c}`).join(",");
  const css = `
  .m2{display:block;width:100%;height:auto}
  .m2-line .m2-lnk *:not(text):not(g){fill:none!important;stroke:var(--ln)!important;stroke-width:1.7px;stroke-linecap:round;stroke-linejoin:round}
  .m2-line .m2-lnk [data-fine] *{stroke-width:.6px!important}
  .m2-line .m2-lnk text{fill:var(--ln)}
  .m2-doodle .m2-lnk *:not(text):not(g):not([stroke]):not([data-keep] *):not([data-fine] *){stroke:var(--ol);stroke-width:1.8px;stroke-linejoin:round}
  .m2a .m2-ic,.m2a .m2-toran,.m2a .m2-heart,.m2a .m2-lt,.m2a .m2-wash,.m2a .m2-fly{transform-box:fill-box;transform-origin:center}
  .m2a .m2-spin{transform-box:fill-box;transform-origin:center;animation:m2Rot .5s linear 16}
  .m2a .m2-dup{transform-box:fill-box;transform-origin:100% 50%;animation:m2Flap .45s ease-in-out 18 alternate}
  .m2a .m2-star{animation:m2Tw 1.8s ease-in-out 6 alternate;animation-delay:var(--d)}
  @keyframes m2Rot{to{transform:rotate(360deg)}}
  @keyframes m2Flap{from{transform:skewY(-7deg) scaleX(.9)}to{transform:skewY(6deg) scaleX(1.06)}}
  @keyframes m2Tw{from{opacity:.2}to{opacity:1}}
  @keyframes m2Fade{from{opacity:0}to{opacity:1}}
  @keyframes m2Pop{from{opacity:0;transform:scale(.3) translateY(18px)}to{opacity:1;transform:none}}
  @keyframes m2Ride{from{opacity:0;transform:translateX(-300px)}25%{opacity:1}75%{transform:translateX(10px)}to{opacity:1;transform:none}}

  /* bloom: watercolour */
  .m2a[data-anim=bloom] .m2-wash{animation:m2Bloom 1.8s ease-out both}
  @keyframes m2Bloom{from{opacity:0;transform:scale(.25)}to{opacity:.75;transform:none}}
  .m2a[data-anim=bloom] .m2-sky,.m2a[data-anim=bloom] .m2-gnd{animation:m2Fade 1.2s both;animation-delay:calc(.3s + var(--d))}
  .m2a[data-anim=bloom] .m2-lt{stroke:var(--lsk);animation:m2Ink 2.2s ease .5s both}
  .m2a[data-anim=bloom] .m2-s{animation-delay:.85s}
  @keyframes m2Ink{from{stroke-dasharray:1500;stroke-dashoffset:1500;fill-opacity:0;stroke-width:2.5}60%{stroke-dasharray:1500;stroke-dashoffset:0;fill-opacity:0;stroke-width:2.5}to{stroke-dasharray:1500;stroke-dashoffset:0;fill-opacity:1;stroke-width:0}}
  ${ICONS("bloom")}{animation:m2Pop .7s cubic-bezier(.2,1.4,.4,1) both;animation-delay:calc(2.2s + var(--d))}
  .m2a[data-anim=bloom] .m2-bike{animation:m2Ride 1.5s cubic-bezier(.2,.8,.3,1) 2.8s both}
  .m2a[data-anim=bloom] .m2-ring,.m2a[data-anim=bloom] .m2-sig{animation:m2Fade 1.2s 3.2s both}

  /* rise: retro sunset */
  .m2a[data-anim=rise] .m2-sun{animation:m2Up 1.6s cubic-bezier(.2,.8,.3,1) both}
  @keyframes m2Up{from{transform:translateY(160px)}to{transform:none}}
  .m2a[data-anim=rise] .m2-sky,.m2a[data-anim=rise] .m2-gnd{animation:m2UpFade 1.2s cubic-bezier(.2,.8,.3,1) both;animation-delay:calc(.6s + var(--d))}
  @keyframes m2UpFade{from{opacity:0;transform:translateY(80px)}to{opacity:1;transform:none}}
  .m2a[data-anim=rise] .m2-lt{animation:m2Drop 1s cubic-bezier(.3,1.35,.5,1) 1.2s both}
  .m2a[data-anim=rise] .m2-s{animation-delay:1.45s}
  @keyframes m2Drop{from{opacity:0;transform:translateY(-300px)}50%{opacity:1}to{opacity:1;transform:none}}
  ${ICONS("rise")}{animation:m2Pop .6s cubic-bezier(.2,1.5,.4,1) both;animation-delay:calc(2.3s + var(--d))}
  .m2a[data-anim=rise] .m2-bike{animation:m2Ride 1.6s cubic-bezier(.2,.8,.3,1) 2s both}
  .m2a[data-anim=rise] .m2-ring,.m2a[data-anim=rise] .m2-sig{animation:m2Fade 1s 3s both}

  /* gild: royal gold line-art draws itself */
  .m2a[data-anim=gild] .m2-lnk *{animation:m2Draw 2.4s ease both;animation-delay:calc(.2s + var(--d))}
  .m2a[data-anim=gild] .m2-ic .m2-lnk *{animation-delay:calc(1.2s + var(--d))}
  .m2a[data-anim=gild] .m2-bike .m2-lnk *{animation-delay:1.8s}
  @keyframes m2Draw{from{stroke-dasharray:1;stroke-dashoffset:1}to{stroke-dasharray:1;stroke-dashoffset:0}}
  .m2a[data-anim=gild] .m2-lt{animation:m2Rise 1.4s ease 1.4s both}
  .m2a[data-anim=gild] .m2-s{animation-delay:1.7s}
  @keyframes m2Rise{from{opacity:0;transform:translateY(18px) scale(.96)}to{opacity:1;transform:none}}
  .m2a[data-anim=gild] .m2-ring,.m2a[data-anim=gild] .m2-sig{animation:m2Fade 1.4s 2.6s both}

  /* flicker: neon signs switch on */
  .m2a[data-anim=flicker] .m2-sky,.m2a[data-anim=flicker] .m2-gnd,${ICONS("flicker")},.m2a[data-anim=flicker] .m2-bike,.m2a[data-anim=flicker] .m2-ring,.m2a[data-anim=flicker] .m2-sig{animation:m2Flick 1.3s linear both;animation-delay:calc(var(--f,0s) + var(--d,0s))}
  .m2a[data-anim=flicker] .m2-ic,.m2a[data-anim=flicker] .m2-toran,.m2a[data-anim=flicker] .m2-heart,.m2a[data-anim=flicker] .m2-fly{--f:1.8s}
  .m2a[data-anim=flicker] .m2-bike{--f:1.6s}
  .m2a[data-anim=flicker] .m2-ring{--f:2.6s}
  .m2a[data-anim=flicker] .m2-sig{--f:3s}
  .m2a[data-anim=flicker] .m2-lt{animation:m2Flick 1.3s linear .6s both,m2Hum 1.6s ease-in-out 2.4s 4 alternate}
  .m2a[data-anim=flicker] .m2-s{animation-delay:1s,2.8s}
  @keyframes m2Flick{0%{opacity:0}8%{opacity:1}11%{opacity:.08}19%{opacity:.9}22%{opacity:.12}32%{opacity:1}36%{opacity:.35}40%,100%{opacity:1}}
  @keyframes m2Hum{to{opacity:.78}}

  /* jelly: candy stickers wobble in */
  .m2a[data-anim=jelly] .m2-ic,.m2a[data-anim=jelly] .m2-toran,.m2a[data-anim=jelly] .m2-heart,.m2a[data-anim=jelly] .m2-fly{animation:m2Jelly .9s both,m2Float 2.2s ease-in-out 4 alternate;animation-delay:calc(1s + var(--d)),calc(2s + var(--d))}
  .m2a[data-anim=jelly] .m2-lt{animation:m2Jelly 1s .15s both}
  .m2a[data-anim=jelly] .m2-s{animation-delay:.4s}
  .m2a[data-anim=jelly] .m2-sky,.m2a[data-anim=jelly] .m2-gnd{transform-box:fill-box;transform-origin:50% 100%;animation:m2Jelly 1s both;animation-delay:calc(.5s + var(--d))}
  .m2a[data-anim=jelly] .m2-bike{animation:m2Ride 1.4s cubic-bezier(.3,1.4,.5,1) 2.2s both}
  .m2a[data-anim=jelly] .m2-ring,.m2a[data-anim=jelly] .m2-sig{animation:m2Fade 1s 2.6s both}
  @keyframes m2Jelly{0%{opacity:0;transform:scale(.2)}40%{opacity:1;transform:scale(1.18,.86)}60%{transform:scale(.92,1.08)}80%{transform:scale(1.04,.97)}to{opacity:1;transform:none}}
  @keyframes m2Float{from{transform:none}to{transform:translateY(-5px)}}

  /* stamp: vintage stamp thumps down */
  .m2a[data-anim=stamp] .m2-all{transform-origin:250px 250px;animation:m2Stamp .75s cubic-bezier(.6,0,.8,.3) both}
  @keyframes m2Stamp{0%{opacity:0;transform:scale(1.9) rotate(-14deg)}70%{opacity:1;transform:scale(.96) rotate(1deg)}85%{transform:scale(1.02)}to{opacity:1;transform:none}}
  .m2a[data-anim=stamp] .m2-ring{transform-origin:250px 250px;animation:m2Spin 1.4s cubic-bezier(.2,.8,.3,1) .7s both}
  @keyframes m2Spin{from{opacity:0;transform:rotate(-140deg)}to{opacity:1;transform:none}}
  ${ICONS("stamp")}{animation:m2Pop .5s cubic-bezier(.2,1.5,.4,1) both;animation-delay:calc(1.1s + var(--d))}
  .m2a[data-anim=stamp] .m2-bike{animation:m2Ride 1.3s cubic-bezier(.2,.8,.3,1) 1.8s both}
  .m2a[data-anim=stamp] .m2-sig{animation:m2Fade 1s 2.4s both}

  @media (prefers-reduced-motion:reduce){.m2a,.m2a *{animation:none!important}}`;
  const st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  // ---------- public API ----------
  const ORDER = ["blush", "sunset", "royal", "neon", "candy", "vintage"];
  window.MSLogoV2 = (o) => build(T[(o && o.theme) || "blush"] || T.blush, o);
  window.MSLogoV2.themes = ORDER.slice();
  window.MSLogoV2.fonts = FONTS;
  const entries = ORDER.map((k) => ({ id: T[k].id, name: T[k].name, blurb: T[k].blurb, isNew: true, svg: (o) => build(T[k], o) }));
  window.MSLogos = entries.concat(window.MSLogos || []);
})();
