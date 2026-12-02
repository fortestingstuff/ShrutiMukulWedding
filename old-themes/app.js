(function () {
  "use strict";
  const C = window.CONFIG;
  const THEMES = window.THEMES;
  const themeId = document.body.dataset.theme || "royal";
  const T = THEMES.find((t) => t.id === themeId) || THEMES[0];

  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- Decorative SVG motifs ----------
  function motif(kind, cls) {
    const c = 'class="motif ' + (cls || "") + '" aria-hidden="true" focusable="false"';
    if (kind === "mandala") {
      let p = "";
      for (let i = 0; i < 16; i++) p += `<ellipse cx="0" cy="-30" rx="6" ry="16" transform="rotate(${i * 22.5})"/>`;
      let q = "";
      for (let i = 0; i < 8; i++) q += `<ellipse cx="0" cy="-16" rx="4" ry="9" transform="rotate(${i * 45 + 22.5})"/>`;
      return `<svg ${c} viewBox="-50 -50 100 100"><g fill="none" stroke="currentColor" stroke-width="1.4">${p}${q}<circle r="47"/><circle r="6"/></g></svg>`;
    }
    if (kind === "flower") {
      let p = "";
      for (let i = 0; i < 5; i++) p += `<ellipse cx="0" cy="-15" rx="9" ry="15" transform="rotate(${i * 72})"/>`;
      return `<svg ${c} viewBox="-50 -50 100 100"><g fill="currentColor" opacity=".85">${p}</g><circle r="7" style="fill:var(--accent-2)"/>` +
        `<path d="M10 22 Q30 30 40 46 M-10 22 Q-28 32 -36 46" style="stroke:var(--leaf)" stroke-width="3" fill="none"/>` +
        `<ellipse cx="30" cy="34" rx="6" ry="12" transform="rotate(-40 30 34)" style="fill:var(--leaf)"/>` +
        `<ellipse cx="-28" cy="36" rx="6" ry="12" transform="rotate(40 -28 36)" style="fill:var(--leaf)"/></svg>`;
    }
    if (kind === "star") {
      const pts = (r1, r2) => Array.from({ length: 16 }, (_, i) => {
        const r = i % 2 ? r2 : r1, a = (Math.PI / 8) * i;
        return (Math.sin(a) * r).toFixed(1) + "," + (-Math.cos(a) * r).toFixed(1);
      }).join(" ");
      return `<svg ${c} viewBox="-50 -50 100 100"><polygon points="${pts(48, 22)}" fill="currentColor"/>` +
        `<polygon points="${pts(30, 14)}" style="fill:var(--accent-2)"/><polygon points="${pts(14, 7)}" style="fill:var(--accent-3)"/></svg>`;
    }
    if (kind === "moon") {
      return `<svg ${c} viewBox="-50 -50 100 100"><path d="M10 -40 A40 40 0 1 0 10 40 A32 32 0 1 1 10 -40Z" fill="currentColor"/>` +
        `<g fill="currentColor"><circle cx="30" cy="-28" r="2.5"/><circle cx="40" cy="4" r="1.8"/><circle cx="24" cy="26" r="2"/></g></svg>`;
    }
    return `<svg ${c} viewBox="0 0 100 10"><path d="M0 5H42M58 5H100" stroke="currentColor" stroke-width=".8"/><rect x="46" y="1" width="8" height="8" transform="rotate(45 50 5)" fill="currentColor"/></svg>`;
  }
  // ---------- Couple logo: M & S, Seattle skyline, hobbies, laptop ----------
  // Colours follow the theme (--accent / --title) so one logo fits every page.
  function logo(cls) {
    return `<svg class="logo ${cls || ""}" viewBox="0 0 200 200" role="img" aria-label="${esc(C.groom)} and ${esc(C.bride)} logo">
      <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" stroke-width="3"/>
      <circle cx="100" cy="100" r="88" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="2 4"/>
      <!-- Mount Rainier + Seattle skyline with Space Needle -->
      <path d="M38 142 L62 116 L70 122 L80 112 L104 142Z" fill="currentColor" opacity=".25"/>
      <g fill="currentColor">
        <rect x="46" y="130" width="8" height="16"/><rect x="56" y="124" width="7" height="22"/>
        <rect x="65" y="118" width="9" height="28"/><rect x="76" y="127" width="6" height="19"/>
        <rect x="112" y="122" width="8" height="24"/><rect x="122" y="114" width="10" height="32"/>
        <path d="M122 114 l5 -6 l5 6z"/><rect x="134" y="126" width="7" height="20"/>
        <!-- Space Needle -->
        <path d="M149 146 L152 108 L154 108 L157 146 Z"/>
        <ellipse cx="153" cy="106" rx="10" ry="3"/><rect x="149" y="101" width="8" height="4" rx="1"/>
        <rect x="152.4" y="92" width="1.2" height="9"/>
        <rect x="40" y="146" width="120" height="2.5" rx="1"/>
      </g>
      <!-- Monogram -->
      <text class="logo-text" x="100" y="104" text-anchor="middle" font-size="58">${esc(C.groom[0])}<tspan class="logo-amp" font-size="36" dy="-6">&amp;</tspan><tspan dy="6">${esc(C.bride[0])}</tspan></text>
      <!-- Passions: painting, gaming, badminton (top) -->
      <g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <g transform="translate(46 32) scale(.9)"><path d="M3 21c3 0 5-2 5-4.5a2.5 2.5 0 0 0-5 0c0 1.5-1 2.5-2 3"/><path d="M8 15 20 3"/><path d="M6.5 13.5 10 17"/></g>
        <g transform="translate(88 18) scale(1)"><path d="M6 7h12a4 4 0 0 1 4 4l-1 5.5a2.4 2.4 0 0 1-4.2 1L15 15H9l-1.8 2.5a2.4 2.4 0 0 1-4.2-1L2 11a4 4 0 0 1 4-4z"/><path d="M7 10v4M5 12h4"/><circle cx="16" cy="11" r=".6"/><circle cx="18" cy="13" r=".6"/></g>
        <g transform="translate(132 32) scale(.9)"><path d="M8 3h8l-2 10h-4z"/><path d="M11 3v10M13 3v10"/><circle cx="12" cy="17" r="3"/></g>
      </g>
      <!-- Passions: cycling + software engineers' laptop (bottom) -->
      <g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <g transform="translate(62 154) scale(1)"><circle cx="5" cy="15" r="4"/><circle cx="19" cy="15" r="4"/><path d="M5 15 9 8h6l4 7M9 8l3 7 3-7M8 6h3"/></g>
        <g transform="translate(114 154) scale(1)"><rect x="4" y="6" width="16" height="10" rx="1"/><path d="M2 18h20"/><path d="M10 9l-2 2 2 2M14 9l2 2-2 2"/></g>
      </g>
    </svg>`;
  }

  const divider = () => `<div class="divider" aria-hidden="true">${motif(T.motif, "small")}</div>`;

  // ---------- Render page ----------
  const events = C.events.map((day) => `
    <div class="event-day">
      <h3 class="day-title">${esc(day.day)}</h3>
      <div class="event-list">
        ${day.items.map((ev) => `
          <article class="event-card">
            <div class="event-icon" aria-hidden="true">${esc(ev.icon)}</div>
            <h4>${esc(ev.name)}</h4>
            <p class="event-hindi" lang="hi">${esc(ev.hindi)}</p>
            <p class="event-time">${esc(ev.time)}</p>
            <p class="event-note">${esc(ev.note)}</p>
          </article>`).join("")}
      </div>
    </div>`).join("");

  const story = C.story.map((s) => `
    <li><span class="dot" aria-hidden="true"></span>
      <p class="story-when">${esc(s.when)}</p>
      <h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join("");

  const switcher = C.showThemeSwitcher ? `
    <details class="switcher">
      <summary>🎨 Theme: ${esc(T.name)}</summary>
      <ul>
        ${THEMES.map((t) => `<li><a href="${t.page}"${t.id === T.id ? ' aria-current="page"' : ""}>
          <span class="sw" style="background:linear-gradient(135deg,${t.swatch.join(",")})"></span>${esc(t.name)}</a></li>`).join("")}
        <li><a href="index.html">See all themes</a></li>
      </ul>
    </details>` : "";

  document.getElementById("app").innerHTML = `
  <a class="skip" href="#main">Skip to content</a>

  <div id="intro" class="intro" role="dialog" aria-modal="true" aria-labelledby="intro-title">
    <div class="intro-card">
      ${logo("intro-logo")}
      <p class="ganesh" lang="hi">॥ श्री गणेशाय नमः ॥</p>
      <p class="intro-small">Together with their families</p>
      <h1 id="intro-title" class="names">${esc(C.groom)} <span class="amp">&amp;</span> ${esc(C.bride)}</h1>
      <p class="intro-small">invite you to celebrate their wedding</p>
      <p class="intro-date">${esc(C.dateText)}</p>
      <button id="open-invite" class="btn primary">Open Invitation</button>
    </div>
  </div>

  <header class="nav">
    <a href="#home" class="brand" aria-label="Home">${logo("nav-logo")}<span>${esc(C.groom[0])}<span class="amp">&amp;</span>${esc(C.bride[0])}</span></a>
    <button class="menu-btn" aria-expanded="false" aria-controls="menu" aria-label="Open menu">☰</button>
    <nav id="menu" aria-label="Sections">
      <a href="#story">Our Story</a><a href="#events">Events</a><a href="#venue">Venue</a>
      <a href="#travel">Travel</a><a href="#gallery">Gallery</a><a href="#rsvp" class="nav-cta">RSVP</a>
    </nav>
  </header>

  <main id="main" tabindex="-1">
    <section id="home" class="hero">
      <div class="hero-media">
        <picture>
          <source media="(min-width: 900px)" srcset="photos/${T.hero.wide}.jpg">
          <img src="photos/${T.hero.tall}.jpg" alt="${esc(C.groom)} and ${esc(C.bride)} together">
        </picture>
      </div>
      <div class="hero-text">
        ${motif(T.motif, "hero-motif")}
        <p class="hindi" lang="hi">शुभ विवाह</p>
        <h2 class="names">${esc(C.groom)} <span class="amp">&amp;</span> ${esc(C.bride)}</h2>
        <p class="hero-sub">are getting married</p>
        <p class="hero-date">${esc(C.dateText)} · ${esc(C.placeShort)}</p>
        <div class="countdown" aria-label="Time until the wedding">
          <div><span id="cd-d">--</span><small>Days</small></div>
          <div><span id="cd-h">--</span><small>Hours</small></div>
          <div><span id="cd-m">--</span><small>Mins</small></div>
          <div><span id="cd-s">--</span><small>Secs</small></div>
        </div>
        <a href="#rsvp" class="btn primary">RSVP Now</a>
      </div>
    </section>

    <section class="band" style="--band:url('photos/${C.bandPhoto}.jpg')">
      <div class="band-inner">
        <p class="band-hindi" lang="hi">${esc(C.quoteHindi)}</p>
        <p class="band-en">${esc(C.quote)}</p>
      </div>
    </section>

    <section id="story" class="section story">
      ${divider()}<h2 class="title">Our Story</h2>
      <ol class="timeline">${story}</ol>
    </section>

    <section id="events" class="section events">
      ${divider()}<h2 class="title">Wedding Celebrations</h2>
      <p class="note">Exact timings will be shared soon.</p>
      ${events}
      <div class="cal-links">
        <a id="gcal" class="btn ghost" target="_blank" rel="noopener">Add to Google Calendar</a>
        <button id="ics" class="btn ghost">Add to Apple / Outlook</button>
      </div>
    </section>

    <section id="venue" class="section venue">
      ${divider()}<h2 class="title">Venue</h2>
      <div class="venue-grid">
        <div class="venue-info">
          <h3>${esc(C.venueName)}</h3>
          <address>${esc(C.venueAddress)}</address>
          <a class="btn primary" target="_blank" rel="noopener"
             href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(C.venueName + " " + C.venueAddress)}">Get Directions</a>
        </div>
        <iframe class="map" title="Map of ${esc(C.venueName)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
          src="https://maps.google.com/maps?q=${encodeURIComponent(C.venueName + ", " + C.venueAddress)}&amp;z=13&amp;output=embed"></iframe>
      </div>
    </section>

    <section id="travel" class="section travel">
      ${divider()}<h2 class="title">Getting There</h2>
      <div class="cards">
        ${C.travel.map((x) => `<div class="card"><div class="card-icon" aria-hidden="true">${esc(x.icon)}</div>
          <h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></div>`).join("")}
      </div>
    </section>

    <section id="gallery" class="section gallery">
      ${divider()}<h2 class="title">Moments</h2>
      <div class="gallery-grid">
        ${C.gallery.map((p, i) => `<button class="g-item" data-i="${i}" aria-label="Open photo: ${esc(p.alt)}">
          <img src="photos/${p.id}-sm.jpg" alt="${esc(p.alt)}" loading="lazy"></button>`).join("")}
      </div>
    </section>

    <section id="rsvp" class="section rsvp">
      ${divider()}<h2 class="title">RSVP</h2>
      <p class="note">Kindly reply by <strong>${esc(C.rsvpBy)}</strong>.</p>
      <form id="rsvp-form" novalidate>
        <div class="field"><label for="name">Your name *</label>
          <input id="name" name="name" required maxlength="80" autocomplete="name"></div>
        <div class="field"><label for="phone">Phone / WhatsApp *</label>
          <input id="phone" name="phone" required maxlength="20" inputmode="tel" autocomplete="tel"></div>
        <fieldset class="field"><legend>Will you join us? *</legend>
          <label class="choice"><input type="radio" name="attending" value="Yes" required> Joyfully accept</label>
          <label class="choice"><input type="radio" name="attending" value="No"> Regretfully decline</label>
        </fieldset>
        <div id="attend-extra">
          <div class="field"><label for="guests">Number of guests (including you)</label>
            <input id="guests" name="guests" type="number" min="1" max="20" value="1"></div>
          <fieldset class="field"><legend>Which days?</legend>
            <label class="choice"><input type="checkbox" name="days" value="11 Feb" checked> Thu, 11 Feb</label>
            <label class="choice"><input type="checkbox" name="days" value="12 Feb" checked> Fri, 12 Feb</label>
          </fieldset>
        </div>
        <div class="field"><label for="message">Blessings / message for us</label>
          <textarea id="message" name="message" rows="3" maxlength="500"></textarea></div>
        <div class="hp" aria-hidden="true"><label for="website">Website</label>
          <input id="website" name="website" tabindex="-1" autocomplete="off"></div>
        <button type="submit" class="btn primary" id="rsvp-submit">Send RSVP</button>
        <p id="rsvp-status" class="status" role="status" aria-live="polite"></p>
      </form>
    </section>
  </main>

  <footer class="footer">
    ${logo("footer-logo")}
    <p class="names">${esc(C.groom)} <span class="amp">&amp;</span> ${esc(C.bride)}</p>
    <p lang="hi">आपकी उपस्थिति हमारा सौभाग्य</p>
    <p class="small">Your presence is our blessing · ${esc(C.hashtag)}</p>
  </footer>

  ${switcher}

  <div id="lightbox" class="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer" hidden>
    <button class="lb-close" aria-label="Close">×</button>
    <button class="lb-prev" aria-label="Previous photo">‹</button>
    <img alt="">
    <button class="lb-next" aria-label="Next photo">›</button>
  </div>`;

  // ---------- Midnight: twinkling stars ----------
  if (T.id === "midnight") {
    const sky = document.createElement("div");
    sky.className = "sky";
    sky.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 70; i++) {
      const s = document.createElement("i");
      s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;animation-delay:${(Math.random() * 4).toFixed(2)}s;`;
      sky.appendChild(s);
    }
    document.body.prepend(sky);
  }

  // ---------- Intro ----------
  const intro = $("#intro");
  document.body.classList.add("locked");
  $("#open-invite").focus();
  $("#open-invite").addEventListener("click", () => {
    intro.classList.add("opened");
    document.body.classList.remove("locked");
    setTimeout(() => intro.remove(), 900);
    $("#main").focus({ preventScroll: true });
  });

  // ---------- Menu ----------
  const menuBtn = $(".menu-btn"), menu = $("#menu");
  menuBtn.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  menu.addEventListener("click", (e) => {
    if (e.target.tagName === "A") { menu.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }
  });

  // ---------- Countdown ----------
  const target = new Date(C.weddingStart).getTime();
  const pad = (n) => String(n).padStart(2, "0");
  function tick() {
    let d = Math.max(0, target - Date.now());
    const days = Math.floor(d / 864e5); d -= days * 864e5;
    const h = Math.floor(d / 36e5); d -= h * 36e5;
    const m = Math.floor(d / 6e4); d -= m * 6e4;
    $("#cd-d").textContent = days;
    $("#cd-h").textContent = pad(h);
    $("#cd-m").textContent = pad(m);
    $("#cd-s").textContent = pad(Math.floor(d / 1e3));
  }
  tick(); setInterval(tick, 1000);

  // ---------- Calendar ----------
  const cal = C.calendar;
  const fullVenue = C.venueName + ", " + C.venueAddress;
  $("#gcal").href = "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    "&text=" + encodeURIComponent(cal.title) + "&dates=" + cal.startDate + "/" + cal.endDate +
    "&location=" + encodeURIComponent(fullVenue) + "&details=" + encodeURIComponent(location.href.split("#")[0]);
  $("#ics").addEventListener("click", () => {
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding//EN", "BEGIN:VEVENT",
      "UID:" + cal.startDate + "-wedding@invite", "DTSTAMP:20261110T000000Z",
      "DTSTART;VALUE=DATE:" + cal.startDate, "DTEND;VALUE=DATE:" + cal.endDate,
      "SUMMARY:" + cal.title, "LOCATION:" + fullVenue.replace(/([,;])/g, "\\$1"),
      "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "wedding.ics"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  // ---------- Lightbox ----------
  const lb = $("#lightbox"), lbImg = $("img", lb);
  let cur = 0, lastFocus = null;
  const show = (i) => {
    cur = (i + C.gallery.length) % C.gallery.length;
    lbImg.src = "photos/" + C.gallery[cur].id + ".jpg";
    lbImg.alt = C.gallery[cur].alt;
  };
  const closeLb = () => { lb.hidden = true; lastFocus && lastFocus.focus(); };
  document.querySelectorAll(".g-item").forEach((b) => b.addEventListener("click", () => {
    lastFocus = b; show(+b.dataset.i); lb.hidden = false; $(".lb-close", lb).focus();
  }));
  $(".lb-close", lb).addEventListener("click", closeLb);
  $(".lb-prev", lb).addEventListener("click", () => show(cur - 1));
  $(".lb-next", lb).addEventListener("click", () => show(cur + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") show(cur - 1);
    if (e.key === "ArrowRight") show(cur + 1);
  });

  // ---------- Reveal on scroll ----------
  const io = new IntersectionObserver((en) => en.forEach((x) => {
    if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); }
  }), { threshold: 0.1 });
  document.querySelectorAll(".section").forEach((s) => io.observe(s));

  // ---------- RSVP ----------
  const form = $("#rsvp-form"), status = $("#rsvp-status"), extra = $("#attend-extra");
  form.addEventListener("change", (e) => {
    if (e.target.name === "attending") extra.hidden = e.target.value === "No";
  });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.className = "status";
    const fd = new FormData(form);
    if (fd.get("website")) return; // bot trap
    const name = (fd.get("name") || "").trim();
    const phone = (fd.get("phone") || "").trim();
    const attending = fd.get("attending");
    const fail = (msg) => { status.textContent = msg; status.classList.add("err"); };
    if (!name || !phone || !attending) return fail("Please fill your name, phone and reply.");
    if (!/^[+\d][\d\s\-()]{6,19}$/.test(phone)) return fail("Please enter a valid phone number.");
    const yes = attending === "Yes";
    const payload = new URLSearchParams({
      name: name.slice(0, 80), phone: phone.slice(0, 20), attending,
      guests: String(yes ? Math.min(20, Math.max(1, parseInt(fd.get("guests"), 10) || 1)) : 0),
      days: yes ? fd.getAll("days").join(", ") : "",
      message: (fd.get("message") || "").trim().slice(0, 500),
      theme: T.id
    });
    const btn = $("#rsvp-submit");
    btn.disabled = true; status.textContent = "Sending…";
    try {
      if (C.rsvpEndpoint) {
        // Apps Script sends no CORS headers, so the request is fire-and-forget.
        await fetch(C.rsvpEndpoint, { method: "POST", mode: "no-cors", body: payload });
      } else {
        console.info("RSVP (test mode, no endpoint set):", Object.fromEntries(payload));
      }
      form.reset(); extra.hidden = false;
      status.textContent = yes
        ? "Thank you, " + name + "! We can’t wait to celebrate with you. 🎉"
        : "Thank you, " + name + ". We’ll miss you, and we’re grateful for your blessings. 🙏";
      status.classList.add("ok");
    } catch (err) {
      fail("Could not send. Please check your internet and try again.");
    } finally {
      btn.disabled = false;
    }
  });
})();
