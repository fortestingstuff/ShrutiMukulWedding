/* The Pop-up Book: a 3D paper pop-up storybook invitation.
 * Reads everything from window.CONFIG. Uses MSFx, MSLogo and MSRsvp. */
(function () {
  "use strict";
  const C = window.CONFIG;
  const FX = window.MSFx;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const reduce = FX.reduce;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
  const altFor = (id) => (C.gallery.find((g) => g.id === id) || { alt: `${C.groom} and ${C.bride} together` }).alt;
  const EV = C.events.flatMap((d) => d.items.map((e) => Object.assign({}, e, { day: d.day, short: d.short })));

  // ---------- Paper-cut scene art (no SVG ids, so pages can move freely) ----------
  const VB = 'viewBox="0 0 400 300" aria-hidden="true" focusable="false"';
  const bg = (b) => `<svg class="bg" ${VB} preserveAspectRatio="xMidYMid slice">${b}</svg>`;
  const ly = (z, i, b) => `<svg class="ly" style="--z:${z}px;--i:${i}" ${VB} preserveAspectRatio="xMidYMax slice">${b}</svg>`;
  const fg = (b) => `<svg class="fg" ${VB} preserveAspectRatio="xMidYMax slice">${b}</svg>`;
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const crenels = (x0, x1, y, col) => rep(Math.floor((x1 - x0) / 16), (i) => `<rect x="${x0 + i * 16}" y="${y}" width="10" height="12" fill="${col}"/>`);
  const archWin = (x, y, col, w = 14, h = 14) => `<path d="M${x} ${y + h}v-${h * .55}q${w / 2}-${h * .9} ${w} 0v${h * .55}z" fill="${col}"/>`;
  const diamondRow = (y, col, col2) => rep(20, (i) => `<path d="M${i * 20 + 10} ${y - 5}l6 5-6 5-6-5z" fill="${i % 2 ? col : col2}"/>`);
  const scene = (label, parts, extra) => `<div class="pop" role="img" aria-label="${esc(label)}">${parts}${extra || ""}</div>`;

  const ART = {
    patiala: () => scene(`Pop-up paper scene: the Qila Mubarak fort of ${C.groomHome}`,
      bg(`<rect width="400" height="300" fill="#ffe2b8"/><circle cx="200" cy="118" r="82" fill="#ffd08a"/><circle cx="200" cy="118" r="60" fill="#f7a531"/><circle cx="200" cy="118" r="40" fill="#ef7d0c"/>
        <path d="M34 66q10-18 28-10q8-14 26-6q18-2 18 16H34z" fill="#fff4e3"/><path d="M286 50q8-14 22-8q8-12 22-4q14 0 14 12h-58z" fill="#fff4e3"/>`) +
      ly(-40, 0, `<path d="M0 300V232h30v-20q15-18 30 0v20h40v-30q20-26 40 0v30h50v-15q12-14 24 0v15h46v-25q18-22 36 0v25h40v-12q10-12 20 0v12h44V300z" fill="#e7a19c"/>
        <circle cx="20" cy="226" r="16" fill="#d98a8a"/><circle cx="378" cy="230" r="18" fill="#d98a8a"/>`) +
      ly(-14, 1, `<rect x="70" y="177" width="260" height="123" fill="#b9473b"/>${crenels(70, 330, 166, "#b9473b")}
        <rect x="40" y="132" width="54" height="168" fill="#a33a31"/>${crenels(40, 96, 121, "#a33a31")}
        <rect x="306" y="132" width="54" height="168" fill="#a33a31"/>${crenels(306, 362, 121, "#a33a31")}
        <rect x="50" y="98" width="34" height="24" fill="#e8b04a"/>${archWin(54, 104, "#7a2128", 10, 14)}${archWin(70, 104, "#7a2128", 10, 14)}<path d="M46 100q21-34 42 0z" fill="#f2c45a"/><rect x="65" y="73" width="4" height="12" fill="#c99a2e"/>
        <rect x="316" y="98" width="34" height="24" fill="#e8b04a"/>${archWin(320, 104, "#7a2128", 10, 14)}${archWin(336, 104, "#7a2128", 10, 14)}<path d="M312 100q21-34 42 0z" fill="#f2c45a"/><rect x="331" y="73" width="4" height="12" fill="#c99a2e"/>
        <rect x="160" y="140" width="80" height="160" fill="#c4523f"/>
        <rect x="172" y="108" width="56" height="34" fill="#e8b04a"/>${archWin(178, 118, "#7a2128", 12, 18)}${archWin(194, 118, "#7a2128", 12, 18)}${archWin(210, 118, "#7a2128", 12, 18)}
        <path d="M166 110q34-50 68 0z" fill="#f2c45a"/><rect x="198" y="72" width="4" height="16" fill="#c99a2e"/><circle cx="200" cy="70" r="4" fill="#c99a2e"/>
        <path d="M178 300V228q22-40 44 0V300z" fill="#5a161c"/><path d="M178 228q22-40 44 0" fill="none" stroke="#e8b04a" stroke-width="4"/>
        ${[92, 124, 262, 294].map((x) => archWin(x, 202, "#6b1e22", 14, 22)).join("")}${archWin(60, 160, "#6b1e22", 14, 22)}${archWin(326, 160, "#6b1e22", 14, 22)}
        <rect x="70" y="244" width="90" height="6" fill="#e8b04a"/><rect x="240" y="244" width="90" height="6" fill="#e8b04a"/>${diamondRow(260, "#f7d774", "#7a2128").replace(/M(\d+)/g, (m, x) => (+x > 70 && +x < 160) || (+x > 240 && +x < 330) ? m : "M-99")}`) +
      ly(18, 2, `<path d="M18 300q-20-64 0-128q20 64 0 128z" fill="#0b7a57"/><path d="M382 300q-20-64 0-128q20 64 0 128z" fill="#0b7a57"/>
        ${rep(11, (i) => `<circle cx="${i * 40}" cy="292" r="${i % 2 ? 20 : 24}" fill="${i % 2 ? "#f7b32b" : "#f08c00"}"/><circle cx="${i * 40}" cy="290" r="6" fill="${i % 2 ? "#e8730c" : "#c25e00"}"/>`)}`) +
      fg(`<rect y="286" width="400" height="14" fill="#0b7a57"/><rect y="286" width="400" height="3" fill="#e8b04a"/>`)),

    dadri: () => scene(`Pop-up paper scene: mustard fields and a village of ${C.brideHome}`,
      bg(`<rect width="400" height="300" fill="#ffd6de"/><circle cx="292" cy="96" r="62" fill="#ffc2cf"/><circle cx="292" cy="96" r="44" fill="#f78fa7"/><circle cx="292" cy="96" r="28" fill="#f7b32b"/>
        <path d="M64 70q8-8 16 0q8-8 16 0M108 50q6-6 12 0q6-6 12 0M150 78q5-5 10 0q5-5 10 0" fill="none" stroke="#9c1652" stroke-width="2.6" stroke-linecap="round"/>`) +
      ly(-40, 0, `<rect x="18" y="196" width="62" height="104" fill="#d99a5b"/><rect x="14" y="188" width="70" height="10" fill="#c47f43"/>${archWin(40, 250, "#7a4120", 18, 50)}
        <rect x="100" y="172" width="96" height="128" fill="#e3ab6a"/><rect x="96" y="164" width="104" height="10" fill="#c47f43"/>${archWin(112, 190, "#7a4120", 16, 24)}${archWin(140, 190, "#7a4120", 16, 24)}${archWin(168, 190, "#7a4120", 16, 24)}
        <rect x="104" y="226" width="88" height="5" fill="#f7d774"/>${archWin(136, 248, "#7a4120", 24, 52)}
        <rect x="212" y="206" width="56" height="94" fill="#d99a5b"/><rect x="208" y="200" width="64" height="8" fill="#c47f43"/>
        <rect x="302" y="200" width="10" height="100" fill="#7a4a2a"/><circle cx="307" cy="176" r="40" fill="#2e8b57"/><circle cx="280" cy="198" r="26" fill="#2e8b57"/><circle cx="334" cy="198" r="26" fill="#2e8b57"/>`) +
      ly(-12, 1, `<path d="M0 232q50-14 100 0t100 0t100 0t100 0V300H0z" fill="#f7c81e"/>
        <path d="M0 254q50-12 100 0t100 0t100 0t100 0V300H0z" fill="#e3a80a"/>
        <path d="M0 276q50-10 100 0t100 0t100 0t100 0V300H0z" fill="#8fb33a"/>
        ${rep(24, (i) => `<circle cx="${8 + i * 17}" cy="${240 + (i % 3) * 6}" r="3" fill="#fff3a6"/>`)}`) +
      ly(22, 2, `<path d="M60 300l4-70q-2-10-14-18l4-3q10 6 14 14q6-12 18-16l2 4q-12 6-14 22l-2 67z" fill="#6b3b1f"/>
        <ellipse cx="62" cy="212" rx="54" ry="14" fill="#0b7a57"/><ellipse cx="78" cy="198" rx="36" ry="11" fill="#13865f"/><ellipse cx="44" cy="222" rx="30" ry="9" fill="#13865f"/>
        <path d="M306 300q-20-6-18-28q2-16 22-18h10q20 2 22 18q2 22-18 28z" fill="#b5532c"/><rect x="306" y="248" width="26" height="8" rx="3" fill="#8f3c1c"/>
        <path d="M309 270h28M307 280h30" stroke="#f7d774" stroke-width="2"/>
        <path d="M352 300q-14-4-13-20q1-12 15-13h7q14 1 15 13q1 16-13 20z" fill="#c76a3a"/><rect x="352" y="263" width="18" height="6" rx="2" fill="#8f3c1c"/>`) +
      fg(`<rect y="286" width="400" height="14" fill="#8a4b2a"/>${rep(40, (i) => `<circle cx="${5 + i * 10}" cy="293" r="1.8" fill="#f7d774"/>`)}`)),

    charminar: () => scene("Pop-up paper scene: the Charminar in Hyderabad under the moon",
      bg(`<rect width="400" height="300" fill="#2b2766"/><circle cx="322" cy="60" r="26" fill="#fff3d6"/><circle cx="334" cy="52" r="24" fill="#2b2766"/>
        ${[[30, 40], [80, 22], [130, 60], [170, 30], [240, 46], [270, 18], [60, 100], [370, 110], [210, 90], [110, 120], [380, 30]].map((p, i) => `<circle class="tw" style="--d:${i * .3}s" cx="${p[0]}" cy="${p[1]}" r="${i % 3 ? 1.8 : 2.6}" fill="#f7d774"/>`).join("")}
        <path d="M0 26Q200 92 400 26" fill="none" stroke="#f7d774" stroke-width="1.2" opacity=".7"/>${rep(13, (i) => { const t = (i + .5) / 13; const x = 400 * t; const y = 26 + 132 * t * (1 - t); return `<circle cx="${x.toFixed(1)}" cy="${(y + 4).toFixed(1)}" r="3.2" fill="${i % 2 ? "#ff8fab" : "#ffd166"}"/>`; })}`) +
      ly(-40, 0, `<rect x="0" y="220" width="46" height="80" fill="#463c8c"/><rect x="50" y="198" width="34" height="102" fill="#3f3580"/><path d="M84 300V214q30-44 60 0V300z" fill="#463c8c"/>
        <rect x="292" y="206" width="40" height="94" fill="#3f3580"/><rect x="336" y="226" width="64" height="74" fill="#463c8c"/><rect x="250" y="236" width="40" height="64" fill="#463c8c"/>
        ${[[58, 210], [66, 230], [300, 220], [316, 240], [346, 240], [372, 256]].map((p) => `<rect x="${p[0]}" y="${p[1]}" width="5" height="7" fill="#f7d774" opacity=".8"/>`).join("")}`) +
      ly(-14, 1, `<rect x="134" y="150" width="132" height="150" fill="#ecd8b2"/><rect x="134" y="138" width="132" height="24" fill="#dcc59c"/>
        ${rep(9, (i) => archWin(140 + i * 14, 144, "#463c8c", 8, 14))}<path d="M178 138q22-30 44 0z" fill="#dcc59c"/>
        <path d="M164 300V232q36-64 72 0V300z" fill="#2b2766"/><path d="M164 232q36-64 72 0" fill="none" stroke="#c9a46a" stroke-width="5"/>
        <circle cx="200" cy="180" r="8" fill="#fff8e6" stroke="#c9a46a" stroke-width="2.5"/><path d="M200 175v5h4" stroke="#463c8c" stroke-width="1.6" fill="none"/>
        ${[112, 266].map((x) => `<rect x="${x}" y="88" width="22" height="212" fill="#f4e4c6"/><rect x="${x - 6}" y="150" width="34" height="7" fill="#c9a46a"/><rect x="${x - 5}" y="110" width="32" height="6" fill="#c9a46a"/><rect x="${x - 6}" y="200" width="34" height="7" fill="#c9a46a"/>
          <path d="M${x} 90q11-32 22 0z" fill="#dcc59c"/><rect x="${x + 10}" y="58" width="2.4" height="16" fill="#c9a46a"/>${archWin(x + 6, 124, "#463c8c", 10, 16)}${archWin(x + 6, 168, "#463c8c", 10, 16)}`).join("")}`) +
      ly(20, 2, `<rect x="0" y="244" width="92" height="56" fill="#9c1652"/>${rep(6, (i) => `<rect x="${i * 15.3}" y="232" width="15.3" height="16" fill="${i % 2 ? "#f7b32b" : "#ff6f91"}"/>`)}
        <rect x="308" y="244" width="92" height="56" fill="#0b7a57"/>${rep(6, (i) => `<rect x="${308 + i * 15.3}" y="232" width="15.3" height="16" fill="${i % 2 ? "#f7b32b" : "#ff6f91"}"/>`)}
        ${rep(5, (i) => `<circle cx="${14 + i * 16}" cy="266" r="6" fill="none" stroke="${["#f7d774", "#ff8fab", "#7ee0b8", "#ffd166", "#c3b6ff"][i]}" stroke-width="2.4"/>`)}
        ${rep(5, (i) => `<circle cx="${322 + i * 16}" cy="270" r="5" fill="${["#f7d774", "#ff8fab", "#fff3d6", "#ffd166", "#ff8fab"][i]}"/>`)}`) +
      fg(`<rect y="288" width="400" height="12" fill="#3d3480"/>`)),

    ride: () => scene("Pop-up paper scene: a weekend cycle ride past Hussain Sagar lake",
      bg(`<rect width="400" height="300" fill="#d4eef3"/><circle cx="64" cy="62" r="34" fill="#ffe8a3"/><circle cx="64" cy="62" r="24" fill="#ffd166"/>
        <path d="M250 60q10-18 28-10q8-14 26-6q18-2 18 16h-72z" fill="#fff"/><path d="M130 40q6-10 18-6q6-8 16-2q12 0 12 8h-46z" fill="#fff"/>`) +
      ly(-36, 0, `<path d="M0 210q60-50 120-20q50-40 110-6q60-46 170 6V300H0z" fill="#9bc7a8"/>
        <rect x="0" y="200" width="400" height="70" fill="#5bb0c4"/>${rep(8, (i) => `<path d="M${20 + i * 48} ${222 + (i % 2) * 18}h22" stroke="#d4eef3" stroke-width="2.5" stroke-linecap="round"/>`)}
        <rect x="186" y="186" width="28" height="16" fill="#e9e2d0"/><path d="M192 188q-3-44 8-58q11 14 8 58z" fill="#f6f0e2"/><circle cx="200" cy="124" r="8" fill="#f6f0e2"/>`) +
      ly(-8, 1, `${[30, 110, 300, 372].map((x, i) => `<rect x="${x - 3}" y="200" width="6" height="64" fill="#6b3b1f"/><circle cx="${x}" cy="${190 - (i % 2) * 8}" r="${24 + (i % 2) * 4}" fill="${i % 2 ? "#13865f" : "#0b7a57"}"/>`).join("")}
        <rect x="200" y="214" width="4" height="50" fill="#3a2a24"/><circle cx="202" cy="212" r="6" fill="#ffd166"/>`) +
      fg(`<rect y="262" width="400" height="38" fill="#6b5a4e"/>${rep(10, (i) => `<rect x="${10 + i * 42}" y="279" width="22" height="4" rx="2" fill="#f3e9d2"/>`)}`),
      `<div class="bike" aria-hidden="true"><svg viewBox="0 0 160 100" focusable="false">
        <g class="wh"><circle cx="28" cy="78" r="18" fill="none" stroke="#3a2a24" stroke-width="4"/><path d="M28 60v36M10 78h36M15 65l26 26M41 65l-26 26" stroke="#3a2a24" stroke-width="1.4"/></g>
        <g class="wh"><circle cx="132" cy="78" r="18" fill="none" stroke="#3a2a24" stroke-width="4"/><path d="M132 60v36M114 78h36M119 65l26 26M145 65l-26 26" stroke="#3a2a24" stroke-width="1.4"/></g>
        <path d="M28 78L60 50H100L132 78M60 50L78 78L100 50M78 78H28M122 38L132 78" fill="none" stroke="#c2185b" stroke-width="4" stroke-linejoin="round"/>
        <path d="M116 38h12" stroke="#3a2a24" stroke-width="4" stroke-linecap="round"/><path d="M52 46h14M92 46h14" stroke="#3a2a24" stroke-width="5" stroke-linecap="round"/>
        <path d="M60 44L66 16L78 18L74 46z" fill="#f08c00"/><circle cx="70" cy="9" r="7" fill="#b97a55"/><path d="M63 7q7-9 14 0" fill="#2a1a14"/>
        <path d="M68 24L98 40" stroke="#f08c00" stroke-width="5" stroke-linecap="round"/><path d="M64 44L78 74" stroke="#3e4a7d" stroke-width="6" stroke-linecap="round"/>
        <path d="M98 44L104 18L116 20L112 46z" fill="#d6336c"/><circle cx="108" cy="11" r="7" fill="#c48b66"/><circle cx="102" cy="7" r="4.5" fill="#2a1a14"/><path d="M101 9q7-10 14 0" fill="#2a1a14"/>
        <path d="M106 24L122 38" stroke="#d6336c" stroke-width="5" stroke-linecap="round"/><path d="M102 44L84 76" stroke="#0b7a57" stroke-width="6" stroke-linecap="round"/>
        <path d="M100 22Q80 22 66 36Q84 30 98 32z" fill="#0b7a57" opacity=".9"/>
      </svg></div>`),

    seattle: () => scene("Pop-up paper scene: Seattle's Space Needle with Mount Rainier behind",
      bg(`<rect width="400" height="300" fill="#ffd9b8"/><rect width="400" height="70" fill="#f7b2a8"/><rect y="70" width="400" height="46" fill="#fcc6ae"/><circle cx="74" cy="132" r="40" fill="#f7a531"/><path d="M250 46q8-14 22-8q8-12 22-4q14 0 14 12h-58z" fill="#fff4ec"/>`) +
      ly(-46, 0, `<path d="M0 262Q80 180 140 110Q180 70 205 66Q232 68 262 108Q330 190 400 262V300H0z" fill="#8e9fc9"/>
        <path d="M140 110Q180 70 205 66Q232 68 262 108L248 126L232 112L218 128L204 110L188 128L172 114L156 128Z" fill="#fffaf2"/>`) +
      ly(-16, 1, `${[[20, 214, 30], [54, 192, 26], [84, 222, 34], [122, 182, 22], [148, 206, 36], [188, 226, 30], [222, 196, 28], [340, 210, 30], [372, 228, 28]].map((b) => `<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${300 - b[1]}" fill="#3e4a7d"/>${rep(3, (k) => `<rect x="${b[0] + 6}" y="${b[1] + 10 + k * 16}" width="5" height="7" fill="#f7d774" opacity=".85"/>`)}`).join("")}
        <path d="M284 300Q298 180 297 96H303Q302 180 316 300Z" fill="#f3efe6"/><path d="M290 240h20M294 180h12" stroke="#c9b9a0" stroke-width="3"/>
        <path d="M264 88H336L322 98H278Z" fill="#f3efe6"/><path d="M271 77H329L336 88H264Z" fill="#e07a5f"/><rect x="289" y="64" width="22" height="13" fill="#f3efe6"/><rect x="299" y="22" width="2.4" height="42" fill="#f3efe6"/>`) +
      ly(22, 2, `${[18, 50, 352, 384].map((x, i) => `<path d="M${x} 196l18 30h-9l15 26h-10l14 26H${x - 28}l14-26h-10l15-26h-9z" fill="${i % 2 ? "#0f7a55" : "#075c42"}"/>`).join("")}
        <rect x="70" y="262" width="270" height="26" fill="#2f6f8f"/><path d="M150 266h76l-9 14h-58z" fill="#fff"/><rect x="164" y="256" width="44" height="10" fill="#0f7a55"/><rect x="180" y="248" width="8" height="8" fill="#fff"/>`) +
      fg(`<rect y="288" width="400" height="12" fill="#24566e"/>`)),

    mandap: () => scene(`Pop-up paper scene: the wedding mandap with the sacred fire`,
      bg(`<rect width="400" height="300" fill="#8d1440"/>${rep(8, (i) => `<path d="M${i * 50} 0q25 44 50 0z" fill="${i % 2 ? "#f08c00" : "#c2185b"}"/>`)}
        ${[18, 52, 348, 382].map((x) => rep(15, (k) => `<circle cx="${x}" cy="${40 + k * 15}" r="6.4" fill="${k % 2 ? "#f08c00" : "#f7b32b"}"/>`)).join("")}`) +
      ly(-36, 0, `<rect x="70" y="118" width="260" height="182" fill="#f6e3c1"/>${archWin(92, 150, "#e9c98f", 60, 130)}${archWin(170, 140, "#e9c98f", 60, 140)}${archWin(248, 150, "#e9c98f", 60, 130)}
        ${diamondRow(128, "#c2185b", "#0b7a57").replace(/M(\d+)/g, (m, x) => (+x > 70 && +x < 330) ? m : "M-99")}`) +
      ly(-6, 1, `<path d="M64 134Q200 52 336 134Z" fill="#c2185b"/>${rep(14, (i) => `<circle cx="${72 + i * 19.7}" cy="135" r="7" fill="${i % 2 ? "#f08c00" : "#f7b32b"}"/>`)}
        <path d="M188 96q12-14 24 0v8h-24z" fill="#d4a537"/><circle cx="200" cy="86" r="8" fill="#7a4a2a"/><path d="M192 92q-12-2-16 8M208 92q12-2 16 8M200 90q-4 8-2 12" stroke="#0b7a57" stroke-width="4" fill="none" stroke-linecap="round"/>
        ${[86, 300].map((x) => `<rect x="${x}" y="134" width="14" height="166" fill="#d4a537"/>${rep(5, (k) => `<circle cx="${x + 7}" cy="${160 + k * 30}" r="8" fill="#f08c00"/>`)}`).join("")}
        <path d="M164 300L170 268H230L236 300Z" fill="#9c3d1c"/><path d="M168 284h64" stroke="#7a2a12" stroke-width="2"/>
        <g class="flame"><path d="M200 270q-24-20-5-54q4 18 14 22q8-16 4-30q24 28 6 62z" fill="#f08c00"/><path d="M200 270q-10-12-2-30q4 10 9 12q6 10-7 18z" fill="#f7d774"/></g>
        <path d="M118 300q2-50 10-74h20q8 24 10 74z" fill="#f6e3c1"/><circle cx="138" cy="212" r="10" fill="#b97a55"/><path d="M126 208q12-22 24 0q-4-4-12-4t-12 4z" fill="#f08c00"/><path d="M146 202q8 0 6 10" stroke="#c2185b" stroke-width="3" fill="none"/>
        <path d="M242 300q6-48 18-74h12q12 26 18 74z" fill="#d6336c"/><path d="M246 300q5-40 14-62" stroke="#f7d774" stroke-width="3" fill="none"/><circle cx="266" cy="212" r="10" fill="#c48b66"/>
        <path d="M254 214q12-26 24 0q4 30-4 50q-4-30-8-42q-6 14-10 30q-4-20-2-38z" fill="#9c1652"/>`) +
      ly(24, 2, `${[34, 84, 316, 366].map((x) => `<path d="M${x - 13} 282q13 16 26 0z" fill="#b5532c"/><path class="flame" d="M${x} 280q-5-6 0-14q5 8 0 14z" fill="#f7b32b"/>`).join("")}
        ${[[0, 292], [400, 292]].map((p) => rep(6, (k) => `<circle cx="${p[0] + (p[0] ? -1 : 1) * (8 + k * 9)}" cy="${p[1] - (k % 2) * 6}" r="7" fill="${k % 2 ? "#f08c00" : "#f7b32b"}"/>`)).join("")}`) +
      fg(`<rect y="290" width="400" height="10" fill="#f3d9b1"/>${diamondRow(295, "#c2185b", "#0b7a57")}`))
  };

  // ---------- Interactive pieces ----------
  const flap = (id, what) => `<div class="flapw">
      <img class="flap-photo" src="photos/${esc(id)}-sm.jpg" alt="${esc(altFor(id))}" loading="lazy" width="600" height="450">
      <button class="flap" type="button" aria-expanded="false" aria-label="Lift the flap to see a photo of ${esc(what)}">
        <span class="flap-f" aria-hidden="true"><span class="flap-t">Lift the flap</span><span class="flap-s">♥</span></span><span class="flap-b" aria-hidden="true"></span>
      </button></div>`;

  const RIDE = ["Saturday, 6 am. Helmets on.", "Past the lake, racing the sunrise.", "Badminton at 8, breakfast at 9.", "Same team, every single weekend."];

  const deg = (a) => a * Math.PI / 180;
  const pt = (r, a) => `${(r * Math.sin(deg(a))).toFixed(2)} ${(-r * Math.cos(deg(a))).toFixed(2)}`;
  const lum = (hex) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const STEP = 360 / EV.length;
  const wheelSVG = () => {
    const sect = EV.map((e, i) => {
      const a0 = i * STEP - STEP / 2, a1 = i * STEP + STEP / 2, col = e.colors[1];
      const ink = lum(col) > .3 ? "#2a1410" : "#fff";
      return `<path d="M0 0L${pt(92, a0)}A92 92 0 0 1 ${pt(92, a1)}Z" fill="${esc(col)}" stroke="#fff6e6" stroke-width="1.5"/>
        <g transform="rotate(${i * STEP})"><text y="-66" text-anchor="middle" font-size="19">${e.icon}</text>
        <text y="-47" text-anchor="middle" font-size="9.5" font-family="Cinzel, serif" font-weight="700" fill="${ink}">${esc(e.name)}</text>
        <text y="-35" text-anchor="middle" font-size="10" font-family="'Tiro Devanagari Hindi', serif" fill="${ink}">${esc(e.hindi)}</text></g>`;
    }).join("");
    return `<svg viewBox="-100 -100 200 200" aria-hidden="true" focusable="false"><circle r="99" fill="#f5e6c8" stroke="#c99a2e" stroke-width="2"/>
      ${rep(36, (i) => `<circle cx="${pt(96, i * 10).split(" ")[0]}" cy="${pt(96, i * 10).split(" ")[1]}" r="2.2" fill="#c99a2e"/>`)}${sect}</svg>`;
  };
  const plateSVG = () => {
    const h = STEP / 2 * .8;
    const win = `M${pt(28, -h)}L${pt(84, -h)}A84 84 0 0 1 ${pt(84, h)}L${pt(28, h)}A28 28 0 0 0 ${pt(28, -h)}Z`;
    return `<svg viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
      <path fill-rule="evenodd" d="M-80 0A80 80 0 1 0 80 0A80 80 0 1 0 -80 0Z${win}" fill="#7a1238"/>
      <path fill="none" stroke="#f7b32b" stroke-width="1.6" stroke-dasharray="4 3" d="M-72 0A72 72 0 1 0 72 0A72 72 0 1 0 -72 0"/>
      <path fill="none" stroke="#f7b32b" stroke-width="2.5" d="${win}"/>
      ${rep(12, (i) => i === 0 || i === 11 || i === 1 ? "" : `<path transform="rotate(${i * 30}) translate(0 -58)" d="M0 -7l7 7-7 7-7-7z" fill="${i % 2 ? "#f08c00" : "#13865f"}"/><circle transform="rotate(${i * 30}) translate(0 -58)" r="2" fill="#ffe08a"/>`)}
      <text y="40" text-anchor="middle" font-family="Kalam, cursive" font-size="12" fill="#ffe8c2">spin me</text>
      <circle r="13" fill="#d4a537" stroke="#8a6416" stroke-width="2"/><circle r="4" fill="#8a6416"/></svg>`;
  };

  // ---------- Pages ----------
  const P = [];
  const page = (label, html, cls) => P.push({ label, html, cls: cls || "" });
  const head = (kicker, title, hi) => `<p class="kick">${kicker}</p><h2 class="pg-h">${title}</h2>${hi ? `<p class="pg-hi" lang="hi">${esc(hi)}</p>` : ""}`;
  const toc = [];
  const mark = (label) => toc.push({ label, p: P.length });

  // 0 Dedication + contents
  page("Before we begin", `${head("Before we begin", "For you, with love", "सादर आमंत्रण")}
    <p class="tale">This little book is for our families and friends, who are already part of every page.</p>
    <nav class="toc" aria-label="Chapters"><p class="toc-h">Contents</p><ol id="pb-toc"></ol></nav>
    <ul class="howto"><li><span aria-hidden="true">❮ ❯</span> Turn pages with the buttons, arrow keys or a swipe</li><li><span aria-hidden="true">✋</span> Pull the tabs, lift the flaps, spin the wheel</li></ul>`, "pg-ded");
  // 1 Title
  page("Title page", `<p class="kick c">The story of</p><div class="tp-logo">${window.MSLogo({ labels: false, animate: !reduce })}</div>
    <h2 class="tp-names">${esc(C.groomFull)} <span>&amp;</span> ${esc(C.brideFull)}</h2>
    <p class="tp-sub">are getting married</p><p class="tp-date">${esc(C.dateText)}</p><p class="tp-venue">${esc(C.venueName)}</p>
    <p class="tp-cd"><span class="sr-only">Time until the wedding: </span><span id="pb-cd">…</span></p><p class="pg-hi c" lang="hi">शुभ विवाह</p>`, "pg-title");
  // 2-3 hometowns
  mark("Two hometowns");
  page(C.groomHome, `${head("Chapter one", `A boy from ${esc(C.groomHome.split(",")[0])}`)}${ART.patiala()}
    <p class="tale cap">In ${esc(C.groomHome)}, city of royal forts, phulkari and big-hearted dinners, grew up ${esc(C.groom)}: a Punjabi munda with a paintbrush in one hand and a badminton racket in the other.</p>`);
  page(C.brideHome, `${head("Chapter one, part two", `A girl from ${esc(C.brideHome.split(",")[0])}`)}${ART.dadri()}
    <p class="tale cap">Not far away, in ${esc(C.brideHome)}, among golden mustard fields and Haryanvi folk songs, grew up ${esc(C.bride)}: a Haryanvi chhori with a ready smile and an even quicker mind.</p>`);
  // story chapters
  const sceneFor = ["charminar", "ride", "seattle", "mandap"];
  C.story.forEach((s, i) => {
    if (i === 0) mark(s.place);
    if (i === 2) mark(s.place);
    page(s.place, `${head(`${esc(s.season)} · ${esc(s.place)}`, esc(s.title))}<p class="tale cap">${esc(s.text)}</p>${flap(s.photo, s.title)}`, "pg-story");
    const art = sceneFor[i] || "patiala";
    if (art === "ride") {
      page(s.place, `${head("Pull the tab", "Weekend riders")}<div class="ride no-swipe" style="--p:0">${ART.ride()}
        <div class="slot"><span class="slot-cut" aria-hidden="true"></span>
          <span class="tab" role="slider" tabindex="0" aria-label="Pull tab: ride the bicycle" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="${esc(RIDE[0])}"><span aria-hidden="true">PULL ➜</span></span></div>
        <p class="bubble" aria-live="polite">${esc(RIDE[0])}</p></div>`, "pg-ride");
    } else if (art === "mandap") {
      mark("The wedding");
      page(C.venueName, `${head("And now…", "The mandap awaits")}${ART.mandap()}
        <p class="tale c small"><strong>${esc(C.dateText)}</strong><br>${esc(C.venueName)}<br><span class="addr">${esc(C.venueAddress)}</span></p>
        <p class="c"><a class="pbtn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(C.venueName + " " + C.venueAddress)}">Get directions <span class="sr-only">(opens in a new tab)</span></a></p>`);
    } else {
      const cap = art === "charminar" ? "Where two paths crossed." : art === "seattle" ? "Rain, mountains and a home for two." : "";
      page(s.place, `${head(esc(s.place), esc(cap))}${ART[art]()}<p class="tale c small">${art === "charminar" ? "Biryani, Irani chai and a campus full of code: the city where it all began." : "Mount Rainier on clear days, ferry rides, and plenty of coffee."}</p>`);
    }
  });
  // events
  mark("The celebrations");
  page("The celebrations", `${head("Spin the wheel", "The celebrations")}
    <div class="volv no-swipe"><div class="disc" style="--rot:0deg">${wheelSVG()}</div><div class="plate">${plateSVG()}</div>
      <span class="volv-hit" role="slider" tabindex="0" aria-label="Event wheel. Use arrow keys or drag to spin" aria-valuemin="1" aria-valuemax="${EV.length}" aria-valuenow="1" aria-valuetext="${esc(EV[0].name)}"></span></div>
    <div class="volv-btns"><button type="button" class="pbtn ghost" data-spin="-1" aria-label="Previous event">❮</button><button type="button" class="pbtn ghost" data-spin="1" aria-label="Next event">❯</button></div>
    <div class="evc" aria-live="polite"></div>`, "pg-wheel");
  const cal = FX.calendarLinks(C);
  page("Programme", `${head("Two days", "The programme")}
    ${C.events.map((d) => `<h3 class="day">${esc(d.day)}</h3><ul class="prog">${d.items.map((e) => `<li><button type="button" class="prog-b" data-ev="${esc(e.id)}"><span class="pi" aria-hidden="true">${e.icon}</span><span class="pn">${esc(e.name)} <span lang="hi">${esc(e.hindi)}</span></span><span class="pt">${esc(e.time)}</span></button></li>`).join("")}</ul>`).join("")}
    <div class="cal"><a class="pbtn" target="_blank" rel="noopener" href="${cal.google}">Google Calendar <span class="sr-only">(opens in a new tab)</span></a><button type="button" class="pbtn ghost" id="pb-ics">Apple / Outlook</button></div>`, "pg-prog");
  // travel + pocket
  page("Getting there", `${head("Getting there", "The road to the resort")}
    <p class="tale c small"><strong>${esc(C.venueName)}</strong><br>${esc(C.venueAddress)}</p>
    <ul class="notes">${C.travel.map((t, i) => `<li class="note" style="--t:${i % 2 ? 1.5 : -1.5}deg"><span class="ni" aria-hidden="true">${t.icon}</span><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></li>`).join("")}</ul>`, "pg-travel");
  mark("Photos");
  const POCKET = C.gallery.slice(0, 7);
  page("Photos", `${head("A pocket of memories", "Pull out a card")}
    <div class="pocket no-swipe"><div class="cards">${POCKET.map((g, i) => `<button type="button" class="pcard" data-i="${i}" style="--r:${(i - 3) * 7}deg;--x:${(i - 3) * 13}%" aria-label="Pull out photo: ${esc(g.alt)}"><img src="photos/${esc(g.id)}-sm.jpg" alt="" loading="lazy" width="600" height="800"></button>`).join("")}</div>
      <div class="pocket-f" aria-hidden="true"><span>${C.gallery.length} memories inside</span></div></div>
    <p class="c small hint">Tap a card to pull it out. Use ❮ ❯ to flip through all of them.</p>`, "pg-pocket");
  // invite + rsvp
  mark("RSVP");
  page("You are invited", `${head("With the blessings of our families", "You are invited", "आपका स्वागत है")}
    <p class="tale cap">${esc(C.groom)} and ${esc(C.bride)} would love you by their side as this story turns its happiest page, on ${esc(C.dateText)} at ${esc(C.venueName)}.</p>
    <p class="c rsvpby">Kindly reply by <strong>${esc(C.rsvpBy)}</strong></p>
    <h3 class="tags-h">Lovetags for your photos</h3>
    <ul class="tags">${C.lovetags.map((t, i) => `<li><button type="button" class="tag" data-i="${i}" aria-pressed="false" style="--sw:${i % 2 ? 2 : -2}deg">${esc(t.tag)}</button></li>`).join("")}</ul>
    <p class="tag-why" aria-live="polite">Tap a tag to read its story.</p>`, "pg-invite");
  page("RSVP", `${head("The last page is yours", "Will you come?")}
    <div class="rcard no-swipe"><div class="hearts" aria-hidden="true"></div><div id="pb-rsvp"></div></div>`, "pg-rsvp");

  // ---------- Build DOM ----------
  const stage = $("#pb-stage");
  const spreads = [];
  for (let i = 0; i < P.length; i += 2) spreads.push([i, i + 1]);
  const pageHTML = (p, i) => `<article class="page pg-${i % 2 ? "r" : "l"} ${p.cls}" data-i="${i}" tabindex="-1" aria-label="Page ${i + 1} of ${P.length}: ${esc(p.label)}" hidden>
    <div class="pg-in">${p.html}</div><span class="pg-num" aria-hidden="true">${i + 1}</span></article>`;
  stage.innerHTML = `<div class="book closed" id="pb-book">
      <div class="spreads">${spreads.map((s, k) => `<div class="spread" data-s="${k}">${s.map((i) => pageHTML(P[i], i)).join("")}</div>`).join("")}</div>
      <div class="leaf cover" id="pb-cover" data-slot="r">
        <div class="face front cv">
          <div class="cv-border" aria-hidden="true"></div>
          <svg class="cv-med" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">${rep(8, (i) => `<path transform="rotate(${i * 45})" d="M0 -92L14 -50L0 -30L-14 -50Z" fill="${i % 2 ? "#f08c00" : "#e8b04a"}"/>`)}${rep(16, (i) => `<circle transform="rotate(${i * 22.5}) translate(0 -26)" r="3" fill="#ffe08a"/>`)}<circle r="22" fill="none" stroke="#e8b04a" stroke-width="2"/></svg>
          <p class="cv-kick">A pop-up storybook</p>
          <h2 class="cv-title"><span class="cv-n">${esc(C.groom)} <span class="amp">&amp;</span> ${esc(C.bride)}</span> <span class="cv-sub">· A Love Story</span></h2>
          <p class="cv-hi" lang="hi">एक प्रेम कहानी</p>
          <p class="cv-date">${esc(C.dateText)}</p>
          <button type="button" class="cv-open" id="pb-open">Open the book <span aria-hidden="true">❯</span></button>
        </div>
        <div class="face back" aria-hidden="true"></div>
      </div>
      <div class="leaf turner" id="pb-leaf" aria-hidden="true" hidden><div class="face front"></div><div class="face back"></div></div>
      <button type="button" class="curl curl-n" tabindex="-1" aria-hidden="true"></button>
      <button type="button" class="curl curl-p" tabindex="-1" aria-hidden="true"></button>
    </div>`;

  const book = $("#pb-book"), cover = $("#pb-cover"), leaf = $("#pb-leaf");
  const pages = $$(".page", book);
  const spreadEls = $$(".spread", book);
  const ind = $("#pb-ind"), prevB = $("#pb-prev"), nextB = $("#pb-next"), flatB = $("#pb-flat"), closeB = $("#pb-close");
  $("#pb-brand-t").textContent = `${C.groom} & ${C.bride} · A Love Story`;
  $("#pb-toc").innerHTML = toc.map((t) => `<li><button type="button" class="toc-b" data-p="${t.p}"><span>${esc(t.label)}</span><span class="dots" aria-hidden="true"></span><span class="tn">${t.p + 1}</span></button></li>`).join("");

  // ---------- Book engine ----------
  const mqSingle = matchMedia("(max-width: 760px)");
  const params = new URLSearchParams(location.search);
  let single = mqSingle.matches, flat = false, closed = true, busy = false, v = 0;
  const nViews = () => (single ? P.length : P.length / 2);
  const viewOf = (p) => (single ? p : Math.floor(p / 2));
  const viewPages = (x) => (single ? [pages[x]] : [pages[2 * x], pages[2 * x + 1]]);
  const home = (pg) => { const sp = spreadEls[Math.floor(+pg.dataset.i / 2)]; if (+pg.dataset.i % 2) sp.appendChild(pg); else sp.insertBefore(pg, sp.firstChild); };
  const show = (pg, slot) => { home(pg); pg.dataset.slot = slot; pg.hidden = false; };
  const hideAll = () => pages.forEach((pg) => { home(pg); pg.hidden = true; pg.classList.remove("open"); });
  const openPops = (list) => requestAnimationFrame(() => requestAnimationFrame(() => list.forEach((pg) => pg.classList.add("open"))));

  function render() {
    cover.getAnimations().forEach((a) => a.cancel());
    leaf.hidden = true;
    book.classList.toggle("single", single);
    if (flat) {
      pages.forEach((pg) => { home(pg); pg.hidden = false; pg.removeAttribute("data-slot"); pg.classList.add("open"); });
      cover.hidden = false; book.classList.remove("closed");
    } else {
      hideAll();
      cover.hidden = !closed; book.classList.toggle("closed", closed);
      cover.dataset.slot = single ? "s" : "r";
      if (!closed) {
        const vp = viewPages(v);
        vp.forEach((pg, k) => show(pg, single ? "s" : k ? "r" : "l"));
        openPops(vp);
      }
    }
    status();
  }

  function status() {
    document.body.classList.toggle("is-flat", flat);
    flatB.setAttribute("aria-pressed", String(flat));
    flatB.textContent = flat ? "Read as a book" : "Read as pages";
    closeB.hidden = flat || closed;
    if (flat) { ind.textContent = ""; syncTimers(); return; }
    if (closed) {
      ind.textContent = "The book is closed. Open it to begin.";
      prevB.disabled = true; nextB.disabled = false; nextB.setAttribute("aria-label", "Open the book");
    } else {
      const vp = viewPages(v);
      const nums = vp.map((pg) => +pg.dataset.i + 1);
      ind.textContent = `${nums.length > 1 ? "Pages " + nums.join("–") : "Page " + nums[0]} of ${P.length} · ${P[+vp[vp.length - 1].dataset.i].label}`;
      prevB.disabled = false; prevB.setAttribute("aria-label", v === 0 ? "Close the book" : "Previous page");
      nextB.disabled = v >= nViews() - 1; nextB.setAttribute("aria-label", "Next page");
    }
    book.classList.toggle("busy", busy);
    syncTimers();
  }

  const EASE = "cubic-bezier(.45,.05,.3,1)";
  const flip = (el, from, to, ms, fade) => {
    el.getAnimations().forEach((a) => a.cancel());
    if (reduce) return Promise.resolve();
    const kf = [{ transform: `rotateY(${from}deg)`, opacity: fade === "in" ? 0 : 1 }, { transform: `rotateY(${(from + to) / 2}deg)`, opacity: 1, offset: .5 }, { transform: `rotateY(${to}deg)`, opacity: fade === "out" ? 0 : 1 }];
    return el.animate(kf, { duration: ms, easing: EASE, fill: "forwards" }).finished.catch(() => {});
  };
  const fold = (list) => { list.forEach((pg) => pg.classList.remove("open")); return wait(list.some((pg) => pg.querySelector(".pop, .hearts.up")) ? 340 : 60); };
  const lostFocus = () => { const a = document.activeElement; return !a || a === document.body || !!a.closest(".page, .cover"); };

  async function turn(t) {
    if (busy || flat || closed || t === v || t < 0 || t >= nViews()) return;
    busy = true; status();
    const refocus = lostFocus();
    const out = viewPages(v);
    await fold(out);
    const front = $(".front", leaf), back = $(".back", leaf);
    leaf.classList.toggle("blank-back", single && t > v);
    leaf.classList.toggle("blank-front", false);
    let from = 0, to = -180, fade;
    if (!single && t > v) {
      const [L, R] = out, [NL, NR] = viewPages(t);
      show(L, "l"); show(NR, "r"); front.appendChild(R); back.appendChild(NL); R.hidden = NL.hidden = false;
      leaf.dataset.slot = "r";
    } else if (!single) {
      const [L, R] = out, [PL, PR] = viewPages(t);
      show(PL, "l"); show(R, "r"); front.appendChild(L); back.appendChild(PR); L.hidden = PR.hidden = false;
      leaf.dataset.slot = "l"; to = 180;
    } else if (t > v) {
      show(pages[t], "s"); front.appendChild(out[0]); out[0].hidden = false; leaf.dataset.slot = "s"; fade = "out";
    } else {
      show(out[0], "s"); front.appendChild(pages[t]); pages[t].hidden = false; leaf.dataset.slot = "s"; from = -180; to = 0; fade = "in";
    }
    leaf.hidden = false; leaf.classList.add("turning");
    await flip(leaf, from, to, single ? 760 : 920, fade);
    leaf.classList.remove("turning"); leaf.hidden = true; leaf.getAnimations().forEach((a) => a.cancel());
    v = t; busy = false; render();
    if (refocus) viewPages(v)[0].focus({ preventScroll: true });
  }

  async function openBook() {
    if (busy || !closed || flat) return;
    busy = true;
    const first = viewPages(0);
    v = 0; closed = false; status(); busy = true;
    const back = $(".back", cover);
    if (single) { show(first[0], "s"); }
    else { show(first[1], "r"); back.appendChild(first[0]); first[0].hidden = false; }
    book.classList.remove("closed");
    await flip(cover, 0, -180, 1100, single ? "out" : undefined);
    busy = false; render();
    viewPages(0)[0].focus({ preventScroll: true });
  }

  async function closeBook() {
    if (busy || closed || flat) return;
    if (v !== 0) { await turn(0); }
    busy = true;
    const first = viewPages(0);
    await fold(first);
    cover.hidden = false;
    if (single) show(first[0], "s");
    else { show(first[1], "r"); $(".back", cover).appendChild(first[0]); first[0].hidden = false; }
    book.classList.add("closed");
    await flip(cover, -180, 0, 1000, single ? "in" : undefined);
    closed = true; busy = false; render();
    $("#pb-open").focus({ preventScroll: true });
  }

  const next = () => (closed ? openBook() : turn(v + 1));
  const prev = () => (closed ? null : v === 0 ? closeBook() : turn(v - 1));
  const goPage = (p) => {
    if (flat) { pages[p].scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); pages[p].focus({ preventScroll: true }); return; }
    turn(viewOf(p));
  };

  function setFlat(on) {
    flat = on;
    if (!on) { closed = false; v = Math.min(v, nViews() - 1); }
    render();
    if (on) window.scrollTo(0, 0);
  }

  nextB.addEventListener("click", next);
  prevB.addEventListener("click", prev);
  closeB.addEventListener("click", closeBook);
  flatB.addEventListener("click", () => setFlat(!flat));
  $("#pb-open").addEventListener("click", openBook);
  $(".cv", cover).addEventListener("click", (e) => { if (!e.target.closest("button") && !flat) openBook(); });
  $(".curl-n", book).addEventListener("click", next);
  $(".curl-p", book).addEventListener("click", prev);
  stage.addEventListener("click", (e) => { const b = e.target.closest(".toc-b"); if (b) goPage(+b.dataset.p); });

  mqSingle.addEventListener("change", () => {
    const firstP = closed ? 0 : +viewPages(v)[0].dataset.i;
    single = mqSingle.matches; v = viewOf(firstP);
    if (!busy) render();
  });

  document.addEventListener("keydown", (e) => {
    if (flat || $("#pb-lb").open || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest("input, textarea, select, [role=slider], [contenteditable]")) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); next(); }
    else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); prev(); }
  });

  // Swipe (touch) to turn
  let sx = 0, sy = 0, sOk = false;
  stage.addEventListener("touchstart", (e) => {
    const t = e.touches[0]; sx = t.clientX; sy = t.clientY;
    sOk = !flat && e.touches.length === 1 && !e.target.closest(".no-swipe, input, textarea, [role=slider]");
  }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    if (!sOk) return; sOk = false;
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? next : prev)();
  }, { passive: true });

  // Mouse parallax inside pop-up scenes
  if (!reduce && matchMedia("(hover: hover)").matches) {
    stage.addEventListener("pointermove", (e) => {
      const pop = e.target.closest(".page.open .pop"); if (!pop) return;
      const r = pop.getBoundingClientRect();
      pop.style.setProperty("--px", ((e.clientX - r.left) / r.width - .5).toFixed(3));
      pop.style.setProperty("--py", ((e.clientY - r.top) / r.height - .5).toFixed(3));
    });
    stage.addEventListener("pointerout", (e) => { const pop = e.target.closest(".pop"); if (pop && !pop.contains(e.relatedTarget)) { pop.style.setProperty("--px", 0); pop.style.setProperty("--py", 0); } });
  }

  // ---------- Countdown (only while the title page is on show) ----------
  let cdId = null;
  function syncTimers() {
    const on = !document.hidden && !pages[1].hidden && (flat || !closed);
    if (on && !cdId) cdId = FX.countdown(C.weddingStart, (t) => { $("#pb-cd").textContent = `${t.d} days · ${t.h} hrs · ${t.m} min to go`; });
    else if (!on && cdId) { clearInterval(cdId); cdId = null; }
  }
  document.addEventListener("visibilitychange", syncTimers);

  // ---------- Flaps ----------
  stage.addEventListener("click", (e) => {
    const f = e.target.closest(".flap"); if (!f) return;
    const open = f.getAttribute("aria-expanded") !== "true";
    f.setAttribute("aria-expanded", String(open));
    f.setAttribute("aria-label", (open ? "Close the flap over the photo of " : "Lift the flap to see a photo of ") + f.getAttribute("aria-label").replace(/^.* photo of /, ""));
  });

  // ---------- Pull-tab bicycle ----------
  $$(".ride", stage).forEach((ride) => {
    const tab = $(".tab", ride), slot = $(".slot", ride), bubble = $(".bubble", ride);
    let p = 0, msg = 0;
    const set = (x, glide) => {
      p = Math.min(1, Math.max(0, x));
      ride.classList.toggle("glide", !!glide && !reduce);
      ride.style.setProperty("--p", p.toFixed(3));
      tab.setAttribute("aria-valuenow", String(Math.round(p * 100)));
      const m = Math.min(RIDE.length - 1, Math.floor(p * RIDE.length * .999 + (p >= 1 ? 1 : 0)));
      tab.setAttribute("aria-valuetext", RIDE[m]);
      if (m !== msg) { msg = m; bubble.textContent = RIDE[m]; }
      ride.classList.toggle("done", p >= 1);
    };
    let drag = null;
    tab.addEventListener("pointerdown", (e) => {
      e.preventDefault(); tab.setPointerCapture(e.pointerId); tab.focus({ preventScroll: true });
      drag = { x0: e.clientX, p0: p, moved: false };
    });
    tab.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const w = slot.clientWidth - tab.offsetWidth;
      if (Math.abs(e.clientX - drag.x0) > 3) drag.moved = true;
      set(drag.p0 + (e.clientX - drag.x0) / w, false);
    });
    const end = () => { if (drag && !drag.moved) set(p < .5 ? 1 : 0, true); drag = null; };
    tab.addEventListener("pointerup", end);
    tab.addEventListener("pointercancel", () => { drag = null; });
    tab.addEventListener("keydown", (e) => {
      const k = e.key;
      if (k === "ArrowRight" || k === "ArrowUp") set(p + .1, true);
      else if (k === "ArrowLeft" || k === "ArrowDown") set(p - .1, true);
      else if (k === "Home") set(0, true);
      else if (k === "End") set(1, true);
      else if (k === "Enter" || k === " ") set(p < .5 ? 1 : 0, true);
      else return;
      e.preventDefault();
    });
  });

  // ---------- Event wheel (volvelle) ----------
  const volv = $(".volv", stage), disc = $(".disc", volv), hit = $(".volv-hit", volv), evc = $(".pg-wheel .evc", stage);
  let rot = 0, sel = 0;
  const drawEv = () => {
    const e = EV[sel];
    evc.innerHTML = `<p class="evc-day">${esc(e.day)}</p><h3 class="evc-n" style="--c:${esc(e.colors[1])}"><span aria-hidden="true">${e.icon}</span> ${esc(e.name)} <span lang="hi">${esc(e.hindi)}</span></h3>
      <p class="evc-t">${esc(e.time)}</p><p class="evc-d"><span class="sw" style="background:linear-gradient(135deg, ${esc(e.colors[0])}, ${esc(e.colors[1])})" aria-hidden="true"></span>Dress colour: <strong>${esc(e.dress)}</strong></p><p class="evc-note">${esc(e.note)}</p>`;
    hit.setAttribute("aria-valuenow", String(sel + 1));
    hit.setAttribute("aria-valuetext", `${e.name}, ${e.short}, ${e.time}`);
    $$(".prog-b", stage).forEach((b) => b.classList.toggle("on", b.dataset.ev === e.id));
  };
  const spinTo = (i, glide) => {
    const target = ((i % EV.length) + EV.length) % EV.length;
    let r = -target * STEP;
    while (r - rot > 180) r -= 360;
    while (rot - r > 180) r += 360;
    rot = r; sel = target;
    volv.classList.toggle("glide", glide !== false);
    disc.style.setProperty("--rot", rot + "deg");
    drawEv();
  };
  const spinBy = (d) => spinTo(sel + d);
  drawEv();
  $$("[data-spin]", stage).forEach((b) => b.addEventListener("click", () => spinBy(+b.dataset.spin)));
  stage.addEventListener("click", (e) => { const b = e.target.closest(".prog-b"); if (b) spinTo(EV.findIndex((x) => x.id === b.dataset.ev)); });
  hit.addEventListener("keydown", (e) => {
    const k = e.key;
    if (k === "ArrowRight" || k === "ArrowDown") spinBy(1);
    else if (k === "ArrowLeft" || k === "ArrowUp") spinBy(-1);
    else if (k === "Home") spinTo(0);
    else if (k === "End") spinTo(EV.length - 1);
    else return;
    e.preventDefault();
  });
  let wd = null;
  const ang = (e) => { const r = disc.getBoundingClientRect(); return Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180 / Math.PI; };
  hit.addEventListener("pointerdown", (e) => { e.preventDefault(); hit.setPointerCapture(e.pointerId); hit.focus({ preventScroll: true }); wd = { a0: ang(e), r0: rot, moved: false }; volv.classList.remove("glide"); });
  hit.addEventListener("pointermove", (e) => {
    if (!wd) return;
    let d = ang(e) - wd.a0; if (d > 180) d -= 360; if (d < -180) d += 360;
    if (Math.abs(d) > 2) wd.moved = true;
    wd.a0 = ang(e); wd.r0 += d; rot = wd.r0; disc.style.setProperty("--rot", rot + "deg");
  });
  const wEnd = () => {
    if (!wd) return;
    const moved = wd.moved; wd = null;
    if (!moved) return spinBy(1);
    const idx = Math.round(-rot / STEP); spinTo(idx);
  };
  hit.addEventListener("pointerup", wEnd);
  hit.addEventListener("pointercancel", wEnd);
  $("#pb-ics").addEventListener("click", cal.ics);

  // ---------- Photo pocket + lightbox ----------
  const lb = $("#pb-lb"), lbImg = $("#pb-lb-img"), lbCap = $("#pb-lb-cap");
  let li = 0;
  const lbShow = (i) => {
    li = (i + C.gallery.length) % C.gallery.length;
    const g = C.gallery[li];
    lbImg.src = `photos/${g.id}.jpg`; lbImg.alt = g.alt;
    lbCap.textContent = `${g.alt} · ${li + 1} of ${C.gallery.length}`;
  };
  stage.addEventListener("click", (e) => {
    const c = e.target.closest(".pcard"); if (!c) return;
    c.classList.add("pulled");
    setTimeout(() => { lbShow(+c.dataset.i); if (!lb.open) lb.showModal(); }, reduce ? 0 : 420);
  });
  $("#pb-lb-prev").addEventListener("click", () => lbShow(li - 1));
  $("#pb-lb-next").addEventListener("click", () => lbShow(li + 1));
  $("#pb-lb-close").addEventListener("click", () => lb.close());
  lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") lbShow(li + 1); else if (e.key === "ArrowLeft") lbShow(li - 1); });
  lb.addEventListener("close", () => $$(".pcard.pulled", stage).forEach((c) => c.classList.remove("pulled")));

  // ---------- Lovetags ----------
  const why = $(".tag-why", stage);
  stage.addEventListener("click", (e) => {
    const t = e.target.closest(".tag"); if (!t) return;
    $$(".tag", stage).forEach((x) => x.setAttribute("aria-pressed", String(x === t)));
    const lt = C.lovetags[+t.dataset.i];
    why.textContent = `${lt.tag}: ${lt.why}`;
  });

  // ---------- RSVP ----------
  const hearts = $(".hearts", stage);
  hearts.innerHTML = rep(9, (i) => `<svg class="ht" style="--i:${i};--x:${(i - 4) * 11}%;--s:${.7 + (i % 3) * .2}" viewBox="0 0 40 36" focusable="false"><path d="M20 34C8 25 1 18 1 10A9 9 0 0 1 20 6A9 9 0 0 1 39 10C39 18 32 25 20 34Z" fill="${["#d6336c", "#f08c00", "#c2185b", "#e8b04a", "#0b7a57"][i % 5]}" stroke="#fff6e6" stroke-width="1.5"/></svg>`);
  window.MSRsvp.mount($("#pb-rsvp"), {
    source: "popup", submitLabel: "Send with love ♥",
    onSuccess(yes) {
      hearts.classList.remove("up"); void hearts.offsetWidth; hearts.classList.add("up");
      if (yes) FX.confetti({ colors: ["#d6336c", "#c2185b", "#f08c00", "#f7b32b", "#0b7a57", "#e8b04a", "#fff6e6"], count: 200 });
    }
  });

  // ---------- Start ----------
  const startP = parseInt(params.get("p"), 10);
  if (reduce || params.get("flat") === "1") flat = true;
  if (!isNaN(startP) && startP >= 0 && startP < P.length) { closed = false; v = viewOf(startP); }
  render();
})();
