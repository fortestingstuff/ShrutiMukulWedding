/* Alternative M & S wedding logos.
 * window.MSLogos = [{ id, name, blurb, svg(opts) }]
 * svg({ animate }) -> self-contained SVG string (square 600 viewBox, unique ids per call).
 * Fonts used: Playfair Display (700 italic), Cinzel (500/700), Great Vibes, Tiro Devanagari Hindi,
 * JetBrains Mono (500/700), Alfa Slab One. Non-ASCII glyphs are written as numeric entities.
 */
(function () {
  "use strict";
  let uid = 0;
  const f = (n) => Math.round(n * 10) / 10;
  const rad = (deg) => (deg * Math.PI) / 180;
  const pt = (cx, cy, r, deg) => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))];

  // Closed Catmull-Rom spline through points -> smooth path.
  function smooth(pts) {
    const n = pts.length;
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
    }
    return d + "Z";
  }

  function open(name, label, animate) {
    return `<svg class="msl msl-${name}${animate ? " msl-anim" : ""}" viewBox="0 0 600 600" width="600" height="600" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg"><title>${label}</title>`;
  }

  /* ---------- small reusable drawings ---------- */
  const heartPath = (x, y, s) =>
    `M${x} ${f(y + 0.3 * s)} C${f(x - 0.1 * s)} ${f(y - 0.05 * s)} ${f(x - 0.6 * s)} ${f(y - 0.05 * s)} ${f(x - 0.55 * s)} ${f(y + 0.35 * s)} C${f(x - 0.5 * s)} ${f(y + 0.65 * s)} ${x} ${f(y + 0.9 * s)} ${x} ${f(y + 0.9 * s)} C${x} ${f(y + 0.9 * s)} ${f(x + 0.5 * s)} ${f(y + 0.65 * s)} ${f(x + 0.55 * s)} ${f(y + 0.35 * s)} C${f(x + 0.6 * s)} ${f(y - 0.05 * s)} ${f(x + 0.1 * s)} ${f(y - 0.05 * s)} ${x} ${f(y + 0.3 * s)}Z`;

  function marigold(id, r, c1, c2, c3) {
    // a ruffled marigold drawn around (0,0)
    let s = `<g id="${id}">`;
    for (let i = 0; i < 12; i++) { const [x, y] = pt(0, 0, r * 0.62, i * 30); s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.42)}" fill="${c1}"/>`; }
    for (let i = 0; i < 9; i++) { const [x, y] = pt(0, 0, r * 0.36, i * 40 + 15); s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.32)}" fill="${c2}"/>`; }
    s += `<circle r="${f(r * 0.26)}" fill="${c3}"/><circle cx="${f(-r * 0.08)}" cy="${f(-r * 0.08)}" r="${f(r * 0.1)}" fill="#fff3c4" opacity=".7"/></g>`;
    return s;
  }

  function bicycle(x, y, s, frame, wheel, sw) {
    return `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="-30" cy="0" r="20" stroke="${wheel}" stroke-width="${sw}"/><circle cx="30" cy="0" r="20" stroke="${wheel}" stroke-width="${sw}"/>
      <path d="M-30 0 L-12 -28 L20 -28 L30 0 M-12 -28 L0 0 L20 -28 M0 0 L-30 0 M-18 -36 H-6 M20 -28 L17 -40 H28" stroke="${frame}" stroke-width="${sw}"/>
      <circle cx="0" cy="0" r="3.5" fill="${frame}" stroke="none"/></g>`;
  }

  /* ======================================================================
   * 1. Royal crest
   * ==================================================================== */
  function royalCrest(o) {
    const id = "mslc" + (++uid);
    const gold = `url(#${id}g)`;
    // wheat sheaf behind the S
    let wheat = "";
    for (let i = -4; i <= 4; i++) {
      const tx = 355 + i * 9, ty = 215 + Math.abs(i) * 7;
      wheat += `<path d="M355 430 Q${355 + i * 4} 330 ${tx} ${ty}" fill="none" stroke="#e9c46a" stroke-width="2"/>`;
      for (let k = 0; k < 4; k++) {
        const yy = ty + k * 11;
        wheat += `<ellipse cx="${tx - 3}" cy="${yy}" rx="2.6" ry="6" transform="rotate(-25 ${tx - 3} ${yy})" fill="#e9c46a"/><ellipse cx="${tx + 3}" cy="${yy}" rx="2.6" ry="6" transform="rotate(25 ${tx + 3} ${yy})" fill="#e9c46a"/>`;
      }
    }
    // glory rays behind the kalash
    let rays = "";
    for (let i = 0; i <= 12; i++) {
      const a = 195 + i * 12.5;
      const [x1, y1] = pt(300, 120, 52, a), [x2, y2] = pt(300, 120, i % 2 ? 82 : 96, a);
      rays += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"/>`;
    }
    const mantle = `<path d="M205 168 C150 140 92 168 96 232 C99 276 140 292 156 268 C134 262 126 232 146 214 C160 202 182 204 190 218 C170 214 162 236 176 244 C186 228 196 210 205 205Z"/>
      <path d="M196 260 C140 250 96 290 112 346 C122 382 162 388 172 362 C150 360 140 334 160 318 C172 310 186 316 188 326 C176 326 172 344 186 348 C192 330 194 300 196 280Z"/>
      <path d="M205 380 C160 380 132 420 150 458 C162 482 194 478 198 458 C182 456 176 436 190 428 C200 424 208 432 206 440 C198 442 198 454 208 454 C212 438 214 410 214 396Z"/>`;
    return open("royal-crest", "Mukul and Shruti royal crest monogram", o.animate) + `
  <defs>
    <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe7a6"/><stop offset=".45" stop-color="#d6a640"/><stop offset="1" stop-color="#8a6416"/></linearGradient>
    <linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a3304a"/><stop offset="1" stop-color="#5e1426"/></linearGradient>
    <linearGradient id="${id}h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3c7448"/><stop offset="1" stop-color="#1f4628"/></linearGradient>
    <linearGradient id="${id}p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9b2b48"/><stop offset="1" stop-color="#5e1426"/></linearGradient>
    <pattern id="${id}ph" width="22" height="22" patternUnits="userSpaceOnUse">
      <path d="M11 2 L20 11 L11 20 L2 11Z" fill="none" stroke="#f2b632" stroke-width="1.3" opacity=".55"/>
      <path d="M11 7 L15 11 L11 15 L7 11Z" fill="#f2b632" opacity=".35"/>
    </pattern>
    <clipPath id="${id}cl"><path d="M190 190 H410 V310 C410 395 360 440 300 470 C240 440 190 395 190 310Z"/></clipPath>
    <path id="${id}rb" d="M128 494 Q300 556 472 494"/>
    <filter id="${id}sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#3a1a10" flood-opacity=".35"/></filter>
  </defs>
  <g filter="url(#${id}sh)">
  <!-- crossed racket and paintbrush behind the shield -->
  <g class="a" style="--d:.9s">
    <g transform="rotate(-38 300 320)">
      <rect x="295" y="40" width="10" height="440" rx="5" fill="#b9783f"/>
      <rect x="293" y="470" width="14" height="22" rx="3" fill="#b7bcc6"/>
      <path d="M293 492 C290 520 300 548 300 556 C300 548 310 520 307 492Z" fill="#7d2238"/>
    </g>
    <g transform="rotate(38 300 320)">
      <path d="M300 92 V470" stroke="#3b3b4f" stroke-width="5"/>
      <rect x="294" y="440" width="12" height="44" rx="4" fill="#7d2238"/>
      <ellipse cx="300" cy="58" rx="30" ry="40" fill="none" stroke="#3b3b4f" stroke-width="6"/>
      <g stroke="#9aa0b4" stroke-width="1"><path d="M282 30 V86 M291 22 V94 M300 20 V98 M309 22 V94 M318 30 V86 M274 40 H326 M272 50 H328 M272 60 H328 M272 70 H328 M274 80 H326"/></g>
    </g>
  </g>
  <!-- mantling -->
  <g class="fd" style="--d:1.1s" fill="url(#${id}p)" stroke="#d6a640" stroke-width="2">${mantle}<g transform="translate(600 0) scale(-1 1)">${mantle}</g></g>
  <!-- kalash with glory -->
  <g class="a" style="--d:1.3s">
    <g stroke="#d6a640" stroke-width="3" stroke-linecap="round" opacity=".8">${rays}</g>
    <path d="M300 64 C278 56 262 70 258 86 C276 78 290 80 300 92 C310 80 324 78 342 86 C338 70 322 56 300 64Z" fill="#4f8a4e"/>
    <path d="M300 92 C286 70 270 62 248 64 C258 80 276 90 300 96 M300 92 C314 70 330 62 352 64 C342 80 324 90 300 96" fill="#3c7448"/>
    <ellipse cx="300" cy="66" rx="16" ry="20" fill="#8b5a2b"/><path d="M292 50 Q300 38 308 50" fill="none" stroke="#5f3b1a" stroke-width="3"/>
    <rect x="276" y="92" width="48" height="10" rx="5" fill="${gold}"/>
    <path d="M284 102 H316 L320 112 C346 118 352 146 336 160 C322 172 278 172 264 160 C248 146 254 118 280 112Z" fill="${gold}" stroke="#8a6416" stroke-width="1.5"/>
    <path d="M262 132 C286 140 314 140 338 132" fill="none" stroke="#b3203a" stroke-width="4"/>
    <circle cx="300" cy="150" r="5" fill="#b3203a"/>
  </g>
  <!-- shield -->
  <g class="a" style="--d:.1s">
    <path d="M186 146 H414 V310 C414 398 362 446 300 476 C238 446 186 398 186 310Z" fill="${gold}"/>
    <g clip-path="url(#${id}cl)">
      <rect x="186" y="186" width="114" height="300" fill="url(#${id}r)"/>
      <rect x="186" y="186" width="114" height="300" fill="url(#${id}ph)"/>
      <rect x="300" y="186" width="114" height="300" fill="url(#${id}h)"/>
      <g opacity=".55">${wheat}</g>
    </g>
    <rect x="190" y="150" width="220" height="40" fill="#f6e3b0"/>
    <use href="#${id}mg" x="240" y="170"/><use href="#${id}mg" x="300" y="170"/><use href="#${id}mg" x="360" y="170"/>
    <path d="M300 190 V468" stroke="${gold}" stroke-width="4"/>
    <path d="M190 190 H410" stroke="${gold}" stroke-width="4"/>
    <path d="M186 146 H414 V310 C414 398 362 446 300 476 C238 446 186 398 186 310Z" fill="none" stroke="#8a6416" stroke-width="2"/>
    <path d="M196 156 H404 V310 C404 390 356 434 300 464 C244 434 196 390 196 310Z" fill="none" stroke="#fbe7a6" stroke-width="1.2" stroke-dasharray="2 4"/>
  </g>
  <defs>${marigold(id + "mg", 15, "#ef7d0c", "#f6a81b", "#c45a06")}</defs>
  <g class="a" style="--d:.6s" font-family="'Playfair Display', Georgia, serif" font-style="italic" font-weight="700" font-size="128" text-anchor="middle" fill="#fdf1d6" stroke="#d6a640" stroke-width="2.5" paint-order="stroke">
    <text x="246" y="372">M</text><text x="356" y="372">S</text>
  </g>
  <!-- ribbon -->
  <g class="a" style="--d:1.6s">
    <path d="M132 478 L76 488 L98 510 L70 532 L124 528Z M468 478 L524 488 L502 510 L530 532 L476 528Z" fill="#5e1426" stroke="#d6a640" stroke-width="2"/>
    <path d="M120 470 Q300 532 480 470 L486 520 Q300 582 114 520Z" fill="url(#${id}r)" stroke="#d6a640" stroke-width="2.5"/>
    <text font-family="Cinzel, serif" font-weight="700" font-size="21" letter-spacing="3" fill="#fbe7a6"><textPath href="#${id}rb" startOffset="50%" text-anchor="middle">11 &#183; 12 &#183; II &#183; MMXXVII</textPath></text>
  </g>
  </g>
</svg>`;
  }

  /* ======================================================================
   * 2. One line
   * ==================================================================== */
  function oneLine(o) {
    const id = "msol" + (++uid);
    // one continuous stroke: baseline -> M -> heart -> S -> Space Needle -> baseline
    const d = "M56 404 C80 404 96 404 112 402 " +
      "C124 360 128 280 146 226 C158 268 172 318 186 344 C198 300 214 250 232 226 C240 280 238 350 248 398 " +
      "C262 420 318 424 332 404 " +
      "C300 376 270 330 280 290 C290 252 334 252 342 292 C350 252 394 252 404 290 C414 330 384 376 342 410 " +
      "C390 396 452 330 466 268 C474 232 440 214 422 236 C404 258 428 282 446 296 C470 316 486 352 462 384 C444 406 408 404 404 384 " +
      "C424 404 470 406 502 404 " +
      "L511 352 L514 296 L497 288 L541 288 L524 280 L519 264 L519 228 L519 264 L514 280 L497 288 M541 288 L524 296 L527 352 L536 404 C552 404 566 404 580 404";
    return open("one-line", "Mukul and Shruti one-line monogram with a heart and the Space Needle", o.animate) + `
  <defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b8475d"/><stop offset=".5" stop-color="#7d2238"/><stop offset="1" stop-color="#4f6e48"/></linearGradient></defs>
  <g transform="translate(0 -36)"><path class="dr" style="--d:.1s;--t:3.2s" pathLength="1" d="${d}" fill="none" stroke="url(#${id}g)" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path class="a" style="--d:3s" d="${heartPath(342, 302, 26)}" fill="#e2445c" opacity=".9"/>
  <g class="fd" style="--d:3.2s" text-anchor="middle">
    <text x="300" y="470" font-family="'Great Vibes', cursive" font-size="44" fill="#7d2238">Mukul &amp; Shruti</text>
    <text x="300" y="506" font-family="Cinzel, serif" font-size="15" letter-spacing="6" fill="#4f6e48">SEATTLE &#183; 11 &#183; 12 &#183; 2027 &#183; HARYANA</text>
  </g></g>
</svg>`;
  }

  /* ======================================================================
   * 3. Mandala
   * ==================================================================== */
  function mandala(o) {
    const id = "msmd" + (++uid);
    let outer = "", petals = "", leaves = "", dots = "", scallop = "";
    for (let i = 0; i < 28; i++) { const [x, y] = pt(300, 300, 262, i * (360 / 28)); outer += `<use href="#${id}mg" x="${f(x)}" y="${f(y)}"/>`; }
    for (let i = 0; i < 16; i++) {
      const a = i * 22.5;
      petals += `<g transform="rotate(${a} 300 300)"><path d="M300 72 C262 100 266 140 300 160 C334 140 338 100 300 72Z" fill="${i % 2 ? "#ef7d0c" : "#c2185b"}"/><path d="M300 90 C284 108 286 132 300 146 C314 132 316 108 300 90Z" fill="${i % 2 ? "#ffd166" : "#f48fb1"}"/><circle cx="300" cy="62" r="4" fill="#d6a640"/></g>`;
      leaves += `<g transform="rotate(${a + 11.25} 300 300)"><path d="M300 96 C288 116 288 136 300 152 C312 136 312 116 300 96Z" fill="#3c7448"/></g>`;
    }
    for (let i = 0; i < 48; i++) { const [x, y] = pt(300, 300, 136, i * 7.5); dots += `<circle cx="${f(x)}" cy="${f(y)}" r="2.6"/>`; }
    for (let i = 0; i < 30; i++) { const [x, y] = pt(300, 300, 116, i * 12); scallop += `<circle cx="${f(x)}" cy="${f(y)}" r="10"/>`; }
    return open("mandala", "Mukul and Shruti marigold rangoli mandala monogram", o.animate) + `
  <defs>${marigold(id + "mg", 19, "#ef7d0c", "#f6a81b", "#b84f05")}
    <radialGradient id="${id}c"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#fbeed6"/></radialGradient></defs>
  <g class="sp" style="--d:1.2s">${outer}</g>
  <circle class="fd" style="--d:1s" cx="300" cy="300" r="238" fill="none" stroke="#d6a640" stroke-width="2.5"/>
  <circle class="fd" style="--d:1s" cx="300" cy="300" r="244" fill="none" stroke="#d6a640" stroke-width="1" stroke-dasharray="1.5 5"/>
  <circle class="fd" style="--d:.2s" cx="300" cy="300" r="232" fill="#fff8ec"/>
  <g class="sp" style="--d:.8s">${leaves}</g>
  <g class="sp" style="--d:.6s">${petals}</g>
  <g class="sp" style="--d:.4s"><g fill="#d6a640">${dots}</g><g fill="#7d2238">${scallop}</g></g>
  <circle class="a" style="--d:.2s" cx="300" cy="300" r="112" fill="url(#${id}c)" stroke="#d6a640" stroke-width="2"/>
  <g class="a" style="--d:1.6s" text-anchor="middle">
    <text x="300" y="242" font-family="Cinzel, serif" font-size="13" letter-spacing="4" fill="#7d2238">11 &#183; 12 &#183; 2027</text>
    <text x="300" y="315" font-family="'Playfair Display', Georgia, serif" font-style="italic" font-weight="700" font-size="76" fill="#7d2238">M<tspan fill="#e2445c" font-size="44" dx="6" dy="-8">&#9829;</tspan><tspan dx="6" dy="8">S</tspan></text>
    <text x="300" y="368" lang="hi" font-family="'Tiro Devanagari Hindi', serif" font-size="40" fill="#3c7448">&#2350; <tspan fill="#e2445c" font-size="26" dy="-4">&#9829;</tspan> <tspan dy="4">&#2358;</tspan></text>
  </g>
</svg>`;
  }

  /* ======================================================================
   * 4. Travel patch
   * ==================================================================== */
  function travelPatch(o) {
    const id = "mstp" + (++uid);
    let trees = "";
    [[128, 432, 1], [150, 440, 1.3], [176, 446, .9], [420, 440, 1.2], [446, 434, 1], [470, 444, .8], [228, 452, .8]].forEach(([x, y, s]) => {
      trees += `<path d="M${x} ${f(y - 46 * s)} L${f(x + 14 * s)} ${f(y - 18 * s)} H${f(x + 7 * s)} L${f(x + 18 * s)} ${y} H${f(x - 18 * s)} L${f(x - 7 * s)} ${f(y - 18 * s)} H${f(x - 14 * s)}Z"/>`;
    });
    return open("travel-patch", "Mukul and Shruti embroidered travel patch: Seattle to Haryana", o.animate) + `
  <defs>
    <clipPath id="${id}c"><circle cx="300" cy="300" r="200"/></clipPath>
    <pattern id="${id}t" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="6" stroke="#fff" stroke-width="1.2" opacity=".09"/></pattern>
    <filter id="${id}sh" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="8" stdDeviation="7" flood-color="#0b1020" flood-opacity=".4"/></filter>
    <path id="${id}top" d="M78 300 A222 222 0 0 1 522 300"/>
    <path id="${id}bot" d="M56 300 A244 244 0 0 0 544 300"/>
  </defs>
  <g class="a" style="--d:.1s" filter="url(#${id}sh)">
    <circle cx="300" cy="300" r="282" fill="#f3e3c3"/>
    <circle cx="300" cy="300" r="280" fill="none" stroke="#d9c49c" stroke-width="10" stroke-dasharray="1.6 2.4"/>
    <circle cx="300" cy="300" r="270" fill="#1f2a44"/>
  </g>
  <g class="fd" style="--d:.3s">
    <circle cx="300" cy="300" r="260" fill="none" stroke="#f3e3c3" stroke-width="2.5" stroke-dasharray="8 6"/>
    <circle cx="300" cy="300" r="208" fill="none" stroke="#f3e3c3" stroke-width="2.5" stroke-dasharray="8 6"/>
  </g>
  <g class="a" style="--d:.4s" clip-path="url(#${id}c)">
    <rect x="100" y="100" width="400" height="400" fill="#f7cf7a"/>
    <rect x="100" y="210" width="400" height="50" fill="#f6a45d"/>
    <rect x="100" y="260" width="400" height="44" fill="#ee7d62"/>
    <rect x="100" y="304" width="400" height="60" fill="#cf5c76"/>
    <circle cx="210" cy="292" r="68" fill="#fff0c2"/>
    <g fill="#f6a45d"><rect x="130" y="300" width="160" height="5"/></g><g fill="#ee7d62"><rect x="130" y="314" width="160" height="7"/></g><g fill="#cf5c76"><rect x="130" y="330" width="160" height="9"/></g>
    <path d="M90 430 L210 276 L232 292 L254 262 L404 430Z" fill="#6c7fb0"/>
    <path d="M210 276 L232 292 L254 262 L278 296 L258 290 L240 306 L226 294 L196 302Z" fill="#fbf4e6"/>
    <path d="M254 262 L404 430 H330 L300 360 Z" fill="#5a6c9c"/>
    <g fill="#1f2a44">
      <path d="M392 432 L400 236 L406 236 L414 432Z"/>
      <path d="M388 328 H418 L416 334 H390Z"/>
      <ellipse cx="403" cy="232" rx="30" ry="7"/>
      <path d="M389 226 H417 L413 214 H393Z"/>
      <rect x="401.6" y="186" width="2.8" height="28"/>
    </g>
    <g fill="#26553b">${trees}</g>
    <rect x="100" y="436" width="400" height="24" fill="#3e7fb0"/>
    <path d="M140 448 q10 -5 20 0 t20 0 M240 450 q10 -5 20 0 t20 0 M350 447 q10 -5 20 0 t20 0" fill="none" stroke="#bfe0f2" stroke-width="2.4" stroke-linecap="round"/>
    <rect x="100" y="460" width="400" height="60" fill="#2f6a46"/>
    <rect x="100" y="496" width="400" height="8" fill="#e9b44c"/>
    ${bicycle(300, 478, .95, "#f3e3c3", "#1f2a44", 5)}
    <rect x="100" y="100" width="400" height="420" fill="url(#${id}t)"/>
  </g>
  <g class="fd" style="--d:.9s" font-family="'Alfa Slab One', 'Rockwell', Georgia, serif" fill="#f7cf7a">
    <text font-size="30" letter-spacing="3"><textPath href="#${id}top" startOffset="50%" text-anchor="middle">SEATTLE &#8594; HARYANA</textPath></text>
    <text font-size="24" letter-spacing="4"><textPath href="#${id}bot" startOffset="50%" text-anchor="middle">M &amp; S &#183; EST. 2027</textPath></text>
    <path d="${heartPath(56, 286, 26)}" fill="#ee7d62"/><path d="${heartPath(544, 286, 26)}" fill="#ee7d62"/>
  </g>
</svg>`;
  }

  /* ======================================================================
   * 5. Pixel
   * ==================================================================== */
  function pixel(o) {
    const C = 18, O = 12, layers = [];
    let cur = null;
    const layer = (d) => { cur = { d, paths: {} }; layers.push(cur); };
    // one path per colour per layer, so neighbouring pixels never show seams
    const put = (r, c, color) => { cur.paths[color] = (cur.paths[color] || "") + `M${O + c * C} ${O + r * C}h${C}v${C}h-${C}z`; };
    const draw = (map, r0, c0, pal) => map.forEach((line, r) => [...line].forEach((ch, c) => { if (pal[ch]) put(r0 + r, c0 + c, pal[ch]); }));
    layer(0);
    for (let r = 0; r < 32; r++) for (let c = 0; c < 32; c++) {
      const d = Math.min(r, c, 31 - r, 31 - c);
      if (d > 1) continue;
      put(r, c, d === 0 ? "#f2b632" : "#a8741a");
    }
    const M = ["XX....XX", "XXX..XXX", "XXXXXXXX", "XX.XX.XX", "XX....XX", "XX....XX", "XX....XX", "XX....XX", "XX....XX"];
    const S = [".XXXXXX.", "XX....XX", "XX......", "XXX.....", ".XXXXXX.", ".....XXX", "......XX", "XX....XX", ".XXXXXX."];
    const H = [".XX.XX.", "XWXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."];
    const D = { 2: ["XXX", "..X", "XXX", "X..", "XXX"], 0: ["XXX", "X.X", "X.X", "X.X", "XXX"], 7: ["XXX", "..X", "..X", ".X.", ".X."] };
    const pad = [".BBBBBBBBBB.", "BBBdBBBBByBB", "BBdddBBBbBrB", "BBBdBBBBBgBB", "BBBBBKKBBBBB", "BBBB....BBBB", ".BB......BB."];
    const shut = ["W.W.W.W", "WGWGWGW", ".WGWGW.", ".WWWWW.", "..WGW..", "..YYY..", ".RRRRR.", "..RRR.."];
    layer(.25);
    [[3, 14, "#6e64c8"], [14, 4, "#6e64c8"], [14, 27, "#6e64c8"], [12, 15, "#ff9fc0"], [29, 17, "#6e64c8"], [29, 28, "#4fd1a5"]].forEach(([r, c, k]) => put(r, c, k));
    layer(.5); draw(M, 4, 4, { X: "#7a1f45" }); draw(M, 3, 3, { X: "#ff5d8f" });
    layer(1.1); draw(S, 4, 22, { X: "#1f6e5a" }); draw(S, 3, 21, { X: "#4fd1a5" });
    layer(.8); draw(H, 5, 13, { X: "#8a1730", W: "#8a1730" }); draw(H, 4, 12, { X: "#ff3b5c", W: "#ffffff" });
    layer(1.4); ["2", "0", "2", "7"].forEach((n, i) => { draw(D[n], 16, 8 + i * 5, { X: "#8a6416" }); draw(D[n], 15, 7 + i * 5, { X: "#f2b632" }); });
    layer(1.7); draw(pad, 22, 4, { B: "#c9cbe0", K: "#6b6f93", d: "#33365a", r: "#e94f64", g: "#5dbb63", y: "#f2b632", b: "#4fb3e9" });
    layer(2); draw(shut, 21, 21, { W: "#f4f1e8", G: "#b9b4a8", Y: "#f2b632", R: "#e94f64" });
    let body = "";
    layers.forEach((L) => { body += `<g class="pxr" style="--d:${L.d}s">${Object.keys(L.paths).map((k) => `<path d="${L.paths[k]}" fill="${k}"/>`).join("")}</g>`; });
    return open("pixel", "Mukul and Shruti pixel art monogram with a heart, game controller and shuttlecock", o.animate) + `
  <g shape-rendering="crispEdges"><rect x="${O + 2 * C}" y="${O + 2 * C}" width="${28 * C}" height="${28 * C}" fill="#221d45"/>${body}</g>
</svg>`;
  }

  /* ======================================================================
   * 6. Code
   * ==================================================================== */
  function code(o) {
    const id = "mscd" + (++uid);
    const mono = "'JetBrains Mono', Menlo, Consolas, monospace";
    return open("code", "Mukul and Shruti code monogram: two git branches merging into a heart", o.animate) + `
  <defs>
    <linearGradient id="${id}bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1c2140"/><stop offset="1" stop-color="#11142a"/></linearGradient>
    <filter id="${id}gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="${id}sh" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#000" flood-opacity=".35"/></filter>
  </defs>
  <g class="a" style="--d:.05s">
    <rect x="34" y="58" width="532" height="484" rx="30" fill="url(#${id}bg)" filter="url(#${id}sh)"/>
    <rect x="34.5" y="58.5" width="531" height="483" rx="30" fill="none" stroke="#2e3561"/>
    <circle cx="70" cy="92" r="7" fill="#ff6b81"/><circle cx="94" cy="92" r="7" fill="#f2b632"/><circle cx="118" cy="92" r="7" fill="#4fd1a5"/>
    <text x="300" y="97" text-anchor="middle" font-family="${mono}" font-size="14" fill="#7f8ab0">forever.tsx</text>
    <path d="M34 120 H566" stroke="#2e3561"/>
  </g>
  <g fill="none" stroke-width="5" stroke-linecap="round">
    <path class="dr" style="--d:.4s;--t:1.2s" pathLength="1" d="M170 146 V206 C170 252 300 236 300 272" stroke="#ff5d8f"/>
    <path class="dr" style="--d:.4s;--t:1.2s" pathLength="1" d="M430 146 V206 C430 252 300 236 300 272" stroke="#4fd1a5"/>
    <path class="dr" style="--d:1.5s;--t:.5s" pathLength="1" d="M300 304 V336" stroke="#f2b632"/>
  </g>
  <g class="a" style="--d:.3s"><circle cx="170" cy="150" r="9" fill="#11142a" stroke="#ff5d8f" stroke-width="4"/><circle cx="430" cy="150" r="9" fill="#11142a" stroke="#4fd1a5" stroke-width="4"/></g>
  <g class="a" style="--d:.8s"><circle cx="170" cy="196" r="9" fill="#11142a" stroke="#ff5d8f" stroke-width="4"/><circle cx="430" cy="196" r="9" fill="#11142a" stroke="#4fd1a5" stroke-width="4"/></g>
  <g class="fd" style="--d:.5s" font-family="${mono}" font-size="15" font-weight="500">
    <text x="188" y="155" fill="#ff9fbc">patiala</text><text x="188" y="201" fill="#7f8ab0">hyderabad</text>
    <text x="412" y="155" fill="#8ff0cf" text-anchor="end">charkhi-dadri</text><text x="412" y="201" fill="#7f8ab0" text-anchor="end">seattle</text>
  </g>
  <path class="a beat" style="--d:1.4s" d="${heartPath(300, 266, 40)}" fill="#ff3b5c" filter="url(#${id}gl)"/>
  <circle class="a" style="--d:1.9s" cx="300" cy="342" r="7" fill="#f2b632"/>
  <text class="fd" style="--d:1.9s" x="316" y="347" font-family="${mono}" font-size="14" fill="#f2b632">main</text>
  <g class="fd" style="--d:2s;font-variant-ligatures:none;font-feature-settings:'calt' 0,'liga' 0" font-family="${mono}" font-weight="700" font-size="74" text-anchor="middle">
    <text x="300" y="430"><tspan fill="#7f8ab0">&lt;</tspan><tspan fill="#ff5d8f">M</tspan><tspan fill="#c9cbe0" font-weight="500"> &amp; </tspan><tspan fill="#4fd1a5">S</tspan><tspan fill="#7f8ab0"> /</tspan><tspan fill="#7f8ab0" dx="2">&gt;</tspan></text>
  </g>
  <g class="fd" style="--d:2.4s" font-family="${mono}" font-size="16">
    <text x="80" y="478" fill="#6c7699">// hyderabad -&gt; seattle -&gt; forever</text>
    <text x="80" y="508" fill="#4fd1a5">$ git merge --love<tspan fill="#c9cbe0"> 11.02.2027</tspan></text>
    <rect class="blink" x="366" y="494" width="9" height="18" fill="#c9cbe0"/>
  </g>
</svg>`;
  }

  /* ======================================================================
   * 7. Botanical wreath
   * ==================================================================== */
  function botanical(o) {
    const id = "msbt" + (++uid);
    const greens = ["#6d9a5f", "#86ad73", "#4f7d4a", "#9bbd8a", "#5e8c62"];
    let leaves = "";
    const skip = (a) => [135, 315].some((p) => Math.abs(((a - p + 540) % 360) - 180) < 30);
    let k = 0;
    for (let a = 0; a < 360; a += 6) {
      if (skip(a)) continue;
      const out = k % 2 ? 1 : -1, [x, y] = pt(300, 300, 200 + out * 6, a);
      const rot = a + 90 + out * 42 + (k % 3) * 6;
      const s = 1.05 + (k % 4) * 0.13;
      leaves += `<path d="M0 0 C7 -9 7 -26 0 -36 C-7 -26 -7 -9 0 0Z" transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s)})" fill="${greens[k % greens.length]}" opacity=".85"/>`;
      if (k % 5 === 2) { const [bx, by] = pt(300, 300, 200 - out * 18, a + 3); leaves += `<circle cx="${f(bx)}" cy="${f(by)}" r="4" fill="#c86b85" opacity=".85"/>`; }
      k++;
    }
    const peony = (x, y, s) => {
      let p = `<g transform="translate(${x} ${y}) scale(${s})">`;
      for (let i = 0; i < 9; i++) p += `<ellipse cx="0" cy="-26" rx="22" ry="28" transform="rotate(${i * 40})" fill="#f6b8c6" opacity=".75"/>`;
      for (let i = 0; i < 7; i++) p += `<ellipse cx="0" cy="-15" rx="16" ry="20" transform="rotate(${i * 51 + 20})" fill="#ee8fa8" opacity=".75"/>`;
      for (let i = 0; i < 5; i++) p += `<ellipse cx="0" cy="-7" rx="10" ry="13" transform="rotate(${i * 72 + 10})" fill="#d9617f" opacity=".8"/>`;
      for (let i = 0; i < 6; i++) { const [dx, dy] = pt(0, 0, 4, i * 60); p += `<circle cx="${f(dx)}" cy="${f(dy)}" r="2.2" fill="#f6c35b"/>`; }
      return p + "</g>";
    };
    return open("botanical", "Mukul and Shruti watercolor botanical wreath monogram", o.animate) + `
  <defs>
    <filter id="${id}wc" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="4" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="5" result="d"/>
      <feGaussianBlur in="d" stdDeviation=".6"/>
    </filter>
    <filter id="${id}soft"><feGaussianBlur stdDeviation="14"/></filter>
    ${marigold(id + "mg", 22, "#ef8a1c", "#f7b334", "#c45a06")}
  </defs>
  <g class="fd" style="--d:.1s" filter="url(#${id}soft)" opacity=".5">
    <circle cx="220" cy="250" r="110" fill="#f6d3d9"/><circle cx="380" cy="350" r="110" fill="#dde8d2"/><circle cx="300" cy="300" r="80" fill="#fbe8c4"/>
  </g>
  <g filter="url(#${id}wc)">
    <circle class="dr" style="--d:.2s;--t:1.6s" pathLength="1" cx="300" cy="300" r="200" fill="none" stroke="#7a9a64" stroke-width="2.2" transform="rotate(-90 300 300)"/>
    <g class="fd" style="--d:.6s">${leaves}</g>
    <g class="a" style="--d:1.2s">${peony(156, 446, 1.05)}</g>
    <g class="a" style="--d:1.4s">${peony(444, 154, 1.05)}</g>
    <g class="a" style="--d:1.6s">
      <use href="#${id}mg" x="${f(pt(300, 300, 200, 100)[0])}" y="${f(pt(300, 300, 200, 100)[1])}"/>
      <use href="#${id}mg" x="${f(pt(300, 300, 200, 168)[0])}" y="${f(pt(300, 300, 200, 168)[1])}"/>
      <use href="#${id}mg" x="${f(pt(300, 300, 200, 280)[0])}" y="${f(pt(300, 300, 200, 280)[1])}"/>
      <use href="#${id}mg" x="${f(pt(300, 300, 200, 348)[0])}" y="${f(pt(300, 300, 200, 348)[1])}"/>
    </g>
  </g>
  <g class="fd" style="--d:1.8s" text-anchor="middle">
    <text x="214" y="330" font-family="'Great Vibes', cursive" font-size="150" fill="#7d2238">M</text>
    <text x="392" y="338" font-family="'Great Vibes', cursive" font-size="150" fill="#4f6e48">S</text>
    <text x="300" y="384" font-family="Cinzel, serif" font-size="16" letter-spacing="5" fill="#7d2238">MUKUL &amp; SHRUTI</text>
    <path d="M232 400 H368" stroke="#c9a24a" stroke-width="1.2"/>
    <text x="300" y="422" font-family="Cinzel, serif" font-size="12" letter-spacing="3" fill="#4f6e48">11 &#183; 12 FEBRUARY 2027</text>
  </g>
</svg>`;
  }

  /* ======================================================================
   * 8. Wax seal
   * ==================================================================== */
  function waxSeal(o) {
    const id = "msws" + (++uid);
    const pts = [];
    for (let i = 0; i < 72; i++) {
      const t = rad(i * 5);
      const r = 206 + 7 * Math.sin(5 * t) + 5 * Math.sin(9 * t + 1) + 3.5 * Math.sin(14 * t + 2);
      pts.push([300 + r * Math.cos(t), 276 + r * Math.sin(t)]);
    }
    const drip = (x, y0, y1, w) => `M${x - w} ${y0} C${x - w} ${y0 + 24} ${x - w * 0.8} ${y1 - w} ${x} ${y1} C${x + w * 0.8} ${y1 - w} ${x + w} ${y0 + 24} ${x + w} ${y0}Z`;
    const tail = (dir) => {
      // ribbon tail from behind the seal down and out, with a V notch
      const x0 = 300 + dir * 40, x1 = 300 + dir * 190;
      return `<path d="M${x0 - 34} 300 L${x0 + 34} 300 L${x1 + 38} 572 L${x1} 546 L${x1 - 38} 572Z" fill="url(#${id}rb)" stroke="#b28a3a" stroke-width="1.5"/>
        <path d="M${x0} 300 L${x1} 546" stroke="#fff6dc" stroke-width="2" opacity=".6"/>`;
    };
    const mono = (dx, dy, fill, op) => `<g transform="translate(${dx} ${dy})" fill="${fill}" opacity="${op}" font-family="'Playfair Display', Georgia, serif" font-style="italic" font-weight="700" text-anchor="middle">
        <text x="238" y="320" font-size="146">M</text><text x="366" y="332" font-size="146">S</text>
        <path d="${heartPath(301, 342, 22)}"/>
        <text font-family="Cinzel, serif" font-style="normal" font-weight="700" font-size="17" letter-spacing="4"><textPath href="#${id}ring" startOffset="50%" text-anchor="middle">MUKUL &#183; SHRUTI &#183; MMXXVII</textPath></text>
      </g>`;
    return open("wax-seal", "Mukul and Shruti wax seal monogram with ribbon", o.animate) + `
  <defs>
    <radialGradient id="${id}w" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#d9404f"/><stop offset=".55" stop-color="#9e1b2c"/><stop offset="1" stop-color="#5a0b16"/></radialGradient>
    <radialGradient id="${id}in" cx=".62" cy=".66" r=".8"><stop offset="0" stop-color="#b52536"/><stop offset="1" stop-color="#7a1220"/></radialGradient>
    <linearGradient id="${id}rb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9bd78"/><stop offset=".5" stop-color="#f6e7bf"/><stop offset="1" stop-color="#c9a24a"/></linearGradient>
    <filter id="${id}sh" x="-15%" y="-15%" width="130%" height="135%"><feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#2a0508" flood-opacity=".45"/></filter>
    <filter id="${id}bl"><feGaussianBlur stdDeviation="10"/></filter>
    <path id="${id}ring" d="M300 404 A128 128 0 1 1 300.1 404"/>
  </defs>
  <g class="a" style="--d:.9s">${tail(-1)}${tail(1)}</g>
  <g class="drop" style="--d:.1s">
    <g filter="url(#${id}sh)">
      <path d="${smooth(pts)}" fill="url(#${id}w)"/>
      <path d="${drip(212, 440, 512, 16)} ${drip(372, 450, 530, 13)} ${drip(300, 470, 500, 10)}" fill="url(#${id}w)"/>
    </g>
    <ellipse cx="236" cy="168" rx="70" ry="38" fill="#fff" opacity=".18" filter="url(#${id}bl)" transform="rotate(-30 236 168)"/>
    <circle cx="300" cy="276" r="160" fill="none" stroke="#4a0812" stroke-width="7" opacity=".55" transform="translate(-3 -3)"/>
    <circle cx="300" cy="276" r="160" fill="none" stroke="#f08a95" stroke-width="5" opacity=".35" transform="translate(3 3)"/>
    <circle cx="300" cy="276" r="158" fill="url(#${id}in)"/>
    <circle cx="300" cy="276" r="108" fill="none" stroke="#5e0d18" stroke-width="1.5" stroke-dasharray="2 5" opacity=".7"/>
  </g>
  <g class="fd" style="--d:.7s">
    ${mono(-2, -2, "#f08a95", ".55")}
    ${mono(2.5, 2.5, "#3d0610", ".7")}
    ${mono(0, 0, "#a51f30", "1")}
  </g>
</svg>`;
  }

  window.MSLogos = [
    { id: "royal-crest", name: "Royal Crest", blurb: "A coat of arms split between Punjab phulkari and a Haryana wheat sheaf, crowned with a kalash, crossed by a badminton racket and a paintbrush.", svg: royalCrest },
    { id: "one-line", name: "One Line", blurb: "A single unbroken stroke writes M, loops into a heart, flows into S and ends at the Space Needle.", svg: oneLine },
    { id: "mandala", name: "Marigold Mandala", blurb: "A rangoli of marigolds and petals around M \u2665 S, with the initials again in Devanagari.", svg: mandala },
    { id: "travel-patch", name: "Travel Patch", blurb: "An embroidered retro patch: Rainier at sunset, the Needle, pines and a bicycle. Seattle to Haryana.", svg: travelPatch },
    { id: "pixel", name: "Pixel Pair", blurb: "A 32\u00d732 cartridge-style monogram with a heart, a controller and a shuttlecock. Player two has joined.", svg: pixel },
    { id: "code", name: "Merge Commit", blurb: "Two branches, patiala and charkhi-dadri, merge into a heart on main. <M & S /> in monospace.", svg: code },
    { id: "botanical", name: "Botanical Wreath", blurb: "A watercolor wreath of peonies, marigolds and leaves around script initials. Made for print invitations.", svg: botanical },
    { id: "wax-seal", name: "Wax Seal", blurb: "A crimson wax seal pressed with M \u2665 S and a Roman-numeral ring, on gold silk ribbon tails.", svg: waxSeal }
  ];

  const css = `
  .msl{display:block;width:100%;height:auto}
  .msl-anim .a,.msl-anim .fd,.msl-anim .sp,.msl-anim .pxr,.msl-anim .drop{opacity:0;transform-box:fill-box;transform-origin:center;animation:mslPop .8s cubic-bezier(.2,1.3,.4,1) forwards;animation-delay:var(--d,0s)}
  .msl-anim .fd{animation-name:mslFade;animation-duration:1s;animation-timing-function:ease}
  .msl-anim .sp{transform-box:view-box;transform-origin:50% 50%;animation-name:mslSpin;animation-duration:1.4s;animation-timing-function:cubic-bezier(.2,.9,.3,1)}
  .msl-anim .pxr{animation-name:mslPx;animation-duration:.4s;animation-timing-function:steps(4)}
  .msl-anim .drop{animation-name:mslDrop;animation-duration:.9s}
  .msl-anim .dr{stroke-dasharray:1;stroke-dashoffset:1;animation:mslDraw var(--t,2s) ease-in-out forwards;animation-delay:var(--d,0s)}
  .msl-anim .beat{animation:mslPop .8s cubic-bezier(.2,1.3,.4,1) forwards var(--d),mslBeat 1.2s ease-in-out 2.4s 3}
  .msl-anim .blink{animation:mslBlink 1s steps(1) 2.6s 6}
  @keyframes mslPop{from{opacity:0;transform:scale(.55) translateY(12px)}to{opacity:1;transform:none}}
  @keyframes mslFade{from{opacity:0}to{opacity:1}}
  @keyframes mslSpin{from{opacity:0;transform:rotate(-70deg) scale(.6)}to{opacity:1;transform:none}}
  @keyframes mslPx{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
  @keyframes mslDrop{0%{opacity:0;transform:scale(1.35)}60%{opacity:1;transform:scale(.96)}100%{opacity:1;transform:none}}
  @keyframes mslDraw{to{stroke-dashoffset:0}}
  @keyframes mslBeat{0%,100%{transform:scale(1)}30%{transform:scale(1.12)}}
  @keyframes mslBlink{50%{opacity:0}}
  @media (prefers-reduced-motion:reduce){.msl-anim *{animation:none!important;opacity:1!important;stroke-dashoffset:0!important}}`;
  if (typeof document !== "undefined" && !document.getElementById("msl-style")) {
    const st = document.createElement("style");
    st.id = "msl-style";
    st.textContent = css;
    document.head.appendChild(st);
  }
})();
