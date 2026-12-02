/* SHAADIFLIX card art: hand-drawn line illustrations in place of emoji.
 *
 * SFArt.icon(id)  -> SVG string, the main drawing for one event or extra.
 * SFArt.bg(id)    -> SVG string, a faint scatter of that event's motifs that
 *                    fills the whole card behind the title.
 * ids: mayra, engagement, haldi, mehndi, sangeet, baraat, jaimala, phere, scratch, dress, team.
 * Unknown ids fall back to a heart. Drawings are cream ink with gold accents,
 * so they sit on any of the card gradients.
 */
(function () {
  "use strict";
  const INK = "#fff6e6", GOLD = "#ffd98a", SOFT = "rgba(255,246,230,.22)";

  // ---------- small parts ----------
  const flower = (cx, cy, r, n = 10) => {
    let s = "";
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, x = cx + Math.cos(a) * r * .62, y = cy + Math.sin(a) * r * .62;
      s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(r * .42).toFixed(1)}" ry="${(r * .26).toFixed(1)}" transform="rotate(${(a * 180 / Math.PI).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
    }
    return s + `<circle cx="${cx}" cy="${cy}" r="${(r * .3).toFixed(1)}" fill="${GOLD}" stroke="none"/>`;
  };
  const leaf = (x, y, rot, l = 18) => `<path d="M0 0 C${l * .3} ${-l * .32} ${l * .75} ${-l * .3} ${l} 0 C${l * .75} ${l * .3} ${l * .3} ${l * .32} 0 0Z M0 0 H${l * .9}" transform="translate(${x} ${y}) rotate(${rot})"/>`;
  const note = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 V-26 L16 -31 V-6"/><ellipse cx="-5" cy="1" rx="6" ry="4.5" fill="${INK}"/><ellipse cx="11" cy="-5" rx="6" ry="4.5" fill="${INK}"/></g>`;
  const spark = (x, y, r = 6) => `<path d="M${x} ${y - r} Q${x + r * .15} ${y - r * .15} ${x + r} ${y} Q${x + r * .15} ${y + r * .15} ${x} ${y + r} Q${x - r * .15} ${y + r * .15} ${x - r} ${y} Q${x - r * .15} ${y - r * .15} ${x} ${y - r}Z" fill="${GOLD}" stroke="none"/>`;
  const heart = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 8 C-14 -2 -12 -16 0 -9 C12 -16 14 -2 0 8Z"/>`;
  const garland = (x0, x1, y, sag, r) => {
    let s = "", n = Math.round((x1 - x0) / (r * 1.7));
    for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, yy = y + Math.sin(Math.PI * t) * sag; s += `<circle cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="${r}" ${i % 3 === 1 ? `fill="${GOLD}" stroke="none"` : ""}/>`; }
    return s;
  };

  // ---------- main drawings (box 120 x 100) ----------
  const ICON = {
    // a thaal of gifts with a chunri over it: mama ji's mayra
    mayra: () => `
      <ellipse cx="60" cy="82" rx="50" ry="10" fill="${SOFT}"/><ellipse cx="60" cy="82" rx="40" ry="6" stroke-dasharray="1 5"/>
      <rect x="26" y="52" width="40" height="26" rx="2" fill="${SOFT}"/><path d="M46 52 V78 M26 64 H66"/>
      <rect x="62" y="60" width="32" height="18" rx="2"/><path d="M78 60 V78" stroke="${GOLD}" stroke-width="3"/>
      <rect x="34" y="30" width="26" height="22" rx="2"/><path d="M47 30 V52"/>
      <path d="M40 30 Q47 18 47 30 Q47 18 54 30" fill="${GOLD}" stroke="none"/>
      <path d="M62 46 C76 30 100 34 106 50 C100 46 90 46 84 58" fill="${GOLD}" stroke="none" opacity=".8"/>
      ${flower(100, 22, 10)}${spark(16, 30, 6)}${spark(110, 70, 4)}${leaf(10, 70, -20, 12)}`,
    // two rings with a diamond, for the engagement
    engagement: () => `
      <circle cx="46" cy="62" r="24"/><circle cx="46" cy="62" r="18" stroke-dasharray="2 5"/>
      <circle cx="76" cy="62" r="24" fill="none" stroke="${GOLD}" stroke-width="5"/>
      <path d="M66 30 L76 20 L86 30 L76 42Z" fill="${SOFT}"/><path d="M66 30 H86 M72 30 L76 42 L80 30"/>
      ${note(18, 22, .6)}${note(104, 18, .5)}${spark(104, 92, 5)}${spark(14, 90, 4)}${spark(96, 12, 4)}`,
    haldi: () => `
      <path d="M22 58 Q60 98 98 58Z" fill="${SOFT}"/><ellipse cx="60" cy="58" rx="38" ry="7"/>
      <path d="M32 57 Q46 42 60 50 Q74 40 88 57" fill="${GOLD}" stroke="none" opacity=".9"/>
      <path d="M78 50 L96 16" /><ellipse cx="97" cy="13" rx="4" ry="6" transform="rotate(28 97 13)" fill="${GOLD}" stroke="none"/>
      ${flower(26, 26, 13)}${flower(54, 16, 9)}${leaf(8, 44, -30)}${leaf(100, 78, 20, 16)}`,
    mehndi: () => `
      <path d="M58 12 C96 16 102 62 74 84 C52 100 26 82 34 62 C42 46 64 52 62 66 C61 74 52 74 50 68"/>
      <path d="M58 20 C86 26 90 60 70 76" stroke-dasharray="1 6"/>
      ${[[66, 40], [74, 54], [70, 66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="${GOLD}" stroke="none"/>`).join("")}
      <path d="M96 18 L112 32 L88 58 Z" fill="${SOFT}"/><path d="M88 58 L84 64"/>
      ${leaf(14, 30, -40)}${leaf(16, 84, 30, 14)}${spark(104, 74, 5)}`,
    sangeet: () => `
      <path d="M26 40 C26 34 94 34 94 40 V72 C94 78 26 78 26 72Z" fill="${SOFT}"/>
      <ellipse cx="26" cy="56" rx="7" ry="16"/><ellipse cx="94" cy="56" rx="7" ry="16" fill="${GOLD}" stroke="none" opacity=".85"/>
      <path d="M33 42 L45 70 L57 42 L69 70 L81 42 L89 64"/>
      <path d="M8 22 L30 40 M112 22 L90 40"/><circle cx="7" cy="21" r="4" fill="${INK}"/><circle cx="113" cy="21" r="4" fill="${INK}"/>
      ${note(48, 22, .8)}${note(76, 16, .6)}${spark(16, 86, 5)}${spark(104, 88, 4)}`,
    baraat: () => `
      <path d="M14 50 Q60 0 106 50" fill="${SOFT}"/>
      <path d="M14 50 q7.7 8 15.3 0 q7.7 8 15.3 0 q7.7 8 15.3 0 q7.7 8 15.3 0 q7.7 8 15.3 0 q7.7 8 15.3 0"/>
      <path d="M60 14 V96 M60 96 q-6 0 -6 -6"/><circle cx="60" cy="10" r="4" fill="${GOLD}" stroke="none"/>
      <path d="M37 50 Q50 20 60 14 Q70 20 83 50" opacity=".6"/>
      ${[[18, 76], [100, 72], [88, 92]].map(([x, y]) => `<g>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M${x} ${y} l${(Math.cos(a * Math.PI / 180) * 8).toFixed(1)} ${(Math.sin(a * Math.PI / 180) * 8).toFixed(1)}"/>`).join("")}</g>`).join("")}`,
    jaimala: () => `
      <g>${garland(8, 58, 18, 54, 5)}</g><g>${garland(62, 112, 18, 54, 5)}</g>
      <path d="M8 18 V10 M58 18 V10 M62 18 V10 M112 18 V10"/>
      ${heart(60, 70, 1.3)}${spark(60, 14, 6)}${leaf(28, 90, 10, 14)}${leaf(92, 90, 170, 14)}`,
    phere: () => `
      <ellipse cx="60" cy="58" rx="54" ry="30" stroke-dasharray="3 7"/>
      <path d="M36 70 H84 L76 90 H44Z" fill="${SOFT}"/><path d="M34 70 H86"/>
      <path d="M60 22 C76 40 80 54 60 68 C40 54 44 40 60 22Z" fill="${GOLD}" stroke="none" opacity=".85"/>
      <path d="M60 36 C68 46 68 56 60 64 C52 56 52 46 60 36Z"/>
      <path d="M44 60 C44 50 48 44 52 40 M76 60 C76 50 72 44 68 40"/>
      ${spark(10, 30, 5)}${spark(110, 34, 5)}${spark(98, 92, 4)}`,
    scratch: () => `
      <path d="M12 26 H108 V44 A8 8 0 0 0 108 60 V78 H12 V60 A8 8 0 0 0 12 44Z" fill="${SOFT}"/>
      <path d="M36 26 V78" stroke-dasharray="2 5"/>
      <path d="M48 52 Q70 38 96 52" stroke-width="8" stroke="${GOLD}" opacity=".75"/>
      <text x="72" y="72" text-anchor="middle" font-family="Bebas Neue, sans-serif" font-size="11" letter-spacing="2" fill="${INK}" stroke="none">ADMIT TWO</text>
      <text x="24" y="58" text-anchor="middle" font-family="Bebas Neue, sans-serif" font-size="12" fill="${INK}" stroke="none" transform="rotate(-90 24 54)">2027</text>
      ${spark(104, 14, 6)}${spark(18, 92, 4)}`,
    dress: () => `
      <path d="M60 6 q6 0 6 6 q0 5 -6 7 L28 34 H92 L60 19"/>
      <path d="M48 40 H72 L76 56 H44Z" fill="${SOFT}"/>
      <path d="M44 56 H76 L100 98 H20Z" fill="${SOFT}"/>
      <path d="M24 92 H96" stroke="${GOLD}" stroke-width="5" opacity=".85"/>
      ${[30, 40, 50, 60, 70, 80, 90].map((x) => `<circle cx="${x}" cy="84" r="1.8" fill="${GOLD}" stroke="none"/>`).join("")}
      <path d="M60 56 V92" stroke-dasharray="1 5"/>${spark(106, 52, 5)}${spark(14, 64, 4)}`,
    team: () => `
      <path d="M44 62 L30 98 L44 90 L52 102 L58 66 M76 62 L90 98 L76 90 L68 102 L62 66" fill="${SOFT}"/>
      <circle cx="60" cy="44" r="30" fill="${SOFT}"/>
      <circle cx="60" cy="44" r="24" stroke-dasharray="2 4"/>
      ${heart(60, 44, 1.2).replace("<path", `<path fill="${GOLD}" stroke="none"`)}
      ${spark(16, 18, 6)}${spark(104, 22, 5)}`
  };

  // which small motifs make up each card's background scatter
  const BG = {
    haldi: [(x, y) => flower(x, y, 7, 8), (x, y) => leaf(x, y, 30, 12)],
    mehndi: [(x, y) => `<path d="M${x} ${y - 10} C${x + 12} ${y - 8} ${x + 12} ${y + 6} ${x + 2} ${y + 10} C${x - 6} ${y + 12} ${x - 8} ${y + 2} ${x - 2} ${y}"/>`, (x, y) => `<circle cx="${x}" cy="${y}" r="2"/>`],
    sangeet: [(x, y) => note(x, y, .45), (x, y) => spark(x, y, 4)],
    baraat: [(x, y) => spark(x, y, 5), (x, y) => `<path d="M${x - 8} ${y} Q${x} ${y - 10} ${x + 8} ${y}"/>`],
    jaimala: [(x, y) => `<g>${garland(x - 14, x + 14, y, 9, 2.6)}</g>`, (x, y) => heart(x, y, .5)],
    phere: [(x, y) => `<path d="M${x} ${y - 9} C${x + 6} ${y - 1} ${x + 6} ${y + 5} ${x} ${y + 8} C${x - 6} ${y + 5} ${x - 6} ${y - 1} ${x} ${y - 9}Z"/>`, (x, y) => spark(x, y, 4)],
    scratch: [(x, y) => spark(x, y, 5), (x, y) => `<circle cx="${x}" cy="${y}" r="5"/>`],
    dress: [(x, y) => `<circle cx="${x}" cy="${y}" r="2.4"/>`, (x, y) => `<path d="M${x - 6} ${y + 6} L${x + 6} ${y - 6}"/>`],
    team: [(x, y) => heart(x, y, .55), (x, y) => spark(x, y, 4)]
  };

  const svgOpen = (vb, extra) => `<svg viewBox="${vb}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra || ""}>`;

  function icon(id) {
    const f = ICON[id] || (() => heart(60, 50, 2));
    return `${svgOpen("0 0 120 104", 'class="sf-art-icon"')}${f()}</svg>`;
  }
  function bg(id) {
    const parts = BG[id] || BG.team;
    // seeded scatter so every load draws the same pattern
    let a = 0; for (const c of id) a = (a * 31 + c.charCodeAt(0)) >>> 0;
    const rnd = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
    let s = "";
    for (let row = 0; row < 5; row++) for (let col = 0; col < 7; col++) {
      const x = col * 62 + (row % 2 ? 31 : 0) + rnd() * 16, y = row * 64 + 12 + rnd() * 16;
      s += `<g transform="rotate(${(rnd() * 50 - 25).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})">${parts[(row + col) % parts.length](+x.toFixed(0), +y.toFixed(0))}</g>`;
    }
    return `${svgOpen("0 0 400 300", 'class="sf-art-bg" preserveAspectRatio="xMidYMid slice" stroke-width="1.6"')}${s}</svg>`;
  }


  // ---------- venue scenes behind each tile ----------
  // SFArt.scene(id) -> a faint line drawing of where that event happens,
  // drawn behind the icon so every tile looks like it is at the venue.
  // 400x300, ground line at y=288. Bulbs and flames glow (see shaadiflix.css).
  const VW = 400, G = 288;
  const f1 = (n) => n.toFixed(1);
  const drape = (n, depth, y = 0) => {
    const w = VW / n; let d = `M0 ${y}`, folds = "";
    for (let i = 0; i < n; i++) {
      const x = i * w;
      d += ` Q${f1(x + w / 2)} ${y + depth * 2} ${f1(x + w)} ${y}`;
      folds += `<path d="M${f1(x + w * .32)} ${y} Q${f1(x + w * .38)} ${y + depth * .6} ${f1(x + w * .42)} ${y + depth * 1.05}" stroke-width="1"/>`;
    }
    return `<path d="${d}"/>${folds}`;
  };
  const lights = (x0, x1, y, sag, step = 22) => {
    const n = Math.max(2, Math.round((x1 - x0) / step));
    let wire = `M${x0} ${y}`, bulbs = "";
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + (x1 - x0) * t, yy = y + 4 * sag * t * (1 - t);
      wire += ` L${f1(x)} ${f1(yy)}`;
      if (i && i < n) bulbs += `<circle class="sf-bulb" style="--k:${i % 5}" cx="${f1(x)}" cy="${f1(yy + 5)}" r="2.6"/>`;
    }
    return `<path d="${wire}" stroke-width="1"/>${bulbs}`;
  };
  const strand = (x, y0, len, r = 3) => {
    let s = `<path d="M${x} ${y0} V${y0 + len}" stroke-width=".8"/>`;
    for (let y = y0 + 5; y < y0 + len; y += r * 2.1) s += `<circle cx="${x}" cy="${f1(y)}" r="${r}"/>`;
    return s + `<path d="M${x - 4} ${y0 + len + 1} L${x} ${y0 + len + 10} L${x + 4} ${y0 + len + 1}Z" fill="${GOLD}" stroke="none"/>`;
  };
  const lantern = (x, y) => `<path d="M${x} ${y - 26} V${y - 10}" stroke-width=".8"/><path d="M${x - 7} ${y - 10} H${x + 7} L${x + 10} ${y} L${x + 7} ${y + 13} H${x - 7} L${x - 10} ${y}Z"/><circle class="sf-bulb" style="--k:2" cx="${x}" cy="${y + 1}" r="3.4"/>`;
  const arch = (cx, base, w, h) => {
    const l = cx - w / 2, r = cx + w / 2, sp = base - h * .62;
    return `<path d="M${l} ${base} V${f1(sp)} C${l} ${f1(sp - h * .28)} ${f1(cx - w * .2)} ${f1(base - h * .92)} ${cx} ${base - h} C${f1(cx + w * .2)} ${f1(base - h * .92)} ${r} ${f1(sp - h * .28)} ${r} ${f1(sp)} V${base}"/>`;
  };
  const diya = (x, y) => `<path d="M${x - 8} ${y} Q${x} ${y + 7} ${x + 8} ${y} Z"/><path class="sf-flame" d="M${x} ${y - 1} Q${x - 3} ${y - 7} ${x} ${y - 12} Q${x + 3} ${y - 7} ${x} ${y - 1}Z" fill="${GOLD}" stroke="none"/>`;
  const kalash = (x, y) => `<path d="M${x - 9} ${y} Q${x - 16} ${y - 14} ${x - 6} ${y - 22} H${x + 6} Q${x + 16} ${y - 14} ${x + 9} ${y}Z"/>${leaf(x - 2, y - 24, -120, 10)}${leaf(x + 2, y - 24, -60, 10)}<circle cx="${x}" cy="${y - 28}" r="4" fill="${GOLD}" stroke="none"/>`;
  const ground = `<path d="M0 ${G} H${VW}" stroke-width="1"/>`;
  const pillars = (xs, top) => xs.map((x) => `<path d="M${x - 3} ${G} V${top} M${x + 3} ${G} V${top}" stroke-width="1"/>`).join("");
  const burst = (x, y, r) => { let s = ""; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += `<path d="M${f1(x + Math.cos(a) * r * .3)} ${f1(y + Math.sin(a) * r * .3)} L${f1(x + Math.cos(a) * r)} ${f1(y + Math.sin(a) * r)}" stroke-width="1"/>`; } return s + spark(x, y, 3); };
  const flag = (x0, x1, y, sag) => {
    let s = `<path d="M${x0} ${y} Q${(x0 + x1) / 2} ${y + sag * 2} ${x1} ${y}" stroke-width=".8"/>`;
    for (let i = 1; i < 9; i++) { const t = i / 9, x = x0 + (x1 - x0) * t, yy = y + 4 * sag * t * (1 - t); s += `<path d="M${f1(x - 6)} ${f1(yy)} L${f1(x)} ${f1(yy + 13)} L${f1(x + 6)} ${f1(yy)}Z" ${i % 2 ? `fill="${GOLD}" fill-opacity=".5"` : ""}/>`; }
    return s;
  };
  const tent = (cx, w, h) => `<path d="M${cx - w / 2} ${G} V${G - h * .45} L${cx} ${G - h} L${cx + w / 2} ${G - h * .45} V${G}"/><path d="M${cx - w / 2} ${G - h * .45} Q${cx - w / 4} ${G - h * .35} ${cx} ${G - h * .45} Q${cx + w / 4} ${G - h * .35} ${cx + w / 2} ${G - h * .45}" stroke-width="1"/><path d="M${cx} ${G - h} V${G - h - 12} L${cx + 10} ${G - h - 8} L${cx} ${G - h - 4}" stroke-width="1"/>`;

  const SCENE = {
    // courtyard welcome: a toran gate, gift trays on a long table, lamps
    mayra: () => drape(6, 10) + lights(0, VW, 6, 18) + `<path d="M40 70 Q200 40 360 70"/>` + garland(40, 360, 70, 16, 3.2)
      + arch(200, G, 120, 190) + strand(70, 70, 70) + strand(330, 70, 70)
      + `<path d="M20 ${G - 40} H120 M28 ${G - 40} V${G} M112 ${G - 40} V${G} M280 ${G - 40} H380 M288 ${G - 40} V${G} M372 ${G - 40} V${G}" stroke-width="1.2"/>`
      + [50, 90, 310, 350].map((x) => `<ellipse cx="${x}" cy="${G - 42}" rx="18" ry="4"/><rect x="${x - 10}" y="${G - 62}" width="20" height="18" rx="2"/><path d="M${x} ${G - 62} V${G - 44}" stroke-width="1"/>`).join("")
      + diya(150, G) + diya(250, G) + kalash(200, G - 4) + ground,
    // ring ceremony on the sangeet stage
    engagement: () => SCENE.sangeet(),
    // courtyard: marigold strands, arches, a low chowki with kalash pots
    haldi: () => drape(6, 10) + lights(0, VW, 6, 18) + strand(30, 0, 120) + strand(60, 0, 90) + strand(340, 0, 90) + strand(370, 0, 120)
      + arch(48, G, 64, 140) + arch(352, G, 64, 140)
      + `<path d="M130 ${G - 22} H270 M136 ${G - 22} V${G} M264 ${G - 22} V${G}" stroke-width="1.2"/>` + kalash(110, G) + kalash(290, G) + diya(150, G - 24) + diya(250, G - 24) + ground,
    // garden canopy: hanging umbrellas, a swing, bolster cushions
    mehndi: () => `<path d="M0 40 Q200 0 400 40" /><path d="M0 40 V${G} M400 40 V${G}" stroke-width="1"/>` + lights(0, VW, 40, 22)
      + [70, 200, 330].map((x) => `<path d="M${x} 30 V60"/><path d="M${x - 26} 60 Q${x} 82 ${x + 26} 60 Q${x} 50 ${x - 26} 60Z"/>`).join("")
      + `<path d="M40 110 V220 M90 110 V220 M34 220 H96" stroke-width="1"/><path d="M28 110 H102"/>`
      + `<ellipse cx="290" cy="${G - 10}" rx="34" ry="9"/><ellipse cx="350" cy="${G - 10}" rx="26" ry="8"/><ellipse cx="150" cy="${G - 9}" rx="30" ry="8"/>` + ground,
    // stage: spotlights, speakers, string lights
    sangeet: () => drape(5, 12) + lights(0, VW, 8, 26) + lights(0, VW, 26, 34, 26)
      + `<path class="sf-beam" d="M70 40 L120 ${G - 30} H200Z" fill="${GOLD}" fill-opacity=".1" stroke-width=".6"/><path class="sf-beam" d="M330 40 L200 ${G - 30} H280Z" fill="${GOLD}" fill-opacity=".1" stroke-width=".6"/>`
      + `<path d="M40 ${G} V${G - 30} H360 V${G}" stroke-width="1.2"/>`
      + [24, 376].map((x) => `<rect x="${x - 12}" y="${G - 92}" width="24" height="60" rx="2"/><circle cx="${x}" cy="${G - 78}" r="6"/><circle cx="${x}" cy="${G - 52}" r="9"/>`).join("") + ground,
    // palace gate: big arch, chhatri domes, lamp posts, fireworks
    baraat: () => burst(70, 50, 26) + burst(330, 40, 22) + burst(220, 24, 14)
      + `<path d="M110 ${G} V120 H290 V${G}" stroke-width="1.2"/>` + arch(200, G, 110, 170)
      + [120, 280].map((x) => `<path d="M${x - 14} 120 Q${x} 92 ${x + 14} 120"/><path d="M${x} 94 V86" stroke-width="1"/>`).join("") + `<path d="M180 120 Q200 76 220 120"/>`
      + [40, 360].map((x) => `<path d="M${x} ${G} V${G - 120}" stroke-width="1"/>${lantern(x, G - 106)}`).join("") + ground,
    // stage with a round flower backdrop and two chairs
    jaimala: () => lights(0, VW, 10, 24) + `<circle cx="200" cy="130" r="92" stroke-width="1"/>`
      + (() => { let s = ""; for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; s += `<circle cx="${f1(200 + Math.cos(a) * 92)}" cy="${f1(130 + Math.sin(a) * 92)}" r="5"/>`; } return s; })()
      + `<path d="M60 ${G} V${G - 26} H340 V${G}" stroke-width="1.2"/><path d="M120 ${G - 26} V${G - 74} Q120 ${G - 92} 150 ${G - 92} Q180 ${G - 92} 180 ${G - 74} V${G - 26} M220 ${G - 26} V${G - 74} Q220 ${G - 92} 250 ${G - 92} Q280 ${G - 92} 280 ${G - 74} V${G - 26}" stroke-width="1"/>`
      + strand(20, 0, 140) + strand(380, 0, 140) + ground,
    // mandap: four pillars, dome, garlands, havan fire
    phere: () => lights(0, VW, 6, 16) + pillars([90, 160, 240, 310], 96)
      + `<path d="M76 96 H324 M84 88 H316"/><path d="M96 88 C120 20 280 20 304 88"/><path d="M194 40 Q200 26 206 40Z M200 26 V16"/>`
      + garland(90, 310, 100, 22, 3.2) + strand(125, 100, 50, 2.6) + strand(200, 100, 64, 2.6) + strand(275, 100, 50, 2.6)
      + `<path d="M176 ${G} V${G - 14} H224 V${G}" stroke-width="1.2"/><path class="sf-flame" d="M188 ${G - 14} Q186 ${G - 34} 200 ${G - 52} Q214 ${G - 34} 212 ${G - 14}Z" fill="${GOLD}" stroke="none"/>`
      + diya(40, G) + diya(360, G) + ground,
    // cinema front: marquee with bulbs and stage curtains
    scratch: () => `<path d="M0 0 Q30 120 18 ${G} M400 0 Q370 120 382 ${G}"/><path d="M14 0 Q60 90 40 ${G} M386 0 Q340 90 360 ${G}" stroke-width="1"/>`
      + `<rect x="110" y="30" width="180" height="40" rx="4"/>` + (() => { let s = ""; for (let x = 118; x <= 282; x += 14) s += `<circle class="sf-bulb" style="--k:${(x / 14 | 0) % 5}" cx="${x}" cy="24" r="2.4"/><circle class="sf-bulb" style="--k:${(x / 14 | 0) % 4}" cx="${x}" cy="76" r="2.4"/>`; return s; })()
      + `<path d="M100 ${G} V200 H300 V${G}" stroke-width="1"/><path d="M200 200 V${G}" stroke-width="1"/>` + ground,
    // dressing room: bulb mirror, clothes rack, curtain
    dress: () => drape(4, 14) + `<rect x="250" y="70" width="110" height="140" rx="50"/>`
      + (() => { let s = ""; for (let i = 0; i < 12; i++) { const a = Math.PI + i / 11 * Math.PI; s += `<circle class="sf-bulb" style="--k:${i % 5}" cx="${f1(305 + Math.cos(a) * 66)}" cy="${f1(130 + Math.sin(a) * 74)}" r="2.6"/>`; } return s; })()
      + `<path d="M240 214 H370 M250 214 V${G} M360 214 V${G}" stroke-width="1"/>`
      + `<path d="M20 90 H170 M30 90 V${G} M160 90 V${G}" stroke-width="1.2"/>` + [50, 85, 120, 150].map((x, i) => `<path d="M${x} 90 Q${x - 6} 84 ${x} 80 Q${x + 6} 84 ${x} 90 L${x - 14} 100 H${x + 14}Z M${x - 12} 100 L${x - 16} ${150 + i * 6} H${x + 16} L${x + 12} 100" stroke-width="1"/>`).join("") + ground,
    // lawn: shamiana tents and bunting
    team: () => flag(0, 200, 16, 12) + flag(200, 400, 16, 12) + lights(0, VW, 44, 16, 26)
      + tent(80, 110, 120) + tent(320, 110, 120) + tent(200, 80, 90)
      + `<path d="M150 ${G} q10 -12 20 0 M240 ${G} q8 -10 16 0" stroke-width="1"/>` + ground
  };
  function scene(id) {
    const f = SCENE[id] || SCENE.team;
    return `${svgOpen(`0 0 ${VW} 300`, `class="sf-art-bg sf-art-scene" preserveAspectRatio="xMidYMax slice" stroke-width="1.4"`)}${f()}</svg>`;
  }

  window.SFArt = { icon, bg: scene, scatter: bg, scene };
})();
