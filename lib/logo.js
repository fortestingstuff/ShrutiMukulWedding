/* Illustrated M & S wedding monogram.
 * MSLogo({ labels: true|false, animate: true|false }) -> SVG string.
 * Story inside: Seattle skyline + Mt Rainier, marigold toran (Indian wedding),
 * painting, gaming, badminton, cycling, laptop (software engineers),
 * A flight to Seattle, Mukul ♥ Shruti ring.
 * Needs fonts on the page: "Playfair Display" (700 italic), "Cinzel", "Great Vibes".
 */
(function () {
  let uid = 0;

  function garland(x1, y1, x2, y2, sag, n) {
    let out = "";
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x1 + (x2 - x1) * t;
      const y = y1 + (y2 - y1) * t + Math.sin(Math.PI * t) * sag;
      const c = i % 2 ? "#f6b21b" : "#ef7d0c";
      out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7.2" fill="${c}"/>` +
             `<circle cx="${(x - 2).toFixed(1)}" cy="${(y - 2).toFixed(1)}" r="2.4" fill="#ffd77a" opacity=".8"/>`;
      if (i % 3 === 1) {
        out += `<path d="M${x.toFixed(1)} ${(y + 6).toFixed(1)} q-4 9 0 15 q4 -6 0 -15z" fill="#5f8f4e"/>` +
               `<circle cx="${x.toFixed(1)}" cy="${(y + 24).toFixed(1)}" r="4.5" fill="#ef7d0c"/>`;
      }
    }
    return out;
  }

  function racketStrings() {
    let s = "";
    for (let i = -18; i <= 18; i += 6) s += `<line x1="${i}" y1="-32" x2="${i}" y2="32"/>`;
    for (let j = -26; j <= 26; j += 6) s += `<line x1="-24" y1="${j}" x2="24" y2="${j}"/>`;
    return s;
  }

  window.MSLogo = function (opts) {
    opts = opts || {};
    const id = "ms" + (++uid);
    const labels = !!opts.labels;
    const vb = labels ? "-210 -20 940 560" : "0 0 500 500";
    const anim = opts.animate ? " ms-anim" : "";
    const L = (txt, x, y, path, anchor, d) =>
      `<g class="ms-lbl" style="--d:${d}s"><path d="${path}" fill="none" stroke="#9c6b4a" stroke-width="1.6" stroke-dasharray="4 4" marker-end="url(#${id}ar)"/>` +
      `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="'Caveat', 'Segoe Print', cursive" font-size="25" fill="#7a4b33">${txt}</text></g>`;

    return `<svg class="ms-logo${anim}" viewBox="${vb}" role="img" aria-label="Mukul and Shruti wedding monogram" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="${id}gm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e58a9a"/><stop offset=".55" stop-color="#b8475d"/><stop offset="1" stop-color="#7d2238"/></linearGradient>
    <linearGradient id="${id}gs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9d0a8"/><stop offset=".6" stop-color="#7f9f72"/><stop offset="1" stop-color="#4f6e48"/></linearGradient>
    <radialGradient id="${id}wc1"><stop offset="0" stop-color="#f6c9cf" stop-opacity=".9"/><stop offset="1" stop-color="#f6c9cf" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}wc2"><stop offset="0" stop-color="#d5e4c8" stop-opacity=".9"/><stop offset="1" stop-color="#d5e4c8" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}wc3"><stop offset="0" stop-color="#fbe2b0" stop-opacity=".9"/><stop offset="1" stop-color="#fbe2b0" stop-opacity="0"/></radialGradient>
    <filter id="${id}paint" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="7" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="3"/>
      
    </filter>
    <filter id="${id}soft"><feGaussianBlur stdDeviation="8"/></filter>
    <path id="${id}top" d="M62 250 A188 188 0 0 1 438 250"/>
    <path id="${id}bot" d="M36 250 A214 214 0 0 0 464 250"/>
    <marker id="${id}ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#9c6b4a"/></marker>
  </defs>

  <!-- paper + watercolor washes -->
  <circle cx="250" cy="250" r="238" fill="#fffaf3"/>
  <g filter="url(#${id}soft)" class="ms-wash">
    <circle cx="170" cy="230" r="130" fill="url(#${id}wc1)"/>
    <circle cx="340" cy="270" r="130" fill="url(#${id}wc2)"/>
    <circle cx="255" cy="130" r="90" fill="url(#${id}wc3)"/>
  </g>
  <circle cx="250" cy="250" r="232" fill="none" stroke="#c9a24a" stroke-width="2.2"/>
  <circle cx="250" cy="250" r="224" fill="none" stroke="#c9a24a" stroke-width="1" stroke-dasharray="1.5 5"/>

  <!-- ring text -->
  <text class="ms-ring" font-family="Cinzel, serif" font-size="17" letter-spacing="5" fill="#7d2238">
    <textPath href="#${id}top" startOffset="50%" text-anchor="middle">MUKUL &#9829; SHRUTI</textPath></text>
  <text class="ms-ring" font-family="Cinzel, serif" font-size="14" letter-spacing="3" fill="#4f6e48">
    <textPath href="#${id}bot" startOffset="50%" text-anchor="middle">11 &#183; 12 FEB 2027</textPath></text>

  <!-- Seattle: Mt Rainier, skyline, Space Needle, Puget Sound -->
  <g class="lp" style="--d:.2s">
    <path opacity=".75" d="M70 388 L158 262 L174 274 L192 252 L298 388Z" fill="#cfdbe8"/>
    <path d="M158 262 L174 274 L192 252 L210 278 L194 272 L178 286 L166 276 L146 280Z" fill="#fff"/>
    <g fill="#9aaecb">
      <rect x="92" y="338" width="14" height="50"/><rect x="108" y="322" width="12" height="66"/>
      <rect x="300" y="330" width="16" height="58"/><rect x="318" y="300" width="18" height="88"/>
      <path d="M318 300 l9 -12 l9 12z"/><rect x="338" y="318" width="14" height="70"/>
      <rect x="354" y="342" width="12" height="46"/>
    </g>
    <g fill="#6f84a6">
      <path d="M398 388 L404 262 L408 262 L414 388Z"/>
      <path d="M391 330 L417 330 L415 334 L393 334Z"/>
      <ellipse cx="406" cy="258" rx="25" ry="6"/>
      <path d="M394 252 h24 l-3 -8 h-18z"/>
      <rect x="405" y="226" width="2.2" height="18"/>
    </g>
    <path d="M60 392 H440" stroke="#7f95b5" stroke-width="2.2"/>
    <path d="M86 401 q10 -5 20 0 t20 0 M170 404 q10 -5 20 0 t20 0 M300 401 q10 -5 20 0 t20 0 M380 405 q8 -4 16 0 t16 0" fill="none" stroke="#a9bcd4" stroke-width="2" stroke-linecap="round"/>
  </g>

  <!-- paint swoosh behind the letters -->
  <path class="lp" style="--d:.5s" d="M96 300 C130 250 150 330 190 286 S250 260 262 300" fill="none" stroke="#e58a9a" stroke-width="13" stroke-linecap="round" opacity=".45"/>

  <!-- flight to Seattle -->
  <g class="lp" style="--d:1.6s">
    <path d="M156 140 Q208 88 262 104" fill="none" stroke="#c9a24a" stroke-width="2" stroke-dasharray="5 6"/>
    <g transform="translate(272 104) rotate(14)"><path d="M-12 0 L10 -2 L16 0 L10 2Z M-2 -1 L-8 -11 L-4 -11 L4 -1Z M-2 1 L-8 11 L-4 11 L4 1Z M-12 0 l-3 -5 h3 l3 4z" fill="#5a6f92"/></g>
  </g>

  <!-- the monogram -->
  <g class="ms-letters" filter="url(#${id}paint)">
    <text class="lt lt-m" x="178" y="352" text-anchor="middle" font-family="'Playfair Display', Georgia, serif" font-style="italic" font-weight="700" font-size="236" fill="url(#${id}gm)">M</text>
    <text class="lt lt-s" x="318" y="352" text-anchor="middle" font-family="'Playfair Display', Georgia, serif" font-style="italic" font-weight="700" font-size="236" fill="url(#${id}gs)">S</text>
  </g>
  <path class="lp" style="--d:1.2s" d="M250 210 c-6 -10 -20 -6 -18 6 c2 9 18 18 18 18 s16 -9 18 -18 c2 -12 -12 -16 -18 -6z" fill="#e2445c"/>

  <!-- marigold toran over the letters -->
  <g class="lp" style="--d:1s">${garland(96, 186, 392, 180, 34, 22)}</g>

  <!-- gaming: controller resting on the M -->
  <g class="lp" style="--d:1.9s"><g transform="translate(84 152) rotate(-16) scale(.85)">
    <path d="M14 0 H56 C68 0 76 10 76 22 L72 40 C70 48 60 50 55 43 L49 34 H27 L21 43 C16 50 6 48 4 40 L0 22 C0 10 8 0 14 0Z" fill="#33395a"/>
    <path d="M17 18 h4 v-4 h4 v4 h4 v4 h-4 v4 h-4 v-4 h-4z" fill="#fff"/>
    <circle cx="56" cy="14" r="3.2" fill="#f2b632"/><circle cx="63" cy="20" r="3.2" fill="#e94f64"/>
    <circle cx="49" cy="20" r="3.2" fill="#4fb3e9"/><circle cx="56" cy="26" r="3.2" fill="#5dbb63"/>
  </g></g>

  <!-- painting: brush + palette -->
  <g class="lp" style="--d:2.1s">
    <g transform="translate(70 360) rotate(-28)">
      <rect x="-4" y="-96" width="8" height="78" rx="4" fill="#b9783f"/>
      <rect x="-5" y="-110" width="10" height="16" rx="2" fill="#b7bcc6"/>
      <path d="M-5 -110 C-5 -126 0 -136 0 -142 C0 -136 5 -126 5 -110Z" fill="#b8475d"/>
    </g>
    <g transform="translate(94 350)">
      <path d="M0 0 C20 -20 62 -18 76 0 C88 15 72 30 54 23 C44 19 41 32 28 32 C8 32 -12 13 0 0Z" fill="#ead6b4" stroke="#b08a5a" stroke-width="1.6"/>
      <circle cx="18" cy="6" r="5" fill="#e2445c"/><circle cx="34" cy="-4" r="5" fill="#f6b21b"/>
      <circle cx="52" cy="-4" r="5" fill="#4fb3e9"/><circle cx="64" cy="8" r="5" fill="#5dbb63"/>
      <circle cx="30" cy="18" r="4.6" fill="#fffaf3" stroke="#b08a5a"/>
    </g>
  </g>

  <!-- badminton: racket on the S + shuttle -->
  <g class="lp" style="--d:2.3s">
    <g transform="translate(398 168) rotate(32)">
      <clipPath id="${id}rk"><ellipse rx="22" ry="30"/></clipPath>
      <g clip-path="url(#${id}rk)" stroke="#9aa7a0" stroke-width=".9">${racketStrings()}</g>
      <ellipse rx="22" ry="30" fill="none" stroke="#2f4f46" stroke-width="4.5"/>
      <path d="M0 30 L0 74" stroke="#2f4f46" stroke-width="5" stroke-linecap="round"/>
      <rect x="-4" y="70" width="8" height="30" rx="3" fill="#b8475d"/>
    </g>
    <path d="M412 132 q18 -26 34 -38" fill="none" stroke="#c9a24a" stroke-width="1.6" stroke-dasharray="3 5"/>
    <g transform="translate(452 88) rotate(40)">
      <path d="M-6 0 L-13 -26 H13 L6 0Z" fill="#fff" stroke="#9aa7a0" stroke-width="1.4"/>
      <path d="M-4 -2 L-7 -24 M0 -2 V-26 M4 -2 L7 -24" stroke="#c6cfca" stroke-width="1"/>
      <circle cy="3" r="6.5" fill="#f4efe6" stroke="#9aa7a0" stroke-width="1.4"/>
    </g>
  </g>

  <!-- cycling: bicycle on the waterfront -->
  <g class="lp" style="--d:2.5s"><g transform="translate(214 352)" fill="none" stroke="#33395a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="0" cy="20" r="15"/><circle cx="56" cy="20" r="15"/>
    <path d="M0 20 L18 -2 L44 -2 L56 20 M18 -2 L28 20 L44 -2 M28 20 L0 20 M13 -8 H23 M44 -2 L41 -12 H51" stroke="#b8475d"/>
    <circle cx="28" cy="20" r="3" fill="#33395a"/>
  </g></g>

  <!-- software engineers: laptop with code + heart -->
  <g class="lp" style="--d:2.7s"><g transform="translate(360 330) rotate(-5) scale(.86)">
    <rect x="0" y="0" width="80" height="52" rx="5" fill="#33395a"/>
    <rect x="5" y="5" width="70" height="42" rx="2" fill="#eef4ef"/>
    <text x="40" y="27" text-anchor="middle" font-family="'JetBrains Mono', Menlo, monospace" font-size="15" font-weight="700" fill="#4f6e48">&lt;/&gt;</text>
    <path d="M40 41 c-2 -3 -6 -2 -5.5 1.5 c.5 2.5 5.5 5 5.5 5 s5 -2.5 5.5 -5 c.5 -3.5 -3.5 -4.5 -5.5 -1.5z" fill="#e2445c"/>
    <path d="M-10 54 H90 L83 63 H-3Z" fill="#8a96ad"/>
  </g></g>

  <!-- signature line -->
  <text class="lp" style="--d:2.9s" x="250" y="416" text-anchor="middle" font-family="'Great Vibes', cursive" font-size="22" fill="#7d2238">Amazon &#183; Seattle &#183; Forever</text>

  ${labels ? `
  ${L("Gamers at heart", -60, 112, "M-20 120 Q20 110 60 140", "middle", 3.0)}
  ${L("We paint together", -70, 310, "M-30 318 Q30 330 88 344", "middle", 3.2)}
  ${L("Met at Amazon", 100, 40, "M112 50 Q120 104 150 134", "middle", 3.4)}
  ${L("Badminton buddies", 600, 140, "M560 150 Q500 150 470 120", "middle", 3.6)}
  ${L("Seattle is home", 600, 270, "M560 262 Q480 250 434 250", "middle", 3.8)}
  ${L("Two software engineers", 590, 420, "M540 410 Q480 400 440 372", "middle", 4.0)}
  ${L("Weekend cycling", 120, 500, "M160 488 Q210 470 238 410", "middle", 4.2)}
  ${L("Mukul &#9829; Shruti", 400, 22, "M380 34 Q350 50 330 66", "middle", 4.4)}` : ""}
</svg>`;
  };

  // Animation styles (inserted once)
  const css = `
  .ms-logo{display:block;width:100%;height:auto;overflow:visible}
  .ms-anim .lp,.ms-anim .ms-lbl,.ms-anim .ms-ring{opacity:0;transform-box:fill-box;transform-origin:center;animation:msPop .7s cubic-bezier(.2,1.4,.4,1) forwards;animation-delay:var(--d,0s)}
  .ms-anim .ms-ring{animation:msFade 1.2s ease forwards;animation-delay:.2s}
  .ms-anim .lt{stroke-width:2.5;stroke-dasharray:1400;stroke-dashoffset:1400;fill-opacity:0;animation:msDraw 1.8s ease forwards,msFill .8s ease forwards 1.2s}
  .ms-anim .lt-m{stroke:#7d2238}.ms-anim .lt-s{stroke:#4f6e48;animation-delay:.3s,1.5s}
  .ms-anim .ms-lbl{animation:msFade .8s ease forwards;animation-delay:var(--d)}
  @keyframes msPop{from{opacity:0;transform:scale(.4) translateY(14px)}to{opacity:1;transform:none}}
  @keyframes msFade{to{opacity:1}}
  @keyframes msDraw{to{stroke-dashoffset:0}}
  @keyframes msFill{to{fill-opacity:1;stroke-width:0}}
  @media (prefers-reduced-motion:reduce){.ms-anim *{animation:none!important;opacity:1!important;fill-opacity:1!important;stroke-dashoffset:0!important}}`;
  const st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);
})();
