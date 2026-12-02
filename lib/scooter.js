/* "Us on a scooter": Mukul driving a retro Vespa-style scooter, Shruti behind
 * side-saddle with her dupatta flying, Charminar and the Hyderabad skyline
 * behind. Flat illustration, warm palette.
 *
 * MSScooter({ animate, theme }) returns an SVG string (600 viewBox, unique ids).
 * theme: "sunset" (default) or "night". Animation: wheels spin, a light bob,
 * dupatta and hair flutter, road dashes scroll, little heart puffs from the
 * exhaust. Reduced motion shows the still frame.
 * Positioned shapes sit inside an inner <g transform>, so CSS animation
 * transforms on outer groups never override the SVG placement.
 */
(function () {
  "use strict";
  let uid = 0;

  const T = {
    sunset: {
      name: "Sunset", sky: ["#ffe6c2", "#ffc79a", "#f59a86"], sun: "#fff3d6", far: "#f2b49a", mid: "#e4917f", near: "#c9706b",
      road: "#5d4a5c", kerb: "#b8807a", dash: "#f7e3c6", ribbon: "#7d2238", ribbonD: "#5a1627", cap: "#fff3dc", bird: "#9c5a5a", stars: false
    },
    night: {
      name: "Night", sky: ["#2b2f6b", "#3c2f6e", "#6b3a72"], sun: "#fbefc8", far: "#4a3f7a", mid: "#3a3266", near: "#2b2650",
      road: "#231d33", kerb: "#5a4f7a", dash: "#e9dcff", ribbon: "#c9952b", ribbonD: "#8a6418", cap: "#1d1838", bird: "#c8bff0", stars: true
    }
  };

  // Fixed character colours (the same in every theme).
  const C = {
    skinM: "#c98a62", skinS: "#d9a07a", hair: "#241816", beard: "#3a2620",
    shirt: "#3f6fb0", shirtD: "#2f568c", pant: "#2d3350", shoe: "#3a2a24",
    kurta: "#d6336c", kurtaD: "#a8234f", gold: "#f2c14e", salwar: "#f6e2b3", dup: "#f59f1b", dupD: "#d9800c",
    body: "#72c9b7", bodyD: "#3f9e8f", bodyL: "#a9e3d6", trim: "#fff4e0", seat: "#6b3d2e", tyre: "#2b2230", rim: "#e9e4dc", chrome: "#b9bec7", ink: "#2b2230"
  };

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

  function wheel(cx, cy) {
    let sp = "";
    for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; sp += `<line x1="0" y1="0" x2="${(16 * Math.cos(a)).toFixed(1)}" y2="${(16 * Math.sin(a)).toFixed(1)}"/>`; }
    return `<g transform="translate(${cx} ${cy})"><circle r="30" fill="${C.tyre}"/><circle r="19" fill="${C.rim}"/>
      <g class="sc-spin"><g stroke="${C.chrome}" stroke-width="2.4" stroke-linecap="round">${sp}</g><circle r="19" fill="none" stroke="#cfc8bd" stroke-width="2" stroke-dasharray="6 6"/></g>
      <circle r="6.5" fill="${C.chrome}" stroke="${C.ink}" stroke-width="1.5"/></g>`;
  }

  function build(th, opts) {
    opts = opts || {};
    const id = "sc" + (++uid);
    const A = !!opts.animate;

    // ---------- background ----------
    let stars = "";
    if (th.stars) {
      let s = 11;
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 40; i++) stars += `<circle cx="${(40 + r() * 520).toFixed(1)}" cy="${(40 + r() * 260).toFixed(1)}" r="${(0.7 + r() * 1.4).toFixed(2)}" fill="#fff" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`;
    }
    const birds = [[150, 120, 1], [178, 108, .8], [420, 96, .9]].map(([x, y, k]) =>
      `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-9 0 q4.5 -6 9 0 q4.5 -6 9 0" fill="none" stroke="${th.bird}" stroke-width="2" stroke-linecap="round"/></g>`).join("");

    const far = `<g fill="${th.far}">
      <rect x="40" y="300" width="34" height="168"/><rect x="80" y="270" width="26" height="198"/><rect x="112" y="320" width="40" height="148"/>
      <path d="M86 270 l7 -16 l7 16z"/><rect x="520" y="290" width="40" height="178"/><rect x="496" y="330" width="22" height="138"/>
      <path d="M160 468 V380 a44 44 0 0 1 88 0 V468Z"/><path d="M204 336 v-14" stroke="${th.far}" stroke-width="3"/></g>`;
    const mid = `<g fill="${th.mid}">
      <path d="M20 468 V404 a30 30 0 0 1 60 0 V468Z"/><rect x="30" y="398" width="40" height="8"/><path d="M50 374 v-10" stroke="${th.mid}" stroke-width="3"/>
      <rect x="250" y="388" width="70" height="80"/><path d="M250 388 l35 -26 l35 26z"/>
      <rect x="560" y="378" width="30" height="90"/></g>
      <g transform="translate(470 468)">${charminar(th.near, th.sky[1])}</g>`;

    // ---------- the scooter ----------
    const scooter = `
      <path d="M150 452 H118" stroke="${C.chrome}" stroke-width="7" stroke-linecap="round"/>
      ${wheel(200, 438)}${wheel(402, 438)}
      <path d="M146 430 C136 390 168 360 216 356 L294 360 C308 380 310 410 298 432 Z" fill="${C.body}"/>
      <path d="M164 410 C164 388 186 372 214 370" fill="none" stroke="${C.bodyL}" stroke-width="7" stroke-linecap="round"/>
      <path d="M146 430 H298" stroke="${C.bodyD}" stroke-width="5" stroke-linecap="round"/>
      <path d="M236 396 C250 384 272 384 284 396" fill="none" stroke="${C.bodyD}" stroke-width="2.4" stroke-linecap="round"/><path d="M240 404 h40 M244 412 h32" stroke="${C.bodyD}" stroke-width="2.4" stroke-linecap="round"/>
      <rect x="140" y="398" width="9" height="14" rx="3" fill="#e2445c"/>
      <path d="M288 422 H372 L378 434 H286Z" fill="${C.bodyD}"/>
      <path d="M366 436 C380 402 384 352 370 302 L388 298 C406 346 406 402 394 438 Z" fill="${C.body}"/>
      <path d="M376 304 C388 350 388 398 378 430" fill="none" stroke="${C.bodyL}" stroke-width="4" stroke-linecap="round"/>
      <path d="M384 420 L398 438" stroke="${C.chrome}" stroke-width="6" stroke-linecap="round"/>
      <path d="M364 440 C366 408 438 406 440 440 L430 440 C426 420 376 420 374 440Z" fill="${C.body}"/>
      <path d="M375 300 L381 262" stroke="${C.bodyD}" stroke-width="9" stroke-linecap="round"/>
      <path d="M346 262 C362 256 392 254 410 258" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>
      <path d="M368 270 C372 254 396 252 404 266 Z" fill="${C.body}"/>
      <circle cx="408" cy="268" r="12" fill="${C.trim}" stroke="${C.chrome}" stroke-width="3"/><circle cx="410" cy="268" r="6" fill="#ffe08a"/>
      <path d="M196 362 C198 346 298 344 306 356 L304 368 L198 368Z" fill="${C.seat}"/>
      <path d="M206 352 C230 346 280 346 300 352" fill="none" stroke="#8a5340" stroke-width="2.4" stroke-linecap="round"/>`;
    const beam = th.stars ? `<path d="M418 262 L560 222 L560 318Z" fill="#fff6c8" opacity=".18"/>` : "";

    // ---------- Shruti (behind, side-saddle) ----------
    const shrutiBack = `
      <g class="sc-hair"><path d="M226 228 C206 236 198 262 196 288 C194 312 180 326 162 334 C182 342 206 330 214 308 C222 288 226 270 236 252Z" fill="${C.hair}"/></g>
      <g class="sc-dup"><path d="M222 276 C190 262 162 290 126 276 C104 268 86 276 64 262 C78 302 120 306 154 302 C184 298 204 296 226 292Z" fill="${C.dup}"/>
        <path d="M64 262 C78 302 120 306 154 302 C184 298 204 296 226 292" fill="none" stroke="${C.gold}" stroke-width="3" stroke-dasharray="2 5" stroke-linecap="round"/>
        <path d="M66 266 l-8 6 M72 276 l-8 7 M80 286 l-7 8 M92 294 l-6 8" stroke="${C.dupD}" stroke-width="2.4" stroke-linecap="round"/></g>`;
    const shruti = `
      <path d="M204 356 L264 356 L272 404 L198 406Z" fill="${C.kurta}"/>
      <path d="M198 400 L272 398" stroke="${C.gold}" stroke-width="5"/>
      <path d="M212 404 L218 428 H232 L236 404Z M240 404 L244 428 H258 L262 404Z" fill="${C.salwar}"/>
      <path d="M214 428 h20 q2 7 -10 7 h-12 q-3 -4 2 -7Z M240 428 h20 q2 7 -10 7 h-12 q-3 -4 2 -7Z" fill="${C.gold}"/>
      <path d="M208 360 C204 322 212 290 226 272 L254 272 C266 294 266 330 262 360Z" fill="${C.kurta}"/>
      <path d="M226 272 C236 290 250 300 262 306 L260 318 C244 310 230 298 220 284Z" fill="${C.dup}"/>
      <path d="M216 286 C210 312 214 336 228 350" fill="none" stroke="${C.kurtaD}" stroke-width="11" stroke-linecap="round"/>
      <circle cx="232" cy="352" r="6" fill="${C.skinS}"/>
      <rect x="233" y="252" width="13" height="22" rx="5" fill="${C.skinS}"/>
      <circle cx="240" cy="238" r="21" fill="${C.skinS}"/>
      <path d="M218 240 C214 218 230 210 242 210 C256 210 264 222 262 236 C254 226 246 222 240 220 C234 226 226 232 220 246Z" fill="${C.hair}"/>
      <path d="M232 241 q3 -3 6 0 M246 241 q3 -3 6 0" fill="none" stroke="${C.ink}" stroke-width="2" stroke-linecap="round"/>
      <circle cx="230" cy="249" r="3.6" fill="#f08a8a" opacity=".55"/><circle cx="256" cy="249" r="3.6" fill="#f08a8a" opacity=".55"/>
      <path d="M238 251 q5 5 10 0" fill="none" stroke="#9c3b3b" stroke-width="2" stroke-linecap="round"/>
      <circle cx="243" cy="229" r="2.2" fill="#d6336c"/>
      <circle cx="221" cy="252" r="2.8" fill="${C.gold}"/>`;
    // her arm around his waist, drawn over Mukul
    const shrutiArm = `<path d="M254 290 C270 312 278 324 290 328" fill="none" stroke="${C.kurta}" stroke-width="11" stroke-linecap="round"/><circle cx="293" cy="328" r="6" fill="${C.skinS}"/><path d="M285 322 l-3 9 M289 323 l-3 9" stroke="${C.gold}" stroke-width="2.4" stroke-linecap="round"/>`;

    // ---------- Mukul (driving) ----------
    const mukul = `
      <path d="M282 352 L336 344" stroke="${C.pant}" stroke-width="22" stroke-linecap="round"/>
      <path d="M336 344 L348 414" stroke="${C.pant}" stroke-width="17" stroke-linecap="round"/>
      <path d="M338 412 h22 q8 0 8 9 h-32Z" fill="${C.shoe}"/>
      <path d="M266 360 C260 322 268 292 286 270 L316 274 C324 300 318 332 306 360Z" fill="${C.shirt}"/>
      <path d="M298 274 L300 300" stroke="${C.shirtD}" stroke-width="2"/>
      <path d="M306 284 C326 300 342 296 352 268" fill="none" stroke="${C.shirt}" stroke-width="13" stroke-linecap="round"/>
      <circle cx="353" cy="263" r="6.5" fill="${C.skinM}"/>
      <rect x="291" y="252" width="13" height="22" rx="5" fill="${C.skinM}"/>
      <circle cx="300" cy="236" r="22" fill="${C.skinM}"/>
      <circle cx="283" cy="239" r="5" fill="#b77852"/>
      <path d="M280 240 C280 258 292 264 304 264 C316 264 322 254 322 244 L317 243 C314 251 309 254 303 254 C295 254 289 250 287 240Z" fill="${C.beard}"/>
      <path d="M306 255 q5 3 9 -1" fill="none" stroke="#f3d5c2" stroke-width="2" stroke-linecap="round"/>
      <path d="M278 232 C276 212 292 204 306 206 C318 207 324 214 323 225 C314 219 302 221 294 223 C290 227 288 233 286 239Z" fill="${C.hair}"/>
      <g fill="none" stroke="${C.ink}" stroke-width="2"><circle cx="306" cy="235" r="6"/><circle cx="319" cy="234" r="5"/><path d="M312 235 h2 M300 234 l-12 -2"/></g>
      <circle cx="307" cy="236" r="1.7" fill="${C.ink}"/><circle cx="320" cy="235" r="1.5" fill="${C.ink}"/>`;

    const hearts = [0, 1, 2].map((i) =>
      `<g class="sc-puff sc-p${i}" style="--d:${i * 0.9}s"><g transform="translate(${106 - i * 22} ${446 - i * 16}) scale(${1 - i * 0.18})"><circle r="9" fill="#fff" opacity=".7"/><path d="M0 -2 c-3 -5 -10 -3 -9 2 c1 4 9 8 9 8 s8 -4 9 -8 c1 -5 -6 -7 -9 -2z" fill="#e2445c"/></g></g>`).join("");

    const cls = ["sc", A ? "sca" : ""].join(" ").trim();
    return `<svg class="${cls}" viewBox="0 0 600 600" width="600" height="600" role="img" aria-label="Illustration: Mukul and Shruti riding a retro scooter past the Charminar in Hyderabad, where it all began" xmlns="http://www.w3.org/2000/svg">
  <title>Mukul &amp; Shruti on a scooter &#183; Hyderabad</title>
  <defs>
    <linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1">${th.sky.map((c, i) => `<stop offset="${i / (th.sky.length - 1)}" stop-color="${c}"/>`).join("")}</linearGradient>
    <clipPath id="${id}cc"><circle cx="300" cy="296" r="276"/></clipPath>
    <path id="${id}rb" d="M150 556 Q300 536 450 556"/>
  </defs>
  <circle cx="300" cy="296" r="282" fill="none" stroke="${th.ribbon}" stroke-width="3"/>
  <g clip-path="url(#${id}cc)">
    <rect x="0" y="0" width="600" height="600" fill="url(#${id}sky)"/>
    ${stars}
    <circle cx="330" cy="290" r="120" fill="${th.sun}" opacity=".85"/>
    ${birds}${far}${mid}
    <rect x="0" y="466" width="600" height="140" fill="${th.road}"/>
    <rect x="0" y="464" width="600" height="6" fill="${th.kerb}"/>
    <path class="sc-dash" d="M-60 520 H660" stroke="${th.dash}" stroke-width="6" stroke-dasharray="34 30" stroke-linecap="round"/>
    <ellipse cx="290" cy="472" rx="170" ry="9" fill="#000" opacity=".22"/>
    ${hearts}
    <g class="sc-ride"><g class="sc-bob">${beam}${shrutiBack}${scooter}${shruti}${mukul}${shrutiArm}</g></g>
  </g>
  <g class="sc-cap">
    <path d="M118 540 L150 534 L150 572 L118 566 L130 553Z M482 540 L450 534 L450 572 L482 566 L470 553Z" fill="${th.ribbonD}"/>
    <path d="M146 536 Q300 512 454 536 L454 574 Q300 550 146 574Z" fill="${th.ribbon}"/>
    <text font-family="'Caveat', cursive" font-weight="700" font-size="27" fill="${th.cap}"><textPath href="#${id}rb" startOffset="50%" text-anchor="middle">Hyderabad &#183; where it all began</textPath></text>
  </g>
</svg>`;
  }

  const css = `
  .sc{display:block;width:100%;height:auto}
  .sc .sc-puff{opacity:0}
  .sc .sc-p0{opacity:1}
  .sca .sc-spin,.sca .sc-dup,.sca .sc-hair,.sca .sc-puff{transform-box:fill-box}
  .sca .sc-spin{transform-origin:center;animation:scSpin .6s linear infinite}
  .sca .sc-bob{animation:scBob .5s ease-in-out infinite alternate}
  .sca .sc-dup{transform-origin:100% 30%;animation:scFlap .55s ease-in-out infinite alternate}
  .sca .sc-hair{transform-origin:90% 0;animation:scHair .7s ease-in-out infinite alternate}
  .sca .sc-dash{animation:scRoad .5s linear infinite}
  .sca .sc-puff{transform-origin:center;opacity:0;animation:scPuff 2.7s ease-out infinite;animation-delay:var(--d)}
  .sca .sc-ride{animation:scIn 1.6s cubic-bezier(.2,.8,.3,1) both}
  @keyframes scSpin{to{transform:rotate(360deg)}}
  @keyframes scBob{from{transform:none}to{transform:translateY(-2.5px)}}
  @keyframes scFlap{from{transform:skewY(-5deg) scaleY(.92)}to{transform:skewY(5deg) scaleY(1.06)}}
  @keyframes scHair{from{transform:rotate(-2deg)}to{transform:rotate(3deg)}}
  @keyframes scRoad{to{stroke-dashoffset:64}}
  @keyframes scPuff{0%{opacity:0;transform:translate(10px,4px) scale(.4)}15%{opacity:1}100%{opacity:0;transform:translate(-40px,-40px) scale(1.2)}}
  @keyframes scIn{from{opacity:0;transform:translateX(-360px)}30%{opacity:1}to{opacity:1;transform:none}}
  @media (prefers-reduced-motion:reduce){.sca,.sca *{animation:none!important}.sca .sc-p0{opacity:1}}`;
  const st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  window.MSScooter = (o) => build(T[(o && o.theme) || "sunset"] || T.sunset, o);
  window.MSScooter.themes = Object.keys(T);
  window.MSScooter.fonts = "https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=swap";
})();
