/* Kesar Watercolor: the Blush Watercolor badge (round seal, ring text, soft
 * watercolour washes, marigold garland, couple on a motorbike) with the Blush
 * lettering (DM Serif Display italic, Tiro Devanagari italic for Hindi) in the
 * Kesar colours, the Kesar rough ink doodles with their handwritten callouts
 * (lib/logo-hindi.js), and photo-head bobble people on the bike (lib/heads.js).
 *
 * MSLogoKW({ variant: "en" | "hi" | "mEsH" | "sEmH", animate, labels })
 *   en   = M + S            hi   = mu + shru
 *   mEsH = M + shru         sEmH = mu + S
 * Mukul's letter is always saffron on the left, Shruti's maroon on the right.
 * labels (default true) shows the handwritten callouts.
 * Returns an SVG string (600 viewBox, unique ids per call). Needs lib/logo-hindi.js
 * and lib/heads.js. Positioned shapes sit in an inner <g transform>, so CSS
 * animation transforms on the outer group never override the SVG placement.
 */
(function () {
  "use strict";
  const H = window.MSLogoHindi;
  if (!H || !H.icons || !H.kesar) return;
  let uid = 0;

  const FONTS = "https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@1&family=Tiro+Devanagari+Hindi:ital@0;1&family=Caveat:wght@700&family=Cormorant+Garamond:wght@600&display=swap";
  const MU = "&#x92E;&#x941;";                   // mu
  const SHRU = "&#x936;&#x94D;&#x930;&#x941;";   // shru

  const K = H.kesar;
  const C = {
    m: K.m, s: K.s, cut: K.cut, bg: K.bg, bg2: K.bg2, maroon: "#7a1f2b", gold: K.dots,
    P: Object.assign({ bg: K.bg }, K.P)
  };

  const LAT = { size: 178, sk: 1.3, lat: 1, y: 316 };
  const DEV = { size: 158, sk: 1.5, y: 296 };
  const V = {
    en: {
      id: "kw-en", name: "Kesar Watercolor: M & S", aria: "M and S",
      blurb: "Our English initials in the Blush Watercolor DM Serif italic, with the Kesar doodles and callouts and the two of us on the bike.",
      m: Object.assign({ t: "M", x: 250 }, LAT), s: Object.assign({ t: "S", x: 378 }, LAT)
    },
    hi: {
      id: "kw-hi", name: "Kesar Watercolor: \u092E\u0941 & \u0936\u094D\u0930\u0941", aria: "Hindi initials mu and shru",
      blurb: "Our Hindi initials in Tiro Devanagari italic, woven together, with the Kesar doodles and callouts and the two of us on the bike.",
      m: Object.assign({ t: MU, x: 242 }, DEV), s: Object.assign({ t: SHRU, x: 350 }, DEV), weave: true
    },
    mEsH: {
      id: "kw-m-en-s-hi", name: "Kesar Watercolor: M + \u0936\u094D\u0930\u0941", aria: "M in English and shru in Hindi",
      blurb: "Mukul's M in DM Serif italic and Shruti's \u0936\u094D\u0930\u0941 in Tiro Devanagari italic, with the doodles, callouts and our photo-head bike ride.",
      m: Object.assign({ t: "M", x: 228 }, LAT), s: Object.assign({ t: SHRU, x: 352 }, DEV)
    },
    sEmH: {
      id: "kw-s-en-m-hi", name: "Kesar Watercolor: \u092E\u0941 + S", aria: "mu in Hindi and S in English",
      blurb: "Mukul's \u092E\u0941 in Tiro Devanagari italic and Shruti's S in DM Serif italic, with the doodles, callouts and our photo-head bike ride.",
      m: Object.assign({ t: MU, x: 246 }, Object.assign({}, DEV, { size: 160, y: 292 })), s: Object.assign({ t: "S", x: 368 }, LAT)
    }
  };

  function garland(x1, y1, x2, y2, sag, n) {
    const cols = ["#e0701a", "#f39c1f", "#c9952b", "#e0701a", "#f39c1f", "#9e2235"];
    let out = "";
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + Math.sin(Math.PI * t) * sag;
      out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.4" fill="${cols[i % cols.length]}" stroke="#4a1a20" stroke-width=".8"/>`;
      if (i % 3 === 1) out += `<path d="M${x.toFixed(1)} ${(y + 6).toFixed(1)} q-3.5 8 0 13 q3.5 -5 0 -13z" fill="#6f8f4a" stroke="#4a1a20" stroke-width=".7"/><circle cx="${x.toFixed(1)}" cy="${(y + 21).toFixed(1)}" r="3.8" fill="#9e2235" stroke="#4a1a20" stroke-width=".7"/>`;
    }
    return out;
  }

  // The two of us on a motorbike: cartoon bodies, real photo heads (lib/heads.js).
  function bike() {
    const k = { ink: "#4a1a20", shirt: "#2f6db5", shirtD: "#234f87", kurta: "#c2354f", kurtaD: "#8e1f35", dup: "#f39c1f", tank: "#9e2235", pants: "#3a3340", skin: "#e8b48f" };
    const HD = window.MSHeads || {};
    const hd = (who, cx, bottom, w, nod) => {
      const h = HD[who] && HD[who].sm;
      if (!h) return "";
      const ht = w * h.h / h.w;
      return `<g class="kw-nod" style="--n:${nod}s"><image href="${h.uri}" x="${(cx - w / 2).toFixed(1)}" y="${(bottom - ht).toFixed(1)}" width="${w}" height="${ht.toFixed(1)}"/></g>`;
    };
    // torso with rounded shoulders; it is drawn after the head and hides its flat bottom edge
    const tor = (cx, col, dark, w) => `<path d="M${cx - w} -18 C${cx - w - 2} -34 ${cx - 14} -44 ${cx} -44 C${cx + 14} -44 ${cx + w + 2} -34 ${cx + w} -18Z" fill="${col}" stroke="${k.ink}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M${cx - 8} -43.5 L${cx} -33 L${cx + 8} -43.5" fill="${k.skin}" stroke="#fff6e8" stroke-width="2.4" stroke-linejoin="round"/>`;
    const wheel = `<circle r="14" fill="none" stroke="${k.ink}" stroke-width="4"/><g class="kw-spin"><path d="M0 -12 V12 M-12 0 H12 M-8.5 -8.5 L8.5 8.5 M8.5 -8.5 L-8.5 8.5" stroke="${k.ink}" stroke-width="1.2"/></g><circle r="3.5" fill="${k.ink}"/>`;
    return `
      <path d="M-16 -2 Q-12 -20 6 -20" fill="none" stroke="${k.tank}" stroke-width="4" stroke-linecap="round"/>
      <path d="M0 0 L30 -8" stroke="${k.ink}" stroke-width="4" stroke-linecap="round"/>
      <path d="M4 -6 L34 -4" stroke="#9aa3b2" stroke-width="4" stroke-linecap="round"/>
      <rect x="26" y="-18" width="22" height="14" rx="3" fill="#6a4a40"/>
      <path d="M30 -8 L50 -10 L64 -30" fill="none" stroke="${k.ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M64 -32 L74 0" stroke="#9aa3b2" stroke-width="4" stroke-linecap="round"/>
      <g>${wheel}</g><g transform="translate(74 0)">${wheel}</g>
      <g class="kw-dup"><path d="M4 -40 C-8 -54 -20 -40 -34 -54 C-40 -42 -36 -28 -22 -26 C-14 -24 -4 -30 6 -32Z" fill="${k.dup}" stroke="${k.ink}" stroke-width="1"/></g>
      <path d="M8 -19 L26 -13 L26 -1" fill="none" stroke="${k.kurtaD}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M26 -1 h9" stroke="${k.ink}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M-14 -20 Q10 -12 34 -20 L34 -16 L-12 -15Z" fill="${k.ink}"/>
      ${hd("shruti", 8, -35, 54, 0.35)}
      ${tor(8, k.kurta, k.kurtaD, 21)}
      <path d="M36 -22 Q46 -34 62 -28 L60 -17 L36 -17Z" fill="${k.tank}"/>
      <path d="M46 -19 L62 -13 L58 -1" fill="none" stroke="${k.pants}" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M58 -1 h10" stroke="${k.ink}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M62 -32 L76 -34" stroke="${k.ink}" stroke-width="3.5" stroke-linecap="round"/>
      ${hd("mukul", 52, -35, 54, 0)}
      ${tor(52, k.shirt, k.shirtD, 21)}
      <path d="M22 -36 Q36 -28 46 -26" fill="none" stroke="${k.kurta}" stroke-width="7" stroke-linecap="round"/>
      <circle cx="46" cy="-26" r="3.2" fill="${k.skin}" stroke="${k.ink}" stroke-width=".8"/>
      <path d="M62 -36 L72 -32" fill="none" stroke="${k.shirt}" stroke-width="7" stroke-linecap="round"/>
      <circle cx="75" cy="-33" r="3.6" fill="${k.skin}" stroke="${k.ink}" stroke-width=".8"/>
      <circle cx="68" cy="-22" r="4" fill="#ffd166"/>`;
  }

  // Handwritten callouts: [lines, x, y, anchor, arrow path, delay]
  const LABELS = [
    [["where we met:", "Hyderabad"], 100, 205, "start", "M110 190 C126 185 142 181 160 177", 0],
    [["home now:", "Seattle"], 504, 205, "end", "M490 190 C474 186 454 182 434 178", .12],
    [["her paintbrush"], 56, 268, "start", "M96 275 C98 282 100 286 103 289", .24],
    [["his controller"], 546, 268, "end", "M508 275 C507 282 505 286 503 289", .36],
    [["weekend rides"], 56, 340, "start", "M92 347 C90 352 92 356 96 360", .48],
    [["badminton dates"], 546, 338, "end", "M512 345 C514 350 513 354 511 358", .6],
    [["our Sunday pizza"], 70, 404, "start", "M104 411 C102 417 104 421 108 425", .72],
    [["two engineers"], 524, 414, "end", "M502 421 C500 427 496 431 492 434", .84],
    [["burger >", "everything"], 452, 436, "end", "M457 444 C463 452 457 460 441 463", .96],
    [["Hyd bike days"], 122, 462, "start", "M208 457 C214 458 218 458 222 459", .2]
  ];

  function build(v, opts) {
    opts = opts || {};
    const id = "kw" + (++uid);
    const A = !!opts.animate;
    const showLabels = opts.labels !== false;
    const P = C.P;
    const M = v.m, S = v.s;

    // ---- letters (Blush font: DM Serif Display italic / Tiro Devanagari italic)
    const ff = (L) => L.lat ? "'DM Serif Display', serif" : "'Tiro Devanagari Hindi', serif";
    const lt = (cls, L, fill, extra) => `<text class="${cls}" x="${L.x}" y="${L.y}" text-anchor="middle" font-family="${ff(L)}" font-style="italic" font-weight="400" font-size="${L.size}" fill="${fill}" stroke-linejoin="round" ${extra || ""}>${L.t}</text>`;
    const gm = `url(#${id}gm)`, gs = `url(#${id}gs)`;
    const cutOf = (cls, L, fill) => lt("kw-cut " + cls, L, fill, `stroke="${C.cut}" stroke-width="${9 + L.sk}" paint-order="stroke"`);
    const inkOf = (cls, L, g, fill) => lt("kw-lt " + cls, L, fill, `stroke="url(#${id}${g})" stroke-width="${L.sk}"`);
    let weaveClip = "", weave = "";
    if (v.weave) {
      weaveClip = `<clipPath id="${id}wv"><rect x="${M.x + 20}" y="${M.y - M.size * .75}" width="${S.x - M.x}" height="${M.size * .3}"/></clipPath>`;
      weave = `<g class="kw-m kw-weave" clip-path="url(#${id}wv)">${cutOf("", M, gm)}${inkOf("", M, "gm", gm)}</g>`;
    }
    const letters = `<g class="kw-letters">
      <g class="kw-m">${inkOf("", M, "gm", gm)}</g>
      <g class="kw-s">${cutOf("", S, gs)}${inkOf("", S, "gs", gs)}</g>
      ${weave}</g>`;

    // ---- icons (Kesar doodles, rough ink filter)
    const PLACE = [
      ["charminar", 186, 172, -2, .46, 0],
      ["needle", 414, 172, 3, .46, .12],
      ["paint", 98, 306, -14, .5, .24],
      ["controller", 500, 304, 14, .46, .36],
      ["bicycle", 100, 378, 0, .46, .48],
      ["racket", 508, 382, 24, .4, .6],
      ["pizza", 112, 438, -18, .46, .72],
      ["laptop", 488, 448, -8, .36, .84],
      ["burger", 420, 468, 8, .42, .96]
    ];
    const icons = PLACE.map(([k, x, y, r, s, d]) =>
      `<g class="kw-ic" style="--d:${d}s"><g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><g class="kw-bob" style="--b:${((d * 1.7) % 1.4).toFixed(2)}s"><g filter="url(#${id}rough)">${H.icons[k](P, id)}</g></g></g></g>`).join("");

    const labels = showLabels ? `<g class="kw-labels" font-family="'Caveat', cursive" font-weight="700" font-size="15.5" fill="${C.maroon}">${LABELS.map(([ls, x, y, a, d, dl]) =>
      `<g class="kw-lab" style="--d:${dl}s"><text x="${x}" y="${y}" text-anchor="${a}">${ls.map((t, i) => `<tspan x="${x}" dy="${i ? 15 : 0}">${t.replace(/>/g, "&gt;")}</tspan>`).join("")}</text>
        <path d="${d}" fill="none" stroke="#9e2235" stroke-width="1.5" stroke-linecap="round" marker-end="url(#${id}ah)"/></g>`).join("")}</g>` : "";

    // ---- washes, rings, text
    const washes = `<g filter="url(#${id}soft)" clip-path="url(#${id}cc)">
      <circle class="kw-wash" cx="186" cy="300" r="150" fill="#f4b9a0" opacity=".62"/>
      <circle class="kw-wash" cx="414" cy="330" r="150" fill="#f3d9a4" opacity=".7" style="--d:.2s"/>
      <circle class="kw-wash" cx="300" cy="170" r="112" fill="#f7d27a" opacity=".6" style="--d:.4s"/>
      <circle class="kw-wash" cx="300" cy="420" r="96" fill="#f6c9cf" opacity=".55" style="--d:.6s"/></g>`;
    const ring = `<g class="kw-ring" font-family="'Cormorant Garamond', Georgia, serif" font-weight="600" font-size="23" letter-spacing="7.2">
      <text fill="${C.maroon}"><textPath href="#${id}top" startOffset="50%" text-anchor="middle">MUKUL &#9829; SHRUTI</textPath></text>
      <text fill="#a8561a" font-size="20" letter-spacing="5"><textPath href="#${id}bot" startOffset="50%" text-anchor="middle">11 &#183; 12 FEB 2027</textPath></text></g>`;
    const sig = `<text class="kw-sig" x="300" y="500" text-anchor="middle" font-family="'Caveat', cursive" font-weight="700" font-size="19" fill="${C.maroon}">Hyderabad &#183; Seattle &#183; Forever</text>`;
    const border = `<circle cx="300" cy="300" r="286" fill="none" stroke="${C.maroon}" stroke-width="3.2"/>
      <circle cx="300" cy="300" r="279" fill="none" stroke="${C.gold}" stroke-width="1.3"/>
      <circle cx="300" cy="300" r="266" fill="none" stroke="${C.gold}" stroke-width="1.6" stroke-dasharray="1.5 6" stroke-linecap="round"/>`;
    const plane = "";

    const cls = ["kw", A ? "kwa" : ""].join(" ").trim();
    return `<svg class="${cls}" viewBox="0 0 600 600" width="600" height="600" role="img" aria-label="Mukul and Shruti wedding monogram, ${v.aria}, Kesar Watercolor style" xmlns="http://www.w3.org/2000/svg">
  <title>Mukul &amp; Shruti &#183; ${v.name}</title>
  <defs>
    <linearGradient id="${id}gm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.m[0]}"/><stop offset="1" stop-color="${C.m[1]}"/></linearGradient>
    <linearGradient id="${id}gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.s[0]}"/><stop offset="1" stop-color="${C.s[1]}"/></linearGradient>
    <radialGradient id="${id}bg" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="${C.bg}"/><stop offset="1" stop-color="${C.bg2}"/></radialGradient>
    <clipPath id="${id}cc"><circle cx="300" cy="300" r="282"/></clipPath>
    ${weaveClip}
    <filter id="${id}soft"><feGaussianBlur stdDeviation="10"/></filter>
    <filter id="${id}rough" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="2.6"/></filter>
    <marker id="${id}ah" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1 L7 5 L1 9" fill="none" stroke="#9e2235" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></marker>
    <path id="${id}top" d="M72 300 A228 228 0 0 1 528 300"/>
    <path id="${id}bot" d="M46 300 A254 254 0 0 0 554 300"/>
  </defs>
  <g class="kw-all">
  <circle cx="300" cy="300" r="288" fill="url(#${id}bg)"/>
  ${washes}
  ${border}
  <path class="kw-gnd" d="M212 478 H396" stroke="#4a1a20" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>
  ${plane}
  ${letters}
  ${icons}
  <g class="kw-toran" style="--d:0s"><g filter="url(#${id}rough)">${garland(214, 150, 386, 150, 12, 11)}</g></g>
  <g clip-path="url(#${id}cc)"><g class="kw-bike"><g transform="translate(245 454) scale(1.5)">${bike()}</g></g></g>
  ${labels}
  ${ring}${sig}
  </g>
</svg>`;
  }

  /* ---------- animation styles (inserted once) ---------- */
  const css = `
  .kw{display:block;width:100%;height:auto}
  .kwa .kw-ic,.kwa .kw-toran,.kwa .kw-wash,.kwa .kw-bob,.kwa .kw-fly,.kwa .kw-nod{transform-box:fill-box;transform-origin:center}
  .kwa .kw-nod{transform-origin:50% 100%;animation:kwNod 1.1s ease-in-out infinite alternate;animation-delay:calc(6s + var(--n))}
  .kwa .kw-spin{transform-box:fill-box;transform-origin:center;animation:kwRot .5s linear 12}
  .kwa .kw-dup{transform-box:fill-box;transform-origin:100% 50%;animation:kwFlap .45s ease-in-out 14 alternate}
  @keyframes kwNod{from{transform:rotate(-5deg) scale(1.02,.98)}to{transform:rotate(5deg) scale(.98,1.02)}}
  @keyframes kwRot{to{transform:rotate(360deg)}}
  @keyframes kwFlap{from{transform:skewY(-7deg) scaleX(.9)}to{transform:skewY(6deg) scaleX(1.06)}}
  @keyframes kwFade{from{opacity:0}to{opacity:1}}
  @keyframes kwPop{0%{opacity:0;transform:scale(.2) rotate(-12deg)}60%{opacity:1;transform:scale(1.15) rotate(3deg)}to{opacity:1;transform:none}}
  @keyframes kwBob{from{transform:none}to{transform:translateY(-3px) rotate(2deg)}}
  @keyframes kwBloom{from{opacity:0;transform:scale(.25)}to{opacity:1;transform:none}}
  @keyframes kwInk{from{stroke-dasharray:1400;stroke-dashoffset:1400;fill-opacity:0}65%{stroke-dasharray:1400;stroke-dashoffset:0;fill-opacity:0}to{stroke-dasharray:1400;stroke-dashoffset:0;fill-opacity:1}}
  @keyframes kwLate{0%,65%{opacity:0}to{opacity:1}}
  @keyframes kwDrop{from{opacity:0;transform:translateY(-70px)}60%{opacity:1;transform:translateY(6px)}to{opacity:1;transform:none}}
  @keyframes kwRide{from{opacity:0;transform:translateX(-340px)}20%{opacity:1}75%{transform:translateX(10px)}to{opacity:1;transform:none}}
  .kwa .kw-wash{animation:kwBloom 1.8s ease-out both;animation-delay:var(--d,0s)}
  .kwa .kw-gnd{animation:kwFade 1s ease .5s both}
  .kwa .kw-lt{animation:kwInk 2.4s ease .5s both}
  .kwa .kw-s .kw-lt{animation-delay:.9s}
  .kwa .kw-weave .kw-lt{animation-delay:.5s}
  .kwa .kw-cut{animation:kwLate 2.4s ease .5s both}
  .kwa .kw-s .kw-cut{animation-delay:.9s}
  .kwa .kw-weave .kw-cut{animation-delay:.5s}
  .kwa .kw-toran{animation:kwDrop 1s cubic-bezier(.3,1.2,.4,1) 2.8s both}
  .kwa .kw-ic{animation:kwPop .6s cubic-bezier(.2,1.4,.4,1) both;animation-delay:calc(3.2s + var(--d))}
  .kwa .kw-lab{animation:kwFade .6s ease both;animation-delay:calc(3.6s + var(--d))}
  .kwa .kw-bike{animation:kwRide 1.6s cubic-bezier(.2,.8,.3,1) 4.3s both}
  .kwa .kw-ring,.kwa .kw-sig{animation:kwFade 1.2s ease 5.2s both}
  .kwa .kw-bob{animation:kwBob 2.4s ease-in-out infinite alternate;animation-delay:calc(6s + var(--b))}
  @media (prefers-reduced-motion:reduce){.kwa,.kwa *{animation:none!important}}`;
  if (!document.getElementById("kw-css")) {
    const st = document.createElement("style");
    st.id = "kw-css";
    st.textContent = css;
    document.head.appendChild(st);
  }

  const ORDER = ["en", "hi", "mEsH", "sEmH"];
  window.MSLogoKW = (o) => build(V[(o && o.variant) || "en"] || V.en, o);
  window.MSLogoKW.variants = ORDER.slice();
  window.MSLogoKW.fonts = FONTS;
  window.MSLogoKW.entries = ORDER.map((k) => ({ id: V[k].id, name: V[k].name, blurb: V[k].blurb, isNew: true, svg: (o) => build(V[k], o) }));
})();
