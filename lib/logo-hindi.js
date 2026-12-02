/* Hindi monogram: मु (Mukul) and श्रु (Shruti) interlocked in Devanagari,
 * with small hand-drawn icons growing out of the letter strokes (paintbrush,
 * controller, badminton, bicycle, laptop, burger, pizza, Space Needle,
 * Charminar, a tiny motorbike) and optional Caveat callouts with curved arrows.
 * Inspired by the doodle-lettering style of designer @thee_basicss.
 *
 * MSLogoHindi({ theme: "kesar" | "peacock" | "blush", animate, labels })
 * returns an SVG string (600 viewBox, unique ids per call). labels default true.
 * Positioned shapes sit in an inner <g transform>, so CSS animation transforms
 * on the outer group never override the SVG placement.
 */
(function () {
  "use strict";
  let uid = 0;

  const FONTS = "https://fonts.googleapis.com/css2?family=Yatra+One&family=Tiro+Devanagari+Hindi&family=Kalam:wght@700&family=Caveat:wght@600;700&family=Cormorant+Garamond:wght@600&display=swap";

  // Devanagari as numeric entities so the file stays ASCII-safe.
  const MU = "&#x92E;&#x941;";                   // मु
  const SHRU = "&#x936;&#x94D;&#x930;&#x941;";   // श्रु

  const T = {
    kesar: {
      id: "hindi-kesar", name: "Hindi Monogram: Kesar", anim: "ink",
      blurb: "Yatra One Devanagari in saffron and maroon on cream, gold doodles. Animation: ink draws the letters, then each doodle pops in.",
      font: "'Yatra One', serif", w: 400, size: 250, mx: 236, sx: 366, y: 372, sk: 3,
      bg: "#fbf3e2", bg2: "#f5e3c0", border: "#7a1f2b", dots: "#c9952b",
      m: ["#f39c1f", "#e0701a"], s: ["#9e2235", "#6e1424"], cut: "#fbf3e2",
      P: { a: "#e0701a", b: "#9e2235", c: "#c9952b", ink: "#4a1a20", soft: "#f7d27a", pale: "#fff8ea" },
      lab: "#6e1424", arr: "#9e2235", foot: "#6e1424"
    },
    peacock: {
      id: "hindi-peacock", name: "Hindi Monogram: Peacock", anim: "fan",
      blurb: "Tiro Devanagari in teal and royal blue with gold, a peacock feather behind. Animation: the feather fans open, letters rise with a gold shimmer.",
      font: "'Tiro Devanagari Hindi', serif", w: 400, size: 262, mx: 234, sx: 370, y: 386, sk: 6, feather: true,
      bg: "#f2f6f1", bg2: "#dcebe6", border: "#0d4f5c", dots: "#c39a2e",
      m: ["#138a8a", "#0d5f6b"], s: ["#2453a6", "#16336f"], cut: "#f2f6f1",
      P: { a: "#138a8a", b: "#2453a6", c: "#c39a2e", ink: "#10304a", soft: "#9fd6cf", pale: "#fbfdf9" },
      lab: "#0d3f5c", arr: "#138a8a", foot: "#0d3f5c"
    },
    blush: {
      id: "hindi-blush", name: "Hindi Monogram: Blush Ink", anim: "bleed",
      blurb: "Hand-lettered Kalam in rose and sage watercolour. Animation: washes bloom, letters bleed in like wet ink, doodles drift down.",
      font: "'Kalam', cursive", w: 700, size: 240, mx: 226, sx: 376, y: 372, sk: 3, washes: ["#f6c9cf", "#d5e4c8", "#fbe2b0"],
      bg: "#fffaf6", bg2: "#fbeee9", border: "#b8475d", dots: "#8fae86",
      m: ["#e58a9a", "#b8475d"], s: ["#9fbf92", "#5d7f55"], cut: "#fffaf6",
      P: { a: "#d0607a", b: "#5d7f55", c: "#d9a84a", ink: "#4b3038", soft: "#f6c9cf", pale: "#fffdfb" },
      lab: "#7d2238", arr: "#b8475d", foot: "#7d2238"
    }
  };

  /* ---------- icons, each drawn around its own origin ---------- */
  const IC = {
    paint: (P) => `
      <path d="M-34 4 C-18 -16 26 -15 40 3 C52 18 36 33 18 26 C8 22 5 35 -8 35 C-28 35 -46 17 -34 4Z" fill="${P.pale}" stroke="${P.ink}" stroke-width="2.2"/>
      <circle cx="-17" cy="9" r="5.5" fill="${P.a}"/><circle cx="-1" cy="-2" r="5.5" fill="${P.c}"/><circle cx="17" cy="-2" r="5.5" fill="${P.b}"/><circle cx="29" cy="11" r="5.5" fill="${P.soft}" stroke="${P.ink}" stroke-width="1"/>
      <circle cx="-4" cy="21" r="5" fill="${P.bg}" stroke="${P.ink}" stroke-width="1.6"/>
      <g transform="translate(30 -6) rotate(36)"><rect x="-3.5" y="-62" width="7" height="50" rx="3.5" fill="${P.c}" stroke="${P.ink}" stroke-width="1.6"/>
        <rect x="-4.5" y="-14" width="9" height="11" rx="1.5" fill="#b9bec7" stroke="${P.ink}" stroke-width="1.4"/>
        <path d="M-4.5 -3 C-5 8 0 16 0 22 C0 16 5 8 4.5 -3Z" fill="${P.a}" stroke="${P.ink}" stroke-width="1.4"/></g>`,
    controller: (P) => `<g transform="translate(-38 -25)">
      <path d="M14 0 H62 C74 0 82 10 82 22 L78 40 C76 48 66 50 61 43 L55 34 H29 L23 43 C18 50 8 48 6 40 L2 22 C2 10 10 0 14 0Z" fill="${P.ink}"/>
      <path d="M18 18 h4.5 v-4.5 h4.5 v4.5 h4.5 v4.5 h-4.5 v4.5 h-4.5 v-4.5 h-4.5z" fill="${P.pale}"/>
      <circle cx="62" cy="14" r="3.6" fill="${P.c}"/><circle cx="69" cy="21" r="3.6" fill="${P.a}"/><circle cx="55" cy="21" r="3.6" fill="${P.soft}"/><circle cx="62" cy="28" r="3.6" fill="${P.b}" stroke="${P.pale}" stroke-width=".8"/></g>`,
    racket: (P, id) => `
      <clipPath id="${id}rk"><ellipse rx="19" ry="26"/></clipPath>
      <g clip-path="url(#${id}rk)" stroke="${P.ink}" stroke-width=".8" opacity=".55">${(() => { let s = ""; for (let i = -16; i <= 16; i += 5) s += `<line x1="${i}" y1="-28" x2="${i}" y2="28"/>`; for (let j = -24; j <= 24; j += 5) s += `<line x1="-20" y1="${j}" x2="20" y2="${j}"/>`; return s; })()}</g>
      <ellipse rx="19" ry="26" fill="none" stroke="${P.b}" stroke-width="4.5"/>
      <path d="M0 26 V62" stroke="${P.ink}" stroke-width="4" stroke-linecap="round"/><rect x="-4" y="58" width="8" height="24" rx="3" fill="${P.a}"/>
      <path d="M14 -34 q12 -12 22 -14" fill="none" stroke="${P.c}" stroke-width="1.6" stroke-dasharray="3 4"/>
      <g transform="translate(46 -52) rotate(48)"><path d="M-5 0 L-11 -20 H11 L5 0Z" fill="${P.pale}" stroke="${P.ink}" stroke-width="1.4"/>
        <path d="M-3 -2 L-6 -18 M0 -2 V-20 M3 -2 L6 -18" stroke="${P.ink}" stroke-width=".8" opacity=".5"/>
        <circle cy="3" r="5.5" fill="${P.c}" stroke="${P.ink}" stroke-width="1.4"/></g>`,
    bicycle: (P) => `<g fill="none" stroke="${P.ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="-26" cy="0" r="15"/><circle cx="26" cy="0" r="15"/>
      <path d="M-26 0 L-10 -22 L16 -22 L26 0 M-10 -22 L0 0 L16 -22 M0 0 L-26 0" stroke="${P.a}"/>
      <path d="M-15 -29 H-5 M16 -22 L13 -32 H22"/></g><circle cx="0" cy="0" r="3" fill="${P.ink}"/>`,
    laptop: (P) => `<g transform="translate(-40 -32)">
      <rect x="0" y="0" width="80" height="52" rx="5" fill="${P.ink}"/><rect x="5" y="5" width="70" height="42" rx="2" fill="${P.pale}"/>
      <text x="40" y="33" text-anchor="middle" font-family="'JetBrains Mono', Menlo, monospace" font-size="20" font-weight="700" fill="${P.b}">&lt;/&gt;</text>
      <path d="M-10 54 H90 L83 63 H-3Z" fill="${P.c}" stroke="${P.ink}" stroke-width="1.4"/></g>`,
    burger: (P) => `<g transform="translate(-23 -20)">
      <path d="M2 16 Q2 0 23 0 Q44 0 44 16Z" fill="#e9a23b" stroke="${P.ink}" stroke-width="1.6"/>
      <g fill="#fff3d6"><ellipse cx="14" cy="7" rx="2" ry="1.2"/><ellipse cx="23" cy="5" rx="2" ry="1.2"/><ellipse cx="31" cy="8" rx="2" ry="1.2"/><ellipse cx="20" cy="11" rx="2" ry="1.2"/></g>
      <path d="M0 18 q4 4 8 0 t8 0 t8 0 t8 0 t8 0 t6 0 v4 H0Z" fill="#7bc043"/>
      <path d="M2 21 H44 L39 28 L34 24 L28 30 L22 24 L7 26Z" fill="#ffd23f"/>
      <rect x="1" y="24" width="44" height="8" rx="4" fill="#7a4a2b"/>
      <path d="M2 32 H44 Q44 40 36 40 H10 Q2 40 2 32Z" fill="#e9a23b" stroke="${P.ink}" stroke-width="1.6"/></g>`,
    pizza: (P) => `<g transform="translate(-22 -26)">
      <path d="M2 10 Q22 1 42 10 L22 52Z" fill="#ffcf4a" stroke="${P.ink}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M0 6 Q22 -4 44 6 L42 12 Q22 3 2 12Z" fill="#d9963f" stroke="${P.ink}" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="15" cy="18" r="4.4" fill="#d64545"/><circle cx="29" cy="17" r="4" fill="#d64545"/><circle cx="22" cy="31" r="3.8" fill="#d64545"/>
      <ellipse cx="30" cy="27" rx="3" ry="1.6" fill="#5dbb63"/></g>`,
    needle: (P) => `<g stroke="${P.ink}" stroke-width="1.6" stroke-linejoin="round">
      <path d="M-9 0 L-3 -70 L3 -70 L9 0Z" fill="${P.b}"/><path d="M-12 -36 H12 L10 -31 H-10Z" fill="${P.c}"/>
      <ellipse cx="0" cy="-74" rx="24" ry="6.5" fill="${P.c}"/><path d="M-12 -80 h24 l-4 -9 h-16z" fill="${P.b}"/></g>
      <path d="M0 -89 V-112" stroke="${P.ink}" stroke-width="2.4" stroke-linecap="round"/>`,
    charminar: (P, id) => `<g fill="${P.a}" stroke="${P.ink}" stroke-width="1.5" stroke-linejoin="round">
      <rect x="-26" y="-58" width="52" height="58"/><rect x="-30" y="-69" width="60" height="11"/><path d="M-12 -69 Q0 -84 12 -69Z"/>
      <rect x="-36" y="-104" width="9" height="104"/><rect x="27" y="-104" width="9" height="104"/>
      <path d="M-37 -104 Q-31.5 -118 -26 -104Z M26 -104 Q31.5 -118 37 -104Z" fill="${P.c}"/>
      <rect x="-39" y="-80" width="15" height="4" fill="${P.c}"/><rect x="24" y="-80" width="15" height="4" fill="${P.c}"/></g>
      <path d="M-15 0 V-28 Q0 -50 15 -28 V0Z" fill="${P.pale}" stroke="${P.ink}" stroke-width="1.5"/>
      <circle cx="0" cy="-50" r="3" fill="${P.pale}"/><path d="M-31.5 -117 v-7 M31.5 -117 v-7" stroke="${P.ink}" stroke-width="1.6"/>`,
    moto: (P) => `
      <path d="M-26 -12 h-12 M-30 -4 h-14" stroke="${P.ink}" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>
      <circle cx="-17" cy="0" r="9" fill="none" stroke="${P.ink}" stroke-width="3"/><circle cx="19" cy="0" r="9" fill="none" stroke="${P.ink}" stroke-width="3"/>
      <path d="M-17 0 L-4 -12 H10 L19 0" fill="none" stroke="${P.ink}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M-10 -12 Q-4 -22 10 -18 L12 -12Z" fill="${P.b}" stroke="${P.ink}" stroke-width="1.4"/>
      <path d="M10 -18 L15 -28 H20" fill="none" stroke="${P.ink}" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="21" cy="-15" r="3" fill="${P.c}"/>`,
    heart: (P) => `<path d="M0 -6 c-5 -9 -18 -6 -16 5 c2 8 16 16 16 16 s14 -8 16 -16 c2 -11 -11 -14 -16 -5z" fill="${P.a}" stroke="${P.ink}" stroke-width="1.6"/>`
  };

  // Icon placements: [key, x, y, rotate, scale, delay]. Tuned against the letter shapes.
  const PLACE = [
    ["charminar", 172, 216, -3, .72, 0],     // standing on the headline of मु
    ["needle", 440, 216, 4, .84, .15],       // rising from the headline of श्रु
    ["moto", 302, 205, 0, .9, .3],           // riding along the joined headline
    ["paint", 94, 292, -14, .76, .45],       // leaning on the left stroke of म
    ["controller", 522, 268, 14, .64, .6],   // hanging off the right of श्रु
    ["racket", 528, 372, 24, .6, .75],
    ["pizza", 204, 476, -18, .82, .9],       // under the curl of मु's u
    ["burger", 396, 488, 8, .84, 1.05],      // under the curl of श्रु's u
    ["bicycle", 96, 420, 0, .72, 1.2],
    ["laptop", 508, 470, -8, .6, 1.35]
  ];

  // Callouts: [text, x, y, anchor, arrow path from label toward the icon, delay]
  const LABELS = [
    ["where we met: Hyderabad", 40, 66, "start", "M118 76 C128 92 140 102 154 110", 0],
    ["home now: Seattle", 562, 66, "end", "M478 76 C468 88 458 98 448 106", .1],
    ["Hyd bike days", 300, 142, "middle", "M302 150 C298 160 300 170 302 180", .2],
    ["her paintbrush", 32, 220, "start", "M66 228 C62 240 68 252 78 260", .3],
    ["his controller", 568, 220, "end", "M532 228 C536 236 532 244 526 250", .4],
    ["badminton dates", 568, 318, "end", "M552 326 C558 336 556 344 550 350", .5],
    ["weekend rides", 32, 370, "start", "M64 378 C60 388 66 396 76 400", .6],
    ["two engineers", 568, 430, "end", "M548 438 C546 446 540 450 532 452", .7],
    ["our Sunday pizza", 32, 528, "start", "M140 512 C156 506 168 498 178 490", .8],
    ["burger > everything", 568, 524, "end", "M468 508 C452 506 440 504 430 500", .9]
  ];

  function build(th, opts) {
    opts = opts || {};
    const id = "mh" + (++uid);
    const A = !!opts.animate;
    const showLabels = opts.labels !== false;
    const P = Object.assign({ bg: th.bg }, th.P);

    // Arch-shaped badge (a mehrab), transparent outside.
    const card = "M50 14 H550 Q586 14 586 50 V550 Q586 586 550 586 H50 Q14 586 14 550 V50 Q14 14 50 14Z";
    const archIn = "M126 540 V262 C126 170 200 104 300 84 C400 104 474 170 474 262 V540 Z";

    const washes = th.washes ? `<g class="mh-washes" filter="url(#${id}soft)" clip-path="url(#${id}ac)">
      <circle class="mh-wash" cx="210" cy="300" r="140" fill="${th.washes[0]}" opacity=".7"/>
      <circle class="mh-wash" cx="400" cy="330" r="130" fill="${th.washes[1]}" opacity=".7" style="--d:.2s"/>
      <circle class="mh-wash" cx="300" cy="170" r="100" fill="${th.washes[2]}" opacity=".7" style="--d:.4s"/></g>` : "";

    // Peacock feather fanned behind the letters.
    let feather = "";
    if (th.feather) {
      const one = (r) => `<g transform="rotate(${r})"><path d="M0 0 C-4 -90 -3 -190 0 -290" stroke="${P.c}" stroke-width="2" fill="none"/>
        ${[...Array(9)].map((_, i) => { const y = -60 - i * 24; const w = 6 + i * 1.8; return `<path d="M0 ${y} q${-w} -6 ${-w - 6} -18 M0 ${y} q${w} -6 ${w + 6} -18" stroke="${P.soft}" stroke-width="1.6" fill="none" opacity=".9"/>`; }).join("")}
        <ellipse cy="-300" rx="26" ry="34" fill="${P.a}"/><ellipse cy="-296" rx="16" ry="22" fill="${P.c}"/><ellipse cy="-292" rx="10" ry="14" fill="${P.b}"/><ellipse cy="-289" rx="5" ry="7" fill="#0b1f45"/></g>`;
      feather = `<g class="mh-feather" clip-path="url(#${id}fc)"><g transform="translate(300 590)" opacity=".34">${[-36, -18, 0, 18, 36].map((r, i) => `<g class="mh-plume" style="--r:${r}deg;--d:${i * .08}s">${one(r)}</g>`).join("")}</g></g>`;
    }

    // Letters: मु, then श्रु carved over it, then the top of मु re-drawn over श्रु (an over-under weave).
    const lt = (cls, x, txt, fill) => `<text class="mh-lt ${cls}" x="${x}" y="${th.y}" text-anchor="middle" font-family="${th.font}" font-weight="${th.w}" font-size="${th.size}" fill="${fill}" stroke-linejoin="round">${txt}</text>`;
    const mFill = `url(#${id}gm)`, sFill = `url(#${id}gs)`;
    const bold = th.sk ? ` stroke-width="${th.sk}"` : "";
    const letters = `<g class="mh-letters">
      <g class="mh-m">${lt("", th.mx, MU, mFill).replace("<text ", `<text stroke="url(#${id}gm)"${bold} `)}</g>
      <g class="mh-s">${lt("", th.sx, SHRU, sFill).replace("<text ", `<text stroke="${th.cut}" stroke-width="${10 + (th.sk || 0)}" paint-order="stroke" `)}
        ${lt("", th.sx, SHRU, sFill).replace("<text ", `<text stroke="url(#${id}gs)"${bold} `)}</g>
      <g class="mh-m mh-weave" clip-path="url(#${id}wv)">${lt("", th.mx, MU, mFill).replace("<text ", `<text stroke="${th.cut}" stroke-width="${10 + (th.sk || 0)}" paint-order="stroke" `)}
        ${lt("", th.mx, MU, mFill).replace("<text ", `<text stroke="url(#${id}gm)"${bold} `)}</g></g>`;

    const icons = PLACE.map(([k, x, y, r, s, d]) =>
      `<g class="mh-ic" style="--d:${d}s"><g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><g class="mh-bob" style="--b:${(d * 1.7) % 1.4}s"><g filter="url(#${id}rough)">${IC[k](P, id)}</g></g></g></g>`).join("");

    const labels = showLabels ? `<g class="mh-labels" font-family="'Caveat', cursive" font-weight="700" font-size="21" fill="${th.lab}">${LABELS.map(([t, x, y, a, d, dl]) =>
      `<g class="mh-lab" style="--d:${dl}s"><text x="${x}" y="${y}" text-anchor="${a}">${t.replace(/>/g, "&gt;")}</text>
        <path d="${d}" fill="none" stroke="${th.arr}" stroke-width="1.8" stroke-linecap="round" marker-end="url(#${id}ah)"/></g>`).join("")}</g>` : "";

    const foot = `<text class="mh-foot" x="300" y="${showLabels ? 566 : 556}" text-anchor="middle" font-family="'Cormorant Garamond', Georgia, serif" font-weight="600" font-size="19" letter-spacing="2" fill="${th.foot}">Mukul &amp; Shruti &#183; 11&#8211;12 Feb 2027</text>`;

    const cls = ["mh", "mh-" + th.anim, A ? "mha" : ""].join(" ").trim();
    return `<svg class="${cls}" viewBox="0 0 600 600" width="600" height="600" role="img" aria-label="Mukul and Shruti Hindi monogram, ${th.name.replace("Hindi Monogram: ", "")} style" xmlns="http://www.w3.org/2000/svg">
  <title>Mukul &amp; Shruti &#183; ${th.name}</title>
  <defs>
    <linearGradient id="${id}gm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${th.m[0]}"/><stop offset="1" stop-color="${th.m[1]}"/></linearGradient>
    <linearGradient id="${id}gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${th.s[0]}"/><stop offset="1" stop-color="${th.s[1]}"/></linearGradient>
    <radialGradient id="${id}bg" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="${th.bg}"/><stop offset="1" stop-color="${th.bg2}"/></radialGradient>
    <clipPath id="${id}ac"><path d="${card}"/></clipPath><clipPath id="${id}fc"><path d="${archIn}"/></clipPath>
    <clipPath id="${id}wv"><rect x="${th.mx + 30}" y="${th.y - th.size * .62}" width="${th.sx - th.mx}" height="${th.size * .36}"/></clipPath>
    <filter id="${id}soft"><feGaussianBlur stdDeviation="10"/></filter>
    <filter id="${id}rough" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="2.6"/></filter>
    <marker id="${id}ah" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1 L7 5 L1 9" fill="none" stroke="${th.arr}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></marker>
  </defs>
  <g class="mh-all">
  <g class="mh-badge"><path d="${card}" fill="url(#${id}bg)" stroke="${th.border}" stroke-width="3"/>
    <path d="M24 46 Q24 24 46 24 H554 Q576 24 576 46 V554 Q576 576 554 576 H46 Q24 576 24 554Z" fill="none" stroke="${th.border}" stroke-width="1" opacity=".5"/>
    <path d="${archIn}" fill="${th.bg}" fill-opacity=".55" stroke="${th.dots}" stroke-width="1.8" stroke-dasharray="1.5 6" stroke-linecap="round"/></g>
  ${washes}${feather}
  ${letters}
  ${icons}
  ${labels}
  ${foot}
  </g>
</svg>`;
  }

  /* ---------- animation styles (inserted once) ---------- */
  const css = `
  .mh{display:block;width:100%;height:auto}
  .mha .mh-ic,.mha .mh-lab,.mha .mh-wash,.mha .mh-m,.mha .mh-s,.mha .mh-bob,.mha .mh-plume{transform-box:fill-box;transform-origin:center}
  .mha .mh-plume{transform-box:view-box;transform-origin:0 0}
  @keyframes mhFade{from{opacity:0}to{opacity:1}}
  @keyframes mhPop{0%{opacity:0;transform:scale(.2) rotate(-12deg)}60%{opacity:1;transform:scale(1.15) rotate(3deg)}to{opacity:1;transform:none}}
  @keyframes mhBob{from{transform:none}to{transform:translateY(-4px) rotate(2deg)}}
  .mha .mh-bob{animation:mhBob 2.4s ease-in-out infinite alternate;animation-delay:calc(4s + var(--b))}
  .mha .mh-lab{animation:mhFade .8s ease both;animation-delay:calc(3.4s + var(--d))}
  .mha .mh-foot{animation:mhFade 1s ease 4.2s both}

  /* ink: kesar -- strokes draw, then the fill pours in */
  .mha.mh-ink .mh-lt{animation:mhInk 2.6s ease both}
  .mha.mh-ink .mh-s .mh-lt{animation-delay:.6s}
  .mha.mh-ink .mh-weave .mh-lt{animation-delay:.3s}
  @keyframes mhInk{from{stroke-dasharray:1400;stroke-dashoffset:1400;fill-opacity:0}65%{stroke-dasharray:1400;stroke-dashoffset:0;fill-opacity:0}to{stroke-dasharray:1400;stroke-dashoffset:0;fill-opacity:1}}
  .mha.mh-ink .mh-ic{animation:mhPop .6s cubic-bezier(.2,1.4,.4,1) both;animation-delay:calc(2.4s + var(--d))}

  /* fan: peacock -- feather opens, letters rise and shimmer */
  .mha.mh-fan .mh-plume{animation:mhFanOpen 1.4s cubic-bezier(.2,.9,.3,1) both;animation-delay:var(--d)}
  @keyframes mhFanOpen{from{opacity:0;transform:rotate(calc(var(--r) * -1)) scale(.5)}to{opacity:1;transform:none}}
  .mha.mh-fan .mh-m{animation:mhRise 1.2s cubic-bezier(.2,.9,.3,1) .9s both}
  .mha.mh-fan .mh-s{animation:mhRise 1.2s cubic-bezier(.2,.9,.3,1) 1.2s both}
  .mha.mh-fan .mh-weave{animation-delay:.9s}
  @keyframes mhRise{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:none}}
  .mha.mh-fan .mh-letters{animation:mhGlint 1.6s ease 2.2s both}
  @keyframes mhGlint{0%,100%{filter:none}50%{filter:brightness(1.25) saturate(1.2)}}
  .mha.mh-fan .mh-ic{animation:mhSwing .8s cubic-bezier(.2,1.3,.4,1) both;animation-delay:calc(2.2s + var(--d))}
  @keyframes mhSwing{from{opacity:0;transform:translateY(-30px) rotate(-25deg)}to{opacity:1;transform:none}}

  /* bleed: blush ink -- washes bloom, letters soak in, doodles drift down */
  .mha.mh-bleed .mh-wash{animation:mhBloom 1.8s ease-out both;animation-delay:var(--d,0s)}
  @keyframes mhBloom{from{opacity:0;transform:scale(.3)}to{opacity:.7;transform:none}}
  .mha.mh-bleed .mh-m{animation:mhBleed 1.8s ease .6s both}
  .mha.mh-bleed .mh-s{animation:mhBleed 1.8s ease 1s both}
  .mha.mh-bleed .mh-weave{animation-delay:.6s}
  @keyframes mhBleed{from{opacity:0;filter:blur(10px)}to{opacity:1;filter:blur(0)}}
  .mha.mh-bleed .mh-ic{animation:mhDrift 1s ease-out both;animation-delay:calc(2.2s + var(--d))}
  @keyframes mhDrift{from{opacity:0;transform:translateY(-36px) rotate(10deg)}to{opacity:1;transform:none}}

  @media (prefers-reduced-motion:reduce){.mha,.mha *{animation:none!important}}`;
  const st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  const ORDER = ["kesar", "peacock", "blush"];
  window.MSLogoHindi = (o) => build(T[(o && o.theme) || "kesar"] || T.kesar, o);
  window.MSLogoHindi.themes = ORDER.slice();
  window.MSLogoHindi.fonts = FONTS;
  // Shared with lib/logo-kw.js (Kesar icons and palette).
  window.MSLogoHindi.icons = IC;
  window.MSLogoHindi.kesar = T.kesar;
  window.MSLogoHindi.entries = ORDER.map((k) => ({ id: T[k].id, name: T[k].name, blurb: T[k].blurb, isNew: true, svg: (o) => build(T[k], o) }));
})();
