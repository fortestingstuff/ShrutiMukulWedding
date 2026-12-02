/* Fun extras, mountable on any concept page:
 *   MSExtras.scratch(el, { title, reveal, onReveal })  scratch card that reveals the date
 *   MSExtras.dressPlanner(el)                           "What to wear" per event, from CONFIG.events
 *   MSExtras.badges(el)                                 "Pick your side" Team Bride / Team Groom badge maker
 * Skin them with CSS variables (see lib/extras.css): --x-bg, --x-ink, --x-accent,
 * --x-accent2, --x-card, --x-font-display, --x-font-body.
 */
(function () {
  "use strict";
  const C = window.CONFIG || {};
  const FX = window.MSFx || {};
  const reduce = FX.reduce != null ? FX.reduce : matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let uid = 0;
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: ignore */ } }
  };
  const cssVar = (el, name, fb) => (getComputedStyle(el).getPropertyValue(name) || "").trim() || fb;

  /* ---------------------------------------------------------------- scratch */
  function scratch(el, o) {
    o = o || {};
    const id = "xsc" + (++uid);
    const reveal = o.reveal || `<p class="x-sc-kicker">Save the date</p>
      <p class="x-sc-big">${esc(C.dateText || "11 & 12 February 2027")}</p>
      <p class="x-sc-small">${esc(C.venueName || "")}${C.venueName ? ", Kathuwas" : ""}</p>`;
    el.classList.add("x-wrap");
    el.innerHTML = `<div class="x-scratch">
      ${o.title === false ? "" : `<h3 class="x-h" id="${id}-h">${esc(o.title || "Scratch to reveal the date")}</h3>`}
      <div class="x-sc-card">
        <div class="x-sc-reveal" aria-hidden="true">${reveal}</div>
        <canvas class="x-sc-foil" aria-hidden="true"></canvas>
      </div>
      <div class="x-sc-bar">
        <span class="x-sc-hint">Scratch with your finger or mouse</span>
        <button type="button" class="x-btn">Reveal</button>
      </div>
      <p class="x-sr" aria-live="polite"></p>
    </div>`;
    const card = el.querySelector(".x-sc-card"), cv = el.querySelector("canvas"), ctx = cv.getContext("2d");
    const out = el.querySelector(".x-sc-reveal"), btn = el.querySelector(".x-btn"), live = el.querySelector(".x-sr");
    let done = false, drawing = false, last = null, strokes = 0, dpr = 1;

    function paintFoil() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = card.clientWidth, h = card.clientHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      const g = ctx.createLinearGradient(0, 0, w, h);
      ["#b88a2e", "#f6dc8a", "#c99a3c", "#fff1bf", "#a87a24"].forEach((c, i, a) => g.addColorStop(i / (a.length - 1), c));
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      // Brushed-metal lines and sparkles (seeded, so redraws look the same).
      let s = 7; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
      ctx.globalAlpha = .18; ctx.strokeStyle = "#fff";
      for (let y = 0; y < h; y += 3) { ctx.beginPath(); ctx.moveTo(0, y + rnd()); ctx.lineTo(w, y + rnd() * 2); ctx.stroke(); }
      ctx.globalAlpha = 1;
      for (let i = 0; i < w * h / 900; i++) {
        const x = rnd() * w, y = rnd() * h, r = rnd() * 1.6 + .3;
        ctx.fillStyle = rnd() > .5 ? "rgba(255,255,255,.85)" : "rgba(120,80,10,.35)";
        ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      }
      ctx.fillStyle = "rgba(90,55,5,.75)"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      // Shrink the label until it fits (wide pixel fonts overflow otherwise).
      const label = "✦  Scratch to reveal  ✦", fam = cssVar(el, "--x-font-display", "Georgia, serif");
      let fs = Math.max(16, Math.min(26, w / 16));
      do { ctx.font = `700 ${fs}px ${fam}`; fs -= 1; } while (ctx.measureText(label).width > w * .86 && fs > 9);
      ctx.fillText(label, w / 2, h / 2);
      strokes = 0;
    }
    function cleared() {
      // Sample every 8th pixel's alpha to estimate how much foil is gone.
      const { data } = ctx.getImageData(0, 0, cv.width, cv.height);
      let clear = 0, n = 0;
      for (let i = 3; i < data.length; i += 32) { n++; if (data[i] < 40) clear++; }
      return n ? clear / n : 0;
    }
    function finish(how) {
      if (done) return; done = true;
      card.classList.add("x-revealed"); out.removeAttribute("aria-hidden");
      btn.hidden = true; el.querySelector(".x-sc-hint").textContent = "See you there!";
      live.textContent = "Revealed: " + out.textContent.replace(/\s+/g, " ").trim();
      if (!reduce && FX.confetti) FX.confetti();
      if (typeof o.onReveal === "function") o.onReveal(how);
    }
    function pos(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    function line(a, b) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = Math.max(28, card.clientWidth / 12);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      if (++strokes % 6 === 0 && cleared() > .55) finish("scratch");
    }
    cv.addEventListener("pointerdown", (e) => { if (done) return; drawing = true; last = pos(e); cv.setPointerCapture(e.pointerId); line(last, { x: last.x + .1, y: last.y }); e.preventDefault(); });
    cv.addEventListener("pointermove", (e) => { if (!drawing || done) return; const p = pos(e); line(last, p); last = p; });
    const stop = () => { if (drawing && !done && cleared() > .55) finish("scratch"); drawing = false; };
    cv.addEventListener("pointerup", stop); cv.addEventListener("pointercancel", stop);
    btn.addEventListener("click", () => finish("button"));
    if ("ResizeObserver" in window) new ResizeObserver(() => { if (!done) paintFoil(); }).observe(card);
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(paintFoil);
    paintFoil();
    return { reveal: () => finish("api"), get revealed() { return done; } };
  }

  /* ----------------------------------------------------------- dress planner */
  const LOOKS = {
    haldi: { her: ["Yellow anarkali", "Floral sharara"], him: ["Yellow kurta", "White pyjama"], avoid: "Clothes you love. Haldi stains." },
    mehndi: { her: ["Green lehenga", "Mirror-work sharara"], him: ["Green kurta", "Nehru jacket"], avoid: "Long, tight sleeves. Henna needs room." },
    sangeet: { her: ["Sequin lehenga", "Indo-western gown"], him: ["Bandhgala", "Velvet jacket"], avoid: "Shoes you can't dance in." },
    baraat: { her: ["Bright saree", "Lehenga"], him: ["Kurta with safa", "Sherwani"], avoid: "Brand-new shoes on the dance road." },
    jaimala: { her: ["Silk saree", "Heavy lehenga"], him: ["Sherwani", "Bandhgala"], avoid: "Bridal red. That's Shruti's colour." },
    mayra: { her: ["Pastel suit", "Light lehenga"], him: ["Pastel kurta", "Nehru jacket"], avoid: "Bridal red. Save it for the wedding." },
    wedding: { her: ["Silk saree", "Heavy lehenga"], him: ["Sherwani", "Bandhgala"], avoid: "Bridal red, and thin layers. Feb nights are about 8°C." },
    phere: { her: ["Silk saree", "Anarkali with shawl"], him: ["Kurta with shawl", "Sherwani"], avoid: "Thin layers only. Feb nights are about 8°C." }
  };
  const FALLBACK = { her: ["Lehenga", "Saree"], him: ["Kurta", "Sherwani"], avoid: "" };
  const herIcon = (a, b) => `<svg viewBox="0 0 40 52" aria-hidden="true"><circle cx="20" cy="6" r="4.5" fill="${b}"/>
    <path d="M14 12h12l2 12H12z" fill="${a}"/><path d="M12 24h16l9 25H3z" fill="${b}"/><path d="M12 24h16l9 25H3z" fill="none" stroke="rgba(0,0,0,.2)"/>
    <path d="M7 38h26M5 44h30" stroke="${a}" stroke-width="2"/><path d="M26 12c6 4 9 12 9 22" fill="none" stroke="${a}" stroke-width="2.5" opacity=".8"/></svg>`;
  const himIcon = (a, b) => `<svg viewBox="0 0 40 52" aria-hidden="true"><circle cx="20" cy="6" r="4.5" fill="${b}"/>
    <path d="M11 12h18l3 26H8z" fill="${a}"/><path d="M11 12h18l3 26H8z" fill="none" stroke="rgba(0,0,0,.2)"/>
    <path d="M20 12v14" stroke="${b}" stroke-width="2"/><circle cx="20" cy="17" r="1" fill="${b}"/><circle cx="20" cy="21" r="1" fill="${b}"/>
    <path d="M12 38h7l-1 12h-5zM21 38h7l-1 12h-5z" fill="${b}"/></svg>`;

  function dressPlanner(el, o) {
    o = o || {};
    const id = "xdp" + (++uid), days = o.events || C.events || [];
    const saved = store.get("ms-looks", {});
    el.classList.add("x-wrap");
    el.innerHTML = `<div class="x-dress">
      ${o.title === false ? "" : `<h3 class="x-h">${esc(o.title || "What to wear")}</h3>`}
      <p class="x-note">Draft colours. The couple will confirm.</p>
      <div class="x-tabs" role="tablist" aria-label="Wedding days">${days.map((d, i) => `<button type="button" role="tab" id="${id}-t${i}" aria-controls="${id}-p${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(d.short || d.day)}</button>`).join("")}</div>
      ${days.map((d, i) => `<div class="x-panel" role="tabpanel" id="${id}-p${i}" aria-labelledby="${id}-t${i}" ${i ? "hidden" : ""}>
        <p class="x-day">${esc(d.day)}</p>
        <ul class="x-looks">${(d.items || []).map((ev) => {
          const L = LOOKS[ev.id] || FALLBACK, [a, b] = ev.colors || ["#c9952b", "#7d2238"], cid = `${id}-${esc(ev.id)}`;
          return `<li class="x-look" style="--c1:${esc(a)};--c2:${esc(b)}">
            <div class="x-look-h"><span class="x-ic" aria-hidden="true">${esc(ev.icon || "")}</span>
              <div><b>${esc(ev.name)}</b> <span class="x-hi">${esc(ev.hindi || "")}</span><br><span class="x-dresscode">Theme: ${esc(ev.dress || "Festive")}</span></div></div>
            <div class="x-swatches" aria-label="Colours">${[a, b].map((c) => `<span class="x-sw" style="background:${esc(c)}"><i>${esc(c)}</i></span>`).join("")}</div>
            <div class="x-who">
              <div>${herIcon(a, b)}<p><b>Her</b>${L.her.map(esc).join("<br>")}</p></div>
              <div>${himIcon(a, b)}<p><b>Him</b>${L.him.map(esc).join("<br>")}</p></div>
            </div>
            ${L.avoid ? `<p class="x-avoid"><b>Skip:</b> ${esc(L.avoid)}</p>` : ""}
            <label class="x-check"><input type="checkbox" id="${cid}" data-ev="${esc(ev.id)}" ${saved[ev.id] ? "checked" : ""}> My look is ready</label>
          </li>`;
        }).join("")}</ul></div>`).join("")}
    </div>`;
    const tabs = [...el.querySelectorAll('[role="tab"]')], panels = [...el.querySelectorAll('[role="tabpanel"]')];
    function select(i, focus) {
      tabs.forEach((t, j) => { t.setAttribute("aria-selected", j === i); t.tabIndex = j === i ? 0 : -1; panels[j].hidden = j !== i; });
      if (focus) tabs[i].focus();
    }
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => select(i));
      t.addEventListener("keydown", (e) => {
        const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (k) { e.preventDefault(); select((i + k + tabs.length) % tabs.length, true); }
        if (e.key === "Home") { e.preventDefault(); select(0, true); }
        if (e.key === "End") { e.preventDefault(); select(tabs.length - 1, true); }
      });
    });
    el.addEventListener("change", (e) => {
      const cb = e.target.closest("input[data-ev]"); if (!cb) return;
      const s = store.get("ms-looks", {}); s[cb.dataset.ev] = cb.checked; store.set("ms-looks", s);
    });
    return { select };
  }

  /* ------------------------------------------------------------------ badges */
  const TEAMS = {
    bride: { label: "Team Shruti", side: "Ladkiwale", line: "Shruti's squad", from: "Bride's side", c: ["#d6336c", "#7d2238"], ic: "🌸" },
    groom: { label: "Team Mukul", side: "Ladkewale", line: "Mukul's crew", from: "Groom's side", c: ["#f0a020", "#1f4e8c"], ic: "🥁" },
    both: { label: "Team Both", side: "Neutral zone", line: "Here for the food", from: "Everywhere", c: ["#2a9d8f", "#6a3d9a"], ic: "🍕" }
  };
  const clean = (s) => String(s || "").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 24);

  function badges(el, o) {
    o = o || {};
    const id = "xbg" + (++uid);
    // "ms-team" is a plain string ("bride" | "groom" | "both") so RSVP code can read it directly.
    const getTeam = () => { try { return localStorage.getItem("ms-team"); } catch (e) { return null; } };
    const setTeam = (v) => { try { localStorage.setItem("ms-team", v); } catch (e) { /* private mode */ } };
    let team = getTeam(); if (!TEAMS[team]) team = "bride";
    el.classList.add("x-wrap");
    el.innerHTML = `<div class="x-badges">
      ${o.title === false ? "" : `<h3 class="x-h">${esc(o.title || "Pick your side")}</h3>`}
      <div class="x-bg-grid">
        <form class="x-bg-form" novalidate>
          <fieldset><legend>I'm on</legend>
            ${Object.entries(TEAMS).map(([k, t]) => `<label class="x-team" style="--c1:${t.c[0]};--c2:${t.c[1]}"><input type="radio" name="${id}-team" value="${k}" ${k === team ? "checked" : ""}><span>${t.ic} ${esc(t.label)}<small>${esc(t.side)}</small></span></label>`).join("")}
          </fieldset>
          <label class="x-field" for="${id}-name">Your name</label>
          <input class="x-input" id="${id}-name" type="text" maxlength="24" autocomplete="given-name" placeholder="e.g. Chachu">
          <div class="x-actions"><button type="button" class="x-btn x-dl">Download badge</button><button type="button" class="x-btn x-ghost x-share" hidden>Share</button></div>
        </form>
        <figure class="x-bg-fig"><canvas width="600" height="600" role="img" aria-label="Your badge preview"></canvas><figcaption class="x-sr" aria-live="polite"></figcaption></figure>
      </div>
    </div>`;
    const cv = el.querySelector("canvas"), ctx = cv.getContext("2d"), nameIn = el.querySelector(".x-input");
    const cap = el.querySelector("figcaption"), shareBtn = el.querySelector(".x-share");
    const font = () => cssVar(el, "--x-font-display", "Georgia, serif");
    const body = () => cssVar(el, "--x-font-body", "system-ui, sans-serif");

    function fit(text, max, size, weight, fam) {
      let s = size; do { ctx.font = `${weight} ${s}px ${fam}`; s -= 2; } while (ctx.measureText(text).width > max && s > 12);
    }
    function arcText(text, r, start, dir) {
      // Draw letters along a circle centred at (300,300). dir 1 = top (clockwise), -1 = bottom.
      ctx.save(); ctx.translate(300, 300);
      const chars = [...text], widths = chars.map((c) => ctx.measureText(c).width), total = widths.reduce((a, b) => a + b, 0);
      let ang = start - dir * (total / r) / 2;
      chars.forEach((c, i) => {
        const a = ang + dir * widths[i] / r / 2;
        ctx.save(); ctx.rotate(a); ctx.translate(0, -r); if (dir < 0) ctx.rotate(Math.PI);
        ctx.fillText(c, 0, 0); ctx.restore();
        ang += dir * widths[i] / r;
      });
      ctx.restore();
    }
    function draw() {
      const t = TEAMS[team], name = clean(nameIn.value) || "Your name";
      ctx.clearRect(0, 0, 600, 600);
      // Rim and shadow.
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,.28)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
      ctx.beginPath(); ctx.arc(300, 300, 270, 0, 7); ctx.fillStyle = t.c[1]; ctx.fill(); ctx.restore();
      const g = ctx.createRadialGradient(240, 200, 30, 300, 300, 250); g.addColorStop(0, t.c[0]); g.addColorStop(1, t.c[1]);
      ctx.beginPath(); ctx.arc(300, 300, 250, 0, 7); ctx.fillStyle = g; ctx.fill();
      ctx.beginPath(); ctx.arc(300, 300, 186, 0, 7); ctx.fillStyle = "#fffaf0"; ctx.fill();
      ctx.setLineDash([4, 8]); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(255,255,255,.75)";
      ctx.beginPath(); ctx.arc(300, 300, 236, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      // Ring text.
      ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      // Shrink each ring line until it fits about 150 degrees of its circle.
      const ring = (text, size, weight, fam, r, start, dir) => {
        let s = size; do { ctx.font = `${weight} ${s}px ${fam}`; s -= 1; } while (ctx.measureText(text).width > r * 2.6 && s > 12);
        arcText(text, r, start, dir);
      };
      ring(t.label.toUpperCase() + " · " + t.side.toUpperCase(), 32, 700, font(), 210, 0, 1);
      ring("MUKUL ♥ SHRUTI · 11–12 FEB 2027", 24, 600, body(), 222, Math.PI, -1);
      // Centre.
      ctx.fillStyle = t.c[1]; ctx.font = `64px ${body()}`; ctx.fillText(t.ic, 300, 220);
      fit(name, 320, 66, 700, font()); ctx.fillText(name, 300, 305);
      ctx.fillStyle = "#5b4a3f"; fit(t.line, 300, 30, 600, body()); ctx.fillText(t.line, 300, 368);
      ctx.font = `500 20px ${body()}`; ctx.fillStyle = "#8a7766"; ctx.fillText("from " + t.from + " with love", 300, 405);
      // Shine.
      const s = ctx.createLinearGradient(100, 60, 400, 400); s.addColorStop(0, "rgba(255,255,255,.35)"); s.addColorStop(.5, "rgba(255,255,255,0)");
      ctx.beginPath(); ctx.arc(300, 300, 250, 0, 7); ctx.fillStyle = s; ctx.fill();
      cap.textContent = `Badge: ${t.label}, ${t.side}. Name: ${name}. ${t.line}.`;
    }
    function blob() { return new Promise((r) => cv.toBlob(r, "image/png")); }
    const fileName = () => `${TEAMS[team].label.replace(/\s+/g, "-").toLowerCase()}-badge.png`;
    el.querySelector(".x-bg-form").addEventListener("change", (e) => {
      if (e.target.name === `${id}-team`) { team = e.target.value; setTeam(team); draw(); }
    });
    el.querySelector(".x-bg-form").addEventListener("submit", (e) => e.preventDefault());
    nameIn.addEventListener("input", draw);
    el.querySelector(".x-dl").addEventListener("click", () => {
      const a = document.createElement("a"); a.href = cv.toDataURL("image/png"); a.download = fileName();
      document.body.appendChild(a); a.click(); a.remove();
    });
    if (navigator.canShare && window.File) {
      try { if (navigator.canShare({ files: [new File([""], "x.png", { type: "image/png" })] })) shareBtn.hidden = false; } catch (e) { /* not supported */ }
    }
    shareBtn.addEventListener("click", async () => {
      try { const f = new File([await blob()], fileName(), { type: "image/png" }); await navigator.share({ files: [f], title: "My wedding badge" }); }
      catch (e) { /* user cancelled */ }
    });
    setTeam(team);
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(draw);
    draw();
    return { draw, get team() { return team; }, dataURL: () => cv.toDataURL("image/png") };
  }

  window.MSExtras = { scratch, dressPlanner, badges };
})();
