/* "Bobbleheads on the bike": bobblehead-style riders with real photo heads of Mukul and Shruti
 * sitting on a classic Indian cruiser motorbike. Our own photo heads (MSHeads) on little cartoon bodies, Mukul in front on the handlebar, Shruti behind
 * with an arm around him and her dupatta flying.
 *
 * MSBobble({ animate, theme }) returns an SVG string (600 viewBox, unique ids).
 * theme: "day" (Hyderabad sunset, Charminar) or "night" (Seattle night, Space
 * Needle and Mt Rainier). Animation: the heads nod on their springs with a
 * springy overshoot, the bike bobs, wheels spin, road dashes scroll, the
 * dupatta flutters and hearts puff from the exhaust. Entry: the bike rides in
 * from the left with a bounce. Reduced motion shows the still frame.
 * Positioned shapes sit inside inner <g transform>, so CSS animation
 * transforms on outer groups never override the SVG placement.
 */
(function () {
  "use strict";
  let uid = 0;

  const T = {
    day: {
      name: "Hyderabad sunset", sky: ["#ffe6c2", "#ffc79a", "#f59a86"], sun: "#fff3d6", far: "#f2b49a", mid: "#e4917f", near: "#c9706b",
      road: "#5d4a5c", kerb: "#b8807a", dash: "#f7e3c6", ribbon: "#7d2238", ribbonD: "#5a1627", cap: "#fff3dc", bird: "#9c5a5a", stars: false,
      caption: "Hyderabad days", label: "Hyderabad", place: "Charminar in Hyderabad"
    },
    night: {
      name: "Seattle night", sky: ["#232a63", "#3a2f6e", "#6b3a72"], sun: "#fbefc8", far: "#4a3f7a", mid: "#3a3266", near: "#2b2650",
      road: "#231d33", kerb: "#5a4f7a", dash: "#e9dcff", ribbon: "#c9952b", ribbonD: "#8a6418", cap: "#1d1838", bird: "#c8bff0", stars: true,
      caption: "Seattle nights", label: "Seattle", place: "the Space Needle and Mt Rainier in Seattle"
    }
  };

  const C = {
    skinM: "#c98a62", skinMD: "#b0734e", skinS: "#e9b793", skinSD: "#d49a74", hair: "#241816", hairS: "#1d1414", beard: "#34221c",
    ink: "#2b2230", tyre: "#2b2230", rim: "#e9e4dc", chrome: "#c9ced6", chromeD: "#8c93a0",
    mar: "#8e1f35", marD: "#5e1224", marL: "#c4425b", gold: "#f2c14e",
    shirt: "#3f6fb0", shirtD: "#2c5088", tee: "#1d1d22", pant: "#2d3350", shoe: "#3a2a24",
    kurta: "#d6336c", kurtaD: "#a8234f", salwar: "#f6e2b3", dup: "#f59f1b", dupD: "#d9800c", seat: "#6b3d2e", engine: "#6c7380", engineD: "#4b5160"
  };

  /* ---------- backdrops ---------- */
  function charminar(fill, cut) {
    return `<g fill="${fill}">
      <rect x="-40" y="-88" width="80" height="88"/><rect x="-46" y="-104" width="92" height="16"/><path d="M-18 -104 Q0 -128 18 -104Z"/>
      <rect x="-56" y="-176" width="14" height="176"/><rect x="42" y="-176" width="14" height="176"/>
      <rect x="-60" y="-128" width="22" height="6"/><rect x="38" y="-128" width="22" height="6"/><rect x="-60" y="-156" width="22" height="6"/><rect x="38" y="-156" width="22" height="6"/>
      <path d="M-58 -176 Q-49 -198 -40 -176Z M40 -176 Q49 -198 58 -176Z"/><path d="M-49 -196 v-12 M49 -196 v-12" stroke="${fill}" stroke-width="2.4"/></g>
      <path d="M-24 0 V-46 Q0 -82 24 -46 V0Z" fill="${cut}"/>
      <path d="M-36 -110 v-7 q4 -6 8 0 v7Z M-6 -110 v-7 q6 -7 12 0 v7Z M28 -110 v-7 q4 -6 8 0 v7Z" fill="${cut}"/>
      <circle cy="-92" r="5" fill="${cut}"/>`;
  }

  function needle(fill, cut) {
    return `<g fill="${fill}">
      <path d="M-26 0 Q-10 -60 -5 -128 L5 -128 Q10 -60 26 0 L16 0 Q4 -50 0 -100 Q-4 -50 -16 0Z"/>
      <rect x="-3" y="-176" width="6" height="52"/><path d="M0 -214 L2 -176 L-2 -176Z"/>
      <path d="M-34 -138 Q0 -120 34 -138 L30 -146 L-30 -146Z"/>
      <ellipse cy="-150" rx="40" ry="8"/><path d="M-30 -152 Q0 -176 30 -152Z"/>
      <rect x="-22" y="-84" width="44" height="6"/></g>
      <ellipse cy="-150" rx="40" ry="8" fill="none" stroke="${cut}" stroke-width="1.5" opacity=".5"/>
      <g fill="${cut}" opacity=".9"><rect x="-24" y="-152" width="6" height="4"/><rect x="-12" y="-152" width="6" height="4"/><rect x="0" y="-152" width="6" height="4"/><rect x="12" y="-152" width="6" height="4"/></g>`;
  }

  /* ---------- the bike ---------- */
  function wheel(cx, cy) {
    let sp = "";
    for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8; sp += `<line x1="0" y1="0" x2="${(35 * Math.cos(a)).toFixed(1)}" y2="${(35 * Math.sin(a)).toFixed(1)}"/>`; }
    return `<g transform="translate(${cx} ${cy})"><circle r="47" fill="${C.tyre}"/><circle r="38" fill="#3a3040"/><circle r="36" fill="none" stroke="${C.chrome}" stroke-width="4"/>
      <g class="bb-spin"><g stroke="${C.chrome}" stroke-width="1.6" stroke-linecap="round">${sp}</g><circle r="30" fill="none" stroke="#6d6577" stroke-width="1.5" stroke-dasharray="3 6"/><circle r="10" fill="none" stroke="${C.gold}" stroke-width="2" stroke-dasharray="4 5"/></g>
      <circle r="8" fill="${C.chrome}" stroke="${C.ink}" stroke-width="2"/></g>`;
  }

  function garland() {
    let s = "";
    const P0 = [434, 308], P1 = [478, 376], P2 = [496, 334];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8, u = 1 - t;
      const x = u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0];
      const y = u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1];
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="${i % 2 ? "#ffb21e" : "#ff8a1f"}" stroke="#d96a0b" stroke-width="1.4"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#ffd36b"/>`;
    }
    return `<path d="M${P0[0]} ${P0[1]} Q${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]}" fill="none" stroke="#3f7a3a" stroke-width="2"/>${s}`;
  }

  function bikeBack(th, id) {
    return `
      <path d="M92 470 L330 456 L330 470 L92 476Z" fill="none"/>
      <path d="M326 452 L96 462 Q88 464 88 470 Q88 477 96 477 L326 468Z" fill="${C.chrome}"/>
      <path d="M326 452 L96 462" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
      <path d="M88 470 q-8 0 -8 0" stroke="${C.chromeD}" stroke-width="3"/>
      <path d="M140 440 L236 372" stroke="${C.engineD}" stroke-width="8" stroke-linecap="round"/>
      <path d="M140 440 L300 452" stroke="${C.engineD}" stroke-width="8" stroke-linecap="round"/>`;
  }

  function bike(th, id) {
    return `
      ${wheel(140, 440)}${wheel(450, 440)}
      <path d="M255 410 Q255 402 263 402 H338 Q346 402 346 410 V452 Q346 462 336 462 H266 Q255 462 255 452Z" fill="${C.engine}"/>
      <path d="M262 414 H340 M262 424 H340 M262 434 H340" stroke="${C.engineD}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="300" cy="446" r="12" fill="${C.chrome}" stroke="${C.engineD}" stroke-width="3"/><circle cx="300" cy="446" r="4" fill="${C.engineD}"/>
      <path d="M438 322 L452 440" stroke="${C.chrome}" stroke-width="9" stroke-linecap="round"/>
      <path d="M441 330 L452 436" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>
      <path d="M90 422 A53 53 0 0 1 190 422" fill="none" stroke="${C.mar}" stroke-width="8" stroke-linecap="round"/>
      <path d="M400 422 A53 53 0 0 1 500 422" fill="none" stroke="${C.mar}" stroke-width="8" stroke-linecap="round"/>
      <path d="M404 420 A50 50 0 0 1 452 390" fill="none" stroke="${C.marL}" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>
      <circle cx="99" cy="410" r="6" fill="#e2445c" stroke="${C.marD}" stroke-width="2"/>
      <rect x="62" y="414" width="44" height="22" rx="4" fill="#fff4dc" stroke="${C.ink}" stroke-width="2"/>
      <text x="66" y="431" font-family="'Caveat', cursive" font-weight="700" font-size="17" fill="${C.ink}">M</text>
      <path d="M86 433 c-7 -4 -10 -9 -6.5 -12 c2.4 -2 5 -1 6.5 1.2 c1.5 -2.2 4.1 -3.2 6.5 -1.2 c3.5 3 .5 8 -6.5 12z" fill="#e2445c"/>
      <text x="96" y="431" font-family="'Caveat', cursive" font-weight="700" font-size="17" fill="${C.ink}">S</text>
      <path d="M240 372 C240 364 330 360 410 308 C430 304 440 312 446 320" fill="none" stroke="${C.engineD}" stroke-width="7" stroke-linecap="round"/>
      <path d="M250 338 C256 298 330 284 392 302 C414 310 424 322 420 336 C384 348 304 354 250 338Z" fill="${C.mar}"/>
      <path d="M268 322 C300 304 350 302 390 314" fill="none" stroke="${C.marL}" stroke-width="5" stroke-linecap="round" opacity=".85"/>
      <path d="M262 340 C310 348 380 346 418 336" fill="none" stroke="${C.marD}" stroke-width="4" stroke-linecap="round"/>
      <path d="M290 326 C320 320 360 322 388 330" fill="none" stroke="${C.gold}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="372" cy="324" r="6" fill="${C.gold}" stroke="${C.marD}" stroke-width="1.6"/>
      <path d="M176 352 C176 342 186 340 196 340 L296 338 C304 338 304 354 296 358 L186 362 C178 362 176 358 176 352Z" fill="${C.seat}"/>
      <path d="M190 346 C220 342 260 342 290 344" fill="none" stroke="#8a5340" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M326 458 H356" stroke="${C.chrome}" stroke-width="7" stroke-linecap="round"/>
      <path d="M385 300 Q405 294 430 300 L444 316" fill="none" stroke="${C.ink}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M408 296 L414 270" stroke="${C.chrome}" stroke-width="3" stroke-linecap="round"/><ellipse cx="416" cy="262" rx="11" ry="8" fill="${C.chrome}" stroke="${C.chromeD}" stroke-width="2"/><ellipse cx="416" cy="262" rx="7" ry="5" fill="#cfe9ff"/>
      <path d="M452 322 L460 332" stroke="${C.chromeD}" stroke-width="7" stroke-linecap="round"/>
      <circle cx="476" cy="332" r="22" fill="${C.chrome}" stroke="${C.chromeD}" stroke-width="3"/><circle cx="478" cy="332" r="15" fill="#fff4c4"/><circle cx="480" cy="332" r="8" fill="#ffd75e"/>
      <path d="M452 322 Q476 306 500 322" fill="none" stroke="${C.mar}" stroke-width="6" stroke-linecap="round" opacity="0"/>
      ${garland()}`;
  }

  /* ---------- people ---------- */
  // Real photo heads (MSHeads, cut from our own photos) on cartoon bodies. The photo's flat bottom edge and
  // wide shoulders are trimmed by a clip path that tapers to the neck, and the body is drawn AFTER the head
  // so the collar hides the cut.
  const HEAD = {
    mukul: { k: 0.42, clip: "M0 0 H430 V262 Q420 322 296 338 L272 374 H152 L120 338 Q10 322 0 262Z" },
    shruti: { k: 0.42, clip: "M0 0 H430 V236 Q426 312 320 340 L290 356 H140 L110 340 Q4 312 0 236Z" }
  };
  function headG(who, cx, bottom, cls, id) {
    const h = (window.MSHeads || {})[who], H = HEAD[who];
    if (!h) return "";
    const im = h.lg, k = H.k;
    return `<g class="bb-nod ${cls}"><g transform="translate(${cx} ${bottom}) scale(${k}) translate(${-im.w / 2} ${-im.h})">
      <clipPath id="${id}h${who}"><path d="${H.clip}"/></clipPath>
      <image href="${im.uri}" width="${im.w}" height="${im.h}" clip-path="url(#${id}h${who})"/></g></g>`;
  }

  function people(th, id) {
    // behind Shruti: dupatta flowing back from her shoulders (no loose hair piece; her hair is in the photo)
    const back = `
      <g class="bb-dup"><path d="M196 304 C170 292 140 312 100 292 C74 280 50 288 24 270 C36 312 90 318 130 316 C170 314 196 326 214 330Z" fill="${C.dup}"/>
        <path d="M24 270 C36 312 90 318 130 316 C170 314 196 326 214 330" fill="none" stroke="${C.gold}" stroke-width="3" stroke-dasharray="2 5" stroke-linecap="round"/>
        <path d="M30 274 l-9 6 M38 286 l-9 7 M50 298 l-8 8 M64 306 l-7 8" stroke="${C.dupD}" stroke-width="2.4" stroke-linecap="round"/></g>`;

    const legS = `
      <path d="M212 352 L262 372 L272 436" fill="none" stroke="${C.salwar}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M264 436 h26 q9 0 9 9 h-38Z" fill="${C.gold}" stroke="#c99a2e" stroke-width="1.5"/>`;
    // upright small torso, top edge sits above the photo's flat cut so the collar hides it
    const bodyS = `
      <path d="M168 360 C162 334 170 312 186 305 Q202 299 218 305 C234 312 242 334 236 360Z" fill="${C.kurta}"/>
      <path d="M188 306 Q202 326 216 306" fill="none" stroke="${C.kurtaD}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M170 352 H236" stroke="${C.gold}" stroke-width="4"/>
      <path d="M202 326 v26" stroke="${C.kurtaD}" stroke-width="2" opacity=".5"/>
      <path d="M178 308 Q202 328 228 308 L234 320 Q202 342 172 320Z" fill="${C.dup}"/>
      <path d="M180 312 Q202 331 230 312" fill="none" stroke="${C.gold}" stroke-width="2" stroke-dasharray="2 4"/>`;

    const legM = `
      <path d="M312 354 L350 372 L358 436" fill="none" stroke="${C.pant}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M350 436 h26 q9 0 9 9 h-38Z" fill="${C.shoe}"/>`;
    const tor = "M288 362 C282 336 290 316 306 311 Q324 305 342 311 C358 316 364 338 358 362Z";
    const bodyM = `
      <path d="${tor}" fill="url(#${id}chk)"/>
      <path d="M312 309 L324 334 L336 309Z" fill="${C.tee}"/>
      <path d="M324 334 V360" stroke="${C.shirtD}" stroke-width="2"/>
      <path d="${tor}" fill="none" stroke="${C.shirtD}" stroke-width="2"/>`;
    const armM = `
      <path d="M352 324 C370 348 390 334 398 300" fill="none" stroke="${C.shirt}" stroke-width="12" stroke-linecap="round"/>
      <circle cx="399" cy="294" r="8" fill="${C.skinM}"/><path d="M395 289 q4 -3 8 0" stroke="${C.skinMD}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    const armS = `
      <path d="M228 326 C244 354 296 356 336 344" fill="none" stroke="${C.kurta}" stroke-width="11" stroke-linecap="round"/>
      <path d="M262 349 q8 2 16 0" stroke="${C.gold}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="340" cy="344" r="7.5" fill="${C.skinS}"/>`;

    const hS = headG("shruti", 202, 328, "bb-n1", id);
    const hM = headG("mukul", 326, 336, "bb-n0", id);
    return { back, shrutiLeg: legS, shrutiBody: hS + bodyS, mukulBody: legM + hM + bodyM, arms: armM + armS };
  }

  function build(th, opts) {
    opts = opts || {};
    const id = "bb" + (++uid);
    const A = !!opts.animate;

    let stars = "";
    if (th.stars) {
      let s = 17;
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 46; i++) stars += `<circle cx="${(40 + r() * 520).toFixed(1)}" cy="${(40 + r() * 270).toFixed(1)}" r="${(0.7 + r() * 1.4).toFixed(2)}" fill="#fff" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`;
    }
    const birds = th.stars ? "" : [[150, 120, 1], [178, 108, .8], [420, 96, .9]].map(([x, y, k]) =>
      `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-9 0 q4.5 -6 9 0 q4.5 -6 9 0" fill="none" stroke="${th.bird}" stroke-width="2" stroke-linecap="round"/></g>`).join("");

    let scenery;
    if (!th.stars) {
      scenery = `<g fill="${th.far}">
        <rect x="40" y="300" width="34" height="168"/><rect x="80" y="270" width="26" height="198"/><rect x="112" y="320" width="40" height="148"/>
        <path d="M86 270 l7 -16 l7 16z"/><rect x="520" y="290" width="40" height="178"/><rect x="496" y="330" width="22" height="138"/>
        <path d="M160 468 V380 a44 44 0 0 1 88 0 V468Z"/><path d="M204 336 v-14" stroke="${th.far}" stroke-width="3"/></g>
        <g fill="${th.mid}"><path d="M20 468 V404 a30 30 0 0 1 60 0 V468Z"/><rect x="30" y="398" width="40" height="8"/>
        <rect x="250" y="388" width="70" height="80"/><path d="M250 388 l35 -26 l35 26z"/><rect x="560" y="378" width="30" height="90"/></g>
        <g transform="translate(490 468) scale(.96)">${charminar(th.near, th.sky[1])}</g>`;
    } else {
      scenery = `<g fill="${th.far}"><path d="M-10 468 L150 300 L176 318 L206 290 L230 312 L250 296 L420 468Z"/></g>
        <path d="M150 300 L176 318 L206 290 L230 312 L250 296 L238 322 L216 312 L200 330 L176 328 L160 322Z" fill="#efeaff" opacity=".9"/>
        <g fill="${th.mid}"><rect x="20" y="410" width="44" height="58"/><rect x="70" y="384" width="30" height="84"/><rect x="104" y="420" width="36" height="48"/>
        <rect x="548" y="388" width="34" height="80"/><rect x="258" y="420" width="60" height="48"/><rect x="326" y="404" width="26" height="64"/></g>
        <g fill="#ffd97a" opacity=".8"><rect x="28" y="420" width="5" height="6"/><rect x="40" y="432" width="5" height="6"/><rect x="78" y="396" width="5" height="6"/><rect x="556" y="400" width="5" height="6"/><rect x="266" y="432" width="5" height="6"/></g>
        <g transform="translate(494 468) scale(.95)">${needle(th.near, th.sky[1])}</g>`;
    }

    const ppl = people(th, id);
    const hearts = [0, 1, 2].map((i) =>
      `<g class="bb-puff" style="--d:${i * 0.9}s"><g transform="translate(${70 - i * 20} ${456 - i * 14}) scale(${1 - i * 0.18})"><circle r="9" fill="#fff" opacity=".7"/><path d="M0 -2 c-3 -5 -10 -3 -9 2 c1 4 9 8 9 8 s8 -4 9 -8 c1 -5 -6 -7 -9 -2z" fill="#e2445c"/></g></g>`).join("");

    const cls = ["bb", A ? "bba" : ""].join(" ").trim();
    const aria = `Illustration: bobblehead-style cartoon bodies topped with real photo heads of Mukul, with glasses and a beard, and Shruti, with long black hair, sitting on a classic motorbike in front of ${th.place}`;
    return `<svg class="${cls}" viewBox="0 0 600 600" width="600" height="600" role="img" aria-label="${aria}" xmlns="http://www.w3.org/2000/svg">
  <title>Mukul &amp; Shruti photo-head bobbles on the bike &#183; ${th.label}</title>
  <defs>
    <linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1">${th.sky.map((c, i) => `<stop offset="${i / (th.sky.length - 1)}" stop-color="${c}"/>`).join("")}</linearGradient>
    <clipPath id="${id}cc"><circle cx="300" cy="296" r="276"/></clipPath>
    <path id="${id}rb" d="M150 556 Q300 536 450 556"/>
    <pattern id="${id}chk" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="${C.shirt}"/><path d="M0 7 H14 M7 0 V14" stroke="${C.shirtD}" stroke-width="3.2" opacity=".75"/><path d="M0 0 H14" stroke="#7fa6dc" stroke-width="1.2" opacity=".6"/></pattern>
  </defs>
  <circle cx="300" cy="296" r="282" fill="none" stroke="${th.ribbon}" stroke-width="3"/>
  <g clip-path="url(#${id}cc)">
    <rect x="0" y="0" width="600" height="600" fill="url(#${id}sky)"/>
    ${stars}
    <circle cx="330" cy="290" r="120" fill="${th.sun}" opacity="${th.stars ? ".28" : ".85"}"/>
    ${birds}${scenery}
    <rect x="0" y="468" width="600" height="140" fill="${th.road}"/>
    <rect x="0" y="466" width="600" height="6" fill="${th.kerb}"/>
    <path class="bb-dash" d="M-60 524 H660" stroke="${th.dash}" stroke-width="6" stroke-dasharray="34 30" stroke-linecap="round"/>
    <ellipse cx="300" cy="474" rx="190" ry="9" fill="#000" opacity=".25"/>
    <g class="bb-ride"><g transform="translate(300 470) scale(.92) translate(-297 -486)">
      <g class="bb-bob">
        ${ppl.back}${bikeBack(th, id)}${ppl.shrutiBody}${bike(th, id)}${ppl.shrutiLeg}${ppl.mukulBody}${ppl.arms}
      </g>
      ${hearts}
    </g></g>
  </g>
  <g class="bb-cap">
    <path d="M118 540 L150 534 L150 572 L118 566 L130 553Z M482 540 L450 534 L450 572 L482 566 L470 553Z" fill="${th.ribbonD}"/>
    <path d="M146 536 Q300 512 454 536 L454 574 Q300 550 146 574Z" fill="${th.ribbon}"/>
    <text font-family="'Caveat', cursive" font-weight="700" font-size="30" fill="${th.cap}"><textPath href="#${id}rb" startOffset="50%" text-anchor="middle">${th.caption}</textPath></text>
  </g>
</svg>`;
  }

  const css = `
  .bb{display:block;width:100%;height:auto}
  .bb .bb-puff{opacity:0}
  .bba .bb-spin,.bba .bb-dup,.bba .bb-hair,.bba .bb-puff,.bba .bb-nod,.bba .bb-spr{transform-box:fill-box}
  .bba .bb-spin{transform-origin:center;animation:bbSpin .7s linear infinite}
  .bba .bb-bob{animation:bbBob .5s ease-in-out infinite alternate}
  .bba .bb-nod{transform-origin:50% 100%;animation:bbNod 2.4s ease-out infinite}
  .bba .bb-n1{animation-delay:-.45s}
  .bba .bb-spr{transform-origin:50% 100%;animation:bbSpr 2.4s ease-out infinite}
  .bba .bb-spr.bb-s1{animation-delay:-.45s}
  .bba .bb-dup{transform-origin:100% 30%;animation:bbFlap .55s ease-in-out infinite alternate}
  .bba .bb-hair{transform-origin:90% 0;animation:bbHair .7s ease-in-out infinite alternate}
  .bba .bb-dash{animation:bbRoad .5s linear infinite}
  .bba .bb-puff{transform-origin:center;opacity:0;animation:bbPuff 2.7s ease-out infinite;animation-delay:var(--d)}
  .bba .bb-ride{animation:bbIn 1.7s cubic-bezier(.2,.8,.3,1) both}
  @keyframes bbSpin{to{transform:rotate(360deg)}}
  @keyframes bbBob{from{transform:none}to{transform:translateY(-2.5px)}}
  @keyframes bbNod{0%{transform:rotate(-6deg) scale(1.03,.96)}14%{transform:rotate(6.5deg) scale(.97,1.05)}28%{transform:rotate(-4.5deg) scale(1.02,.98)}42%{transform:rotate(3.2deg) scale(.99,1.02)}56%{transform:rotate(-1.8deg)}70%{transform:rotate(.8deg)}100%{transform:rotate(-6deg) scale(1.03,.96)}}
  @keyframes bbSpr{0%{transform:scaleY(.86)}14%{transform:scaleY(1.12)}28%{transform:scaleY(.94)}42%{transform:scaleY(1.05)}56%{transform:scaleY(.98)}100%{transform:scaleY(.86)}}
  @keyframes bbFlap{from{transform:skewY(-5deg) scaleY(.92)}to{transform:skewY(5deg) scaleY(1.06)}}
  @keyframes bbHair{from{transform:rotate(-2deg)}to{transform:rotate(3deg)}}
  @keyframes bbRoad{to{stroke-dashoffset:64}}
  @keyframes bbPuff{0%{opacity:0;transform:translate(10px,4px) scale(.4)}15%{opacity:1}100%{opacity:0;transform:translate(-40px,-40px) scale(1.2)}}
  @keyframes bbIn{0%{opacity:0;transform:translateX(-420px)}35%{opacity:1;transform:translateX(16px)}52%{transform:translateX(-7px) translateY(-6px)}68%{transform:translateX(4px)}84%{transform:translateY(-2px)}100%{opacity:1;transform:none}}
  @media (prefers-reduced-motion:reduce){.bba,.bba *{animation:none!important}}`;
  const st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  const mk = (id, name, blurb, theme) => ({ id, name, blurb, isNew: true, svg: (o) => window.MSBobble(Object.assign({}, o, { theme })) });
  window.MSBobble = (o) => build(T[(o && o.theme) || "day"] || T.day, o);
  window.MSBobble.themes = Object.keys(T);
  window.MSBobble.fonts = "https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=swap";
  window.MSBobble.entries = [
    mk("bobble-day", "Bobbleheads on the bike", "Cartoon bodies with our real photo heads (cut from our own photos) on a classic motorbike at sunset, Charminar behind. Animation: the bike rides in, our heads nod, wheels spin, hearts puff from the exhaust.", "day"),
    mk("bobble-night", "Bobbleheads on the bike, Seattle night", "The same two photo-head bobbles (heads cut from our own photos) on a night ride past the Space Needle and Mt Rainier. Animation: nodding heads, spinning wheels, a flying dupatta.", "night")
  ];
})();
