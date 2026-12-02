/* Logo studio: compare the alternative monograms in lib/logos.js. */
(function () {
  "use strict";
  const C = window.CONFIG || {};
  const LOGOS = window.MSLogos || [];
  const reduce = !!(window.MSFx && window.MSFx.reduce) || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (s, r) => (r || document).querySelector(s);
  const status = $("#lg-status");
  const say = (t) => { status.textContent = ""; setTimeout(() => { status.textContent = t; }, 30); };

  // Fonts embedded in downloaded SVGs so they render the same when opened alone.
  const FONT_CSS = "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@1,700&family=Cinzel:wght@500;700&family=Great+Vibes&family=Tiro+Devanagari+Hindi:ital@0;1&family=JetBrains+Mono:wght@500;700&family=Alfa+Slab+One&display=swap";

  /* Header */
  $("#lg-title").textContent = `${C.groom || "Mukul"} & ${C.bride || "Shruti"}`;
  $("#lg-sub").textContent = C.dateText || "";
  if (window.MSLogo) $("#lg-current").innerHTML = window.MSLogo({ animate: !reduce });

  /* Cards: the new Hindi monograms and the scooter first, then all other logos. */
  const KW = (window.MSLogoKW && window.MSLogoKW.entries) || [];
  const HINDI = (window.MSLogoHindi && window.MSLogoHindi.entries) || [];
  const SCOOTER = window.MSScooter ? [{ id: "scooter", name: "Us on a scooter", isNew: true,
    blurb: "A flat illustration of the two of us on a retro scooter past the Charminar. Animation: wheels spin, the dupatta flies, hearts puff from the exhaust.",
    svg: (o) => window.MSScooter(o) }] : [];
  const BOBBLE = (window.MSBobble && window.MSBobble.entries) || [];
  const ALL = KW.concat(HINDI, SCOOTER, BOBBLE, LOGOS);

  const card = (L, i, n) => `
    <article class="lg-card" id="logo-${esc(L.id)}" data-bg="light" aria-labelledby="lg-n-${i}">
      <div class="lg-stage"><div class="lg-art" data-i="${i}"></div></div>
      <div class="lg-body">
        <h3 id="lg-n-${i}"><span class="lg-num" aria-hidden="true">${String(n).padStart(2, "0")}</span> ${esc(L.name)}${L.isNew ? ' <span class="lg-new">New</span>' : ""}</h3>
        <p>${esc(L.blurb)}</p>
        <div class="lg-actions">
          <button type="button" class="lg-btn" data-act="anim" aria-label="Animate ${esc(L.name)}"><span aria-hidden="true">&#9654;</span> Animate</button>
          <button type="button" class="lg-btn" data-act="bg" aria-pressed="false" aria-label="Dark background for ${esc(L.name)}"><span aria-hidden="true">&#9680;</span> Dark</button>
          <button type="button" class="lg-btn" data-act="png" aria-label="Download PNG of ${esc(L.name)}"><span aria-hidden="true">&#8595;</span> PNG</button>
          <button type="button" class="lg-btn" data-act="svg" aria-label="Download SVG of ${esc(L.name)}"><span aria-hidden="true">&#8595;</span> SVG</button>
        </div>
      </div>
    </article>`;
  const grids = [[$("#lg-kw"), 0, KW.length], [$("#lg-hindi"), KW.length, HINDI.length], [$("#lg-scooter"), KW.length + HINDI.length, SCOOTER.length], [$("#lg-bobble"), KW.length + HINDI.length + SCOOTER.length, BOBBLE.length], [$("#lg-grid"), KW.length + HINDI.length + SCOOTER.length + BOBBLE.length, LOGOS.length]];
  grids.forEach(([g, start, len]) => {
    if (!g) return;
    let h = "";
    for (let k = 0; k < len; k++) h += card(ALL[start + k], start + k, k + 1);
    g.innerHTML = h;
    if (!len) g.closest(".lg-sec").hidden = true;
  });
  const grid = $("#lg-main");

  const render = (art, animate) => { art.innerHTML = ALL[+art.dataset.i].svg({ animate: animate && !reduce }); };
  const arts = [...grid.querySelectorAll(".lg-art")];
  arts.forEach((a) => render(a, false));

  // Play each intro once when its card first scrolls into view.
  if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { render(e.target, true); io.unobserve(e.target); } });
    }, { threshold: 0.35 });
    arts.forEach((a) => io.observe(a));
  }

  function save(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    say(`Downloaded ${name}`);
  }

  function svgFile(L) {
    let s = L.svg({ animate: false });
    const v2 = [window.MSLogoV2, window.MSLogoHindi, window.MSLogoKW, window.MSScooter, window.MSBobble].filter(Boolean).map((m) => `@import url('${m.fonts}');`).join("");
    s = s.replace(/<title>/, `<style><![CDATA[@import url('${FONT_CSS}');${v2}]]></style><title>`);
    return '<?xml version="1.0" encoding="UTF-8"?>\n' + s;
  }

  function pngFile(L) {
    const path = `assets/logos/${L.id}.png`;
    fetch(path).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then((b) => save(b, `mukul-shruti-${L.id}.png`))
      .catch(() => {
        // file:// pages cannot fetch; fall back to a direct link.
        const a = document.createElement("a");
        a.href = path; a.download = `mukul-shruti-${L.id}.png`;
        document.body.appendChild(a); a.click(); a.remove();
        say(`Downloading mukul-shruti-${L.id}.png`);
      });
  }

  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-act]");
    if (!btn) return;
    const card = btn.closest(".lg-card");
    const art = $(".lg-art", card);
    const L = ALL[+art.dataset.i];
    switch (btn.dataset.act) {
      case "anim":
        render(art, true);
        say(reduce ? `${L.name} shown without motion (reduced motion is on)` : `Playing ${L.name}`);
        break;
      case "bg": {
        const dark = card.dataset.bg !== "dark";
        card.dataset.bg = dark ? "dark" : "light";
        btn.setAttribute("aria-pressed", String(dark));
        say(`${L.name} on a ${dark ? "dark" : "light"} background`);
        break;
      }
      case "svg":
        save(new Blob([svgFile(L)], { type: "image/svg+xml;charset=utf-8" }), `mukul-shruti-${L.id}.svg`);
        break;
      case "png":
        pngFile(L);
        break;
    }
  });

  $("#lg-all").addEventListener("click", () => {
    arts.forEach((a) => render(a, true));
    if (window.MSLogo) $("#lg-current").innerHTML = window.MSLogo({ animate: !reduce });
    say(reduce ? "Reduced motion is on, logos shown in their final state" : "Playing all logos");
  });
})();
