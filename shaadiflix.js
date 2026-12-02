/* SHAADIFLIX: a streaming-app style wedding invite.
 * Flow: Who's watching? -> "ta-dum" intro -> personalised home with rows,
 * trailer player, detail modals, location and RSVP.
 */
(function () {
  "use strict";
  const C = window.CONFIG, FX = window.MSFx;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const photo = (id, sm) => `photos/${id}${sm ? "-sm" : ""}.jpg`;
  const root = $("#sf-root");
  const IG = C.insta;
  // Cast photos come from config.js (shaadiflix.cast). The first one is the main photo.
  const CAST = (C.shaadiflix && C.shaadiflix.cast) || { groom: IG.groom, bride: IG.bride };

  // ---------- Profiles ----------
  // Each profile's hero slideshow mixes couple photos with a solo portrait of "their" lead.
  const PROFILES = [
    { id: "bride", name: "Shruti's Family", sub: "Bride's side", color: "#e50914", face: 0,
      greet: "Jai Shree Shyam! 🙏", line: "Hamari beti ki shaadi hai. Zaroor aana!" },
    { id: "groom", name: "Mukul's Family", sub: "Groom's side", color: "#2f7cf6", face: 1,
      greet: "Sat Sri Akal ji! 🙏", line: "Saade munde da viah aa. Zaroor aana ji!" },
    { id: "friends", name: "Friends", sub: "The squad", color: "#f5c518", face: 2,
      greet: "Hey friends! 👋", line: "Two engineers are shipping their biggest launch yet, and you're on the guest list." }
  ];
  // Background photos per profile come from config.js (shaadiflix.hero).
  const HERO = (C.shaadiflix && C.shaadiflix.hero) || {};
  const HERO_POS = (C.shaadiflix && C.shaadiflix.heroPos) || {};
  PROFILES.forEach((p) => { let h = HERO[p.id]; if (typeof h === "string") h = HERO[h]; p.hero = (h && h.length) ? h : ["6987"]; });
  const FACES = [
    '<circle cx="35" cy="40" r="5"/><circle cx="65" cy="40" r="5"/><path d="M30 62 Q50 80 70 62" stroke-width="6" fill="none"/>',
    '<rect x="28" y="36" width="12" height="6" rx="3"/><rect x="60" y="36" width="12" height="6" rx="3"/><path d="M32 60 Q50 76 68 60" stroke-width="6" fill="none"/>',
    '<circle cx="35" cy="40" r="5"/><path d="M58 40 h14" stroke-width="6"/><path d="M34 62 Q50 72 66 58" stroke-width="6" fill="none"/>',
    '<circle cx="35" cy="42" r="6"/><circle cx="65" cy="42" r="6"/><ellipse cx="50" cy="66" rx="9" ry="7"/>'
  ];
  const avatar = (p, cls) => `<span class="sf-av ${cls || ""}" style="--c:${p.color}" aria-hidden="true">
    <svg viewBox="0 0 100 100"><g fill="#fff" stroke="#fff" stroke-linecap="round">${FACES[p.face]}</g></svg></span>`;

  // "Bonus Features" row: each tile opens the detail modal with one lib/extras.js widget.
  const BONUS = [
    { id: "scratch", name: "Scratch & Win: The Date", sub: "Exclusive reveal", tag: "New", icon: "🎟️", colors: ["#e50914", "#3a0306"],
      blurb: "One golden ticket. One date. Scratch the foil to find out when the finale premieres." },
    { id: "dress", name: "Costume Department", sub: "What to wear, per episode", tag: "Behind the scenes", icon: "👗", colors: ["#b8860b", "#3d1f00"],
      blurb: "Wardrobe notes for every episode. Pick a day, see the colours, and tick off your look." },
    { id: "team", name: "Choose your Team", sub: "Make your badge", tag: "Interactive", icon: "🏅", colors: ["#6a3d9a", "#1b0b2e"],
      blurb: "Ladkiwale, ladkewale, or just here for the food? Pick your side and download your badge." }
  ];

  let profile = PROFILES.find((p) => p.id === localStorage.getItem("sf-profile"));
  // Home countdown timer. Cleared on every screen change so old timers stop.
  let cdTimer = 0;

  // ---------- "Ta-dum" sound: the real one from music/intro.mp3, else a WebAudio stand-in ----------
  const INTRO_SND = (C.shaadiflix && C.shaadiflix.introSound) || "music/intro.mp3";
  const introAudio = (!FX.reduce && INTRO_SND) ? new Audio(INTRO_SND) : null;
  if (introAudio) introAudio.preload = "auto";
  function tadum() {
    if (FX.reduce) return;
    if (introAudio) {
      try { introAudio.currentTime = window.SFIntro ? window.SFIntro.SOUND_START : .36; } catch (e) { /* not loaded yet */ }
      introAudio.volume = 1;
      return void introAudio.play().catch(synthTadum);
    }
    synthTadum();
  }
  function synthTadum() {
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      const hit = (t, f, dur, vol) => {
        const o = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter();
        o.type = "sawtooth"; o.frequency.setValueAtTime(f, ac.currentTime + t);
        o.frequency.exponentialRampToValueAtTime(f * .5, ac.currentTime + t + dur);
        lp.type = "lowpass"; lp.frequency.value = 600;
        g.gain.setValueAtTime(0, ac.currentTime + t);
        g.gain.linearRampToValueAtTime(vol, ac.currentTime + t + .02);
        g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + t + dur);
        o.connect(lp).connect(g).connect(ac.destination);
        o.start(ac.currentTime + t); o.stop(ac.currentTime + t + dur + .05);
      };
      hit(0, 110, .35, .35); hit(0, 55, .5, .3);
      hit(.42, 82, 1.6, .45); hit(.42, 41, 1.8, .4);
    } catch (e) { /* audio is optional */ }
  }

  // ---------- Screen 1: Who's watching? ----------
  function showProfiles() {
    clearInterval(cdTimer);
    document.title = "Who's watching? · SHAADIFLIX";
    root.innerHTML = `
      <section class="sf-who" aria-labelledby="who-h">
        <div class="sf-brand sf-brand-lg" aria-hidden="true">SHAADIFLIX</div>
        <h1 id="who-h">Who's watching?</h1>
        <ul class="sf-profiles">
          ${PROFILES.map((p, i) => `<li style="--i:${i}"><button class="sf-prof" data-id="${p.id}">
            ${avatar(p)}<span class="sf-prof-name">${esc(p.name)}</span><span class="sf-prof-sub">${esc(p.sub)}</span>
          </button></li>`).join("")}
        </ul>
        <p class="sf-who-note">Pick your side of the family 😉</p>
      </section>`;
    $$(".sf-prof").forEach((b) => b.addEventListener("click", () => {
      profile = PROFILES.find((p) => p.id === b.dataset.id);
      localStorage.setItem("sf-profile", profile.id);
      b.classList.add("chosen");
      tadum();
      showIntro();
    }));
    $(".sf-prof").focus();
  }

  // ---------- Screen 2: intro sting ----------
  function showIntro() {
    clearInterval(cdTimer);
    if (FX.reduce || !window.SFIntro) { setTimeout(showHome, 50); return; }
    // Netflix-style ident on a full-screen canvas (lib/sf-intro.js), in step with the ta-dum.
    root.innerHTML = `<div class="sf-intro" aria-hidden="true"><canvas class="sf-intro-cv"></canvas></div>`;
    let left = false;
    const go = () => { if (left) return; left = true; showHome(); };
    const run = window.SFIntro.play($(".sf-intro-cv"), { onDone: go });
    $(".sf-intro").addEventListener("click", () => { run.stop(); });
  }

  // ---------- Screen 3: home ----------
  function card(kind, i, html, extra) {
    return `<li class="sf-item"><button class="sf-card sf-${kind}" data-kind="${kind}" data-i="${i}" ${extra || ""}>${html}</button></li>`;
  }
  function row(id, title, items, cls) {
    return `<section class="sf-row ${cls || ""}" id="${id}" aria-labelledby="${id}-h">
      <h2 id="${id}-h" class="sf-row-title">${title}</h2>
      <div class="sf-slider">
        <button class="sf-arrow prev" aria-label="Scroll left">‹</button>
        <ul class="sf-track">${items}</ul>
        <button class="sf-arrow next" aria-label="Scroll right">›</button>
      </div>
    </section>`;
  }
  // Episodes for this profile: config shaadiflix.events[profile] (or a name pointing at another list), else C.events.
  const eventDays = () => { const E = (C.shaadiflix && C.shaadiflix.events) || {}; let L = profile && E[profile.id]; if (typeof L === "string") L = E[L]; return L || C.events; };
  const allEvents = () => eventDays().flatMap((d, di) => d.items.map((e) => Object.assign({ day: d.day, short: d.short, di }, e)));

  function showHome() {
    const P = profile;
    document.title = "SHAADIFLIX · Mukul & Shruti: The Finale";
    const evs = allEvents();
    const top10 = C.gallery.slice(0, 10);

    const storyCards = C.story.map((s, i) => card("story", i, `
      ${s.split ? `<span class="sf-duo">${s.split.map((x, j) => `<span class="sf-duo-f f${j}"><img src="${photo(x, 1)}" alt="" loading="lazy"></span>`).join('<i class="sf-duo-h" aria-hidden="true">♥</i>')}</span>` : `<img src="${photo(s.photo, 1)}" alt="" loading="lazy"${s.pos ? ` style="object-position:${s.pos}"` : ""}>`}
      <span class="sf-card-shade"></span>
      <span class="sf-card-label"><b>${esc(s.season)}</b> ${esc(s.title)}</span>
      <span class="sf-progress"><i style="width:100%"></i></span>`)).join("") +
      card("story", -1, `<span class="sf-soon-art"><span>Season Finale</span><b>Coming 11 Feb 2027</b></span>
        <span class="sf-card-label"><b>Season 5</b> The Wedding</span><span class="sf-progress"><i style="width:4%"></i></span>`);

    const epCards = evs.map((e, i) => card("ep", i, `
      <span class="sf-ep-art" style="--a:${e.colors[0]};--b:${e.colors[1]}">
        <span class="sf-ep-no">E${i + 1}</span>
        ${window.SFArt ? window.SFArt.bg(e.art || e.id) : ""}
        <span class="sf-ep-icon" aria-hidden="true">${window.SFArt ? window.SFArt.icon(e.art || e.id) : e.icon}</span>
        <span class="sf-ep-name${e.name.length > 10 ? " long" : ""}">${esc(e.name)}</span>
        <span class="sf-ep-hi" lang="hi">${esc(e.hindi)}</span>
      </span>
      <span class="sf-ep-meta">${esc(e.short)} · ${esc(e.time)}</span>`)).join("");

    const topCards = top10.map((g, i) => card("top", i, `
      <span class="sf-top-num" aria-hidden="true">${i + 1}</span>
      <img src="${photo(g.id, 1)}" alt="${esc(g.alt)}" loading="lazy">`)).join("");

    const tagCards = C.lovetags.map((t, i) => card("tag", i, `
      <span class="sf-tag">${esc(t.tag)}</span><span class="sf-tag-why">${esc(t.why)}</span>
      <span class="sf-tag-copy">Tap to copy</span>`)).join("");

    // "Travel Diaries": same place, two cameras. Tile shows her shot; hover/focus slides in his.
    const tripCards = IG.trips.map((t, i) => card("trip", i, `
      <img class="sf-trip-s" src="${photo(t.s, 1)}" alt="" loading="lazy">
      <img class="sf-trip-m" src="${photo(t.m, 1)}" alt="" loading="lazy">
      <span class="sf-trip-cam l" aria-hidden="true">Her cam</span><span class="sf-trip-cam r" aria-hidden="true">His cam</span>
      <span class="sf-trip-pov" aria-hidden="true">2 POV</span>
      <span class="sf-card-shade"></span>
      <span class="sf-card-label"><b>E${i + 1} · ${esc(t.region)}</b> ${esc(t.place)}</span>`,
      `aria-label="Episode ${i + 1}: ${esc(t.place)}, ${esc(t.region)}. Shruti's and Mukul's photos"`)).join("");

    const cast = [
      { n: C.groomFull, r: "as The Groom", img: CAST.groom[0].id },
      { n: C.brideFull, r: "as The Bride", img: CAST.bride[0].id },
      { n: "You", r: "Special Appearance", img: null, hint: "Tap to RSVP" }
    ];
    const castCards = cast.map((c, i) => card("cast", i, `
      <span class="sf-cast-img">${c.img ? `<img src="${photo(c.img, 1)}" alt="" loading="lazy">` : avatar(P, "sf-av-xl")}</span>
      <span class="sf-cast-n">${esc(c.n)}</span><span class="sf-cast-r">${esc(c.r)}</span>${c.hint ? `<span class="sf-cast-h">${esc(c.hint)}</span>` : ""}`)).join("");

    const bonusCards = BONUS.map((b, i) => card("bonus", i, `
      <span class="sf-bonus-art" style="--a:${b.colors[0]};--b:${b.colors[1]}">
        <span class="sf-bonus-tag">${esc(b.tag)}</span>
        ${window.SFArt ? window.SFArt.bg(b.id) : ""}
        <span class="sf-bonus-icon" aria-hidden="true">${window.SFArt ? window.SFArt.icon(b.id) : b.icon}</span>
        <span class="sf-bonus-name">${esc(b.name)}</span>
        <span class="sf-bonus-sub">${esc(b.sub)}</span>
      </span>`, `aria-label="Bonus feature: ${esc(b.name)}. ${esc(b.sub)}"`)).join("");

    const cal = FX.calendarLinks(C);

    root.innerHTML = `
    <header class="sf-nav" id="sf-nav">
      <a href="#top" class="sf-brand" aria-label="SHAADIFLIX home">SHAADIFLIX</a>
      <nav class="sf-links" aria-label="Sections">
        <a href="#row-story">Our Story</a><a href="#row-bonus">Extras</a><a href="#row-ep">Episodes</a>
        <a href="#location">Location</a><a href="#rsvp" class="sf-link-cta">RSVP</a>
      </nav>
      <div class="sf-me">
        <button class="sf-me-btn" aria-haspopup="true" aria-expanded="false" aria-label="Profile menu: ${esc(P.name)}">${avatar(P, "sf-av-sm")}<span aria-hidden="true">▾</span></button>
        <div class="sf-menu" hidden>
          ${PROFILES.filter((x) => x.id !== P.id).map((x) => `<button data-switch="${x.id}">${avatar(x, "sf-av-xs")}${esc(x.name)}</button>`).join("")}
          <hr><button data-switch="">Switch profile</button>
        </div>
      </div>
    </header>

    <main id="sf-main" tabindex="-1">
      <section class="sf-hero" id="top">
        <div class="sf-hero-bg" aria-hidden="true">
          ${P.hero.map((h, i) => `<img src="${photo(h)}" alt="" style="--i:${i};--n:${P.hero.length}${HERO_POS[h] ? `;object-position:${HERO_POS[h]}` : ""}">`).join("")}
        </div>
        <div class="sf-hero-copy">
          <p class="sf-series"><span class="sf-s">S</span> S E R I E S</p>
          <h1 class="sf-title"><span>Mukul</span><span class="sf-amp">&amp;</span><span>Shruti</span></h1>
          <p class="sf-top10"><span class="sf-top-badge">TOP<b>10</b></span> #1 in Weddings Today</p>
          <p class="sf-greet"><b>${esc(P.greet)}</b> ${esc(P.line)}</p>
          <p class="sf-meta"><span class="sf-match">100% Match</span><span>2027</span><span class="sf-pill">U</span><span>2 Days</span><span class="sf-pill">HD</span><span class="sf-pill">Dolby Dhol</span></p>
          <p class="sf-syn">Two Amazon engineers meet at Seattle, and come home for the biggest finale of their lives.</p>
          <div class="sf-btns">
            <button class="sf-btn play" id="play-trailer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z" fill="currentColor"/></svg>Play Trailer</button>
            <button class="sf-btn info" id="more-info"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 11v6M12 7.5v.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>More Info</button>
            <a class="sf-btn list" href="#rsvp"><span aria-hidden="true">＋</span> RSVP</a>
          </div>
          <p class="sf-genres">Romance · Desi · Feel-good · Bhangra-heavy · Based on a true story</p>
        </div>
        <div class="sf-rating" aria-hidden="true">U · All ages</div>
        <div class="sf-hero-cd" aria-label="Premiere countdown"><span>Premieres in</span><b id="cd">–</b></div>
      </section>

      <div class="sf-rows">
        ${row("row-story", `Continue Watching for ${esc(P.name)}`, storyCards)}
        ${row("row-bonus", "Bonus Features · Extras", bonusCards, "sf-row-bonus")}
        ${row("row-ep", "The Season Finale · Episodes", epCards, "sf-row-ep")}
        ${row("row-tags", "Lovetags · Use them on your posts", tagCards, "sf-row-tags")}
        ${row("row-cast", "Cast", castCards, "sf-row-cast")}

        <section class="sf-bill sf-logo-bill" aria-labelledby="logo-h">
          <div class="sf-logo-art" id="logo-art"></div>
          <div>
            <p class="sf-kicker">Official Poster</p>
            <h2 id="logo-h">Our story, in one monogram</h2>
            <p>Seattle skyline, a marigold toran, our love for painting, gaming, badminton and cycling, and the laptops where it all began.</p>
            <a class="sf-btn info" href="assets/logo.png" download>Download monogram</a>
          </div>
        </section>

        <section class="sf-bill sf-loc" id="location" aria-labelledby="loc-h">
          <div class="sf-loc-info">
            <p class="sf-kicker">Filming Location</p>
            <h2 id="loc-h">${esc(C.venueName)}</h2>
            <address>${esc(C.venueAddress)}</address>
            <div class="sf-btns">
              <a class="sf-btn play" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(C.venueName + " " + C.venueAddress)}">Get Directions</a>
              <a class="sf-btn info" target="_blank" rel="noopener" href="${cal.google}">Add to Calendar</a>
              <button class="sf-btn info" id="ics">Apple / Outlook</button>
            </div>
            <ul class="sf-travel">
              ${C.travel.map((t) => `<li><b>${esc(t.icon)} ${esc(t.title)}</b><span>${esc(t.text)}</span></li>`).join("")}
            </ul>
          </div>
          <iframe class="sf-map" title="Map of ${esc(C.venueName)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
            src="https://maps.google.com/maps?q=${encodeURIComponent(C.venueName + ", " + C.venueAddress)}&amp;z=12&amp;output=embed"></iframe>
        </section>

        <section class="sf-bill sf-rsvp" id="rsvp" aria-labelledby="rsvp-h">
          <div class="sf-rsvp-copy">
            <p class="sf-kicker">Live Premiere</p>
            <h2 id="rsvp-h">Will you be watching <em>live</em>?</h2>
            <p>Two episodes. One love story. Kindly reply by <b>${esc(C.rsvpBy)}</b>.</p>
            <div class="sf-cd-big" aria-live="off">
              <div><b id="cd-d">–</b><span>Days</span></div><div><b id="cd-h">–</b><span>Hrs</span></div>
              <div><b id="cd-m">–</b><span>Min</span></div><div><b id="cd-s">–</b><span>Sec</span></div>
            </div>
          </div>
          <div class="sf-rsvp-box" id="rsvp-box"></div>
        </section>
      </div>
    </main>

    <footer class="sf-foot">
      <div class="sf-brand">SHAADIFLIX</div>
      <p>Questions? WhatsApp the bride or groom.</p>
      <p class="sf-small">#MuSkurahat · Made with ❤️ in Seattle by two software engineers.<br>A fan-made parody for our wedding. Not affiliated with any streaming service.</p>
    </footer>

    <div class="sf-modal" id="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" hidden>
      <div class="sf-modal-box">
        <button class="sf-x" aria-label="Close">×</button>
        <div class="sf-modal-body"></div>
      </div>
    </div>

    <div class="sf-player" id="player" role="dialog" aria-modal="true" aria-label="Trailer" hidden></div>
    <div class="sf-toast" role="status" aria-live="polite"></div>`;

    $("#logo-art").innerHTML = window.MSLogo({ animate: true });
    $("#ics").addEventListener("click", cal.ics);
    wireNav(); wireRows(); wireModal(); wireTrailer();

    window.MSRsvp.mount($("#rsvp-box"), {
      source: "shaadiflix-" + P.id, submitLabel: "▶  Confirm my seat",
      onSuccess: (yes) => { if (yes) FX.confetti({ colors: ["#e50914", "#fff", "#f5c518", "#b20710"] }); }
    });

    clearInterval(cdTimer);
    cdTimer = FX.countdown(C.weddingStart, (t) => {
      $("#cd").textContent = `${t.d}d ${t.h}h ${t.m}m`;
      $("#cd-d").textContent = t.d; $("#cd-h").textContent = t.h;
      $("#cd-m").textContent = String(t.m).padStart(2, "0"); $("#cd-s").textContent = String(t.s).padStart(2, "0");
    });
    FX.reveal(".sf-row, .sf-bill");
    $("#sf-main").focus({ preventScroll: true });
    scrollTo(0, 0);
  }

  // ---------- Nav ----------
  function wireNav() {
    const nav = $("#sf-nav");
    const onScroll = () => nav.classList.toggle("solid", scrollY > 40);
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
    const btn = $(".sf-me-btn"), menu = $(".sf-menu");
    btn.addEventListener("click", () => {
      const open = menu.hidden; menu.hidden = !open; btn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", (e) => { if (!e.target.closest(".sf-me")) { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); } });
    $$("[data-switch]", menu).forEach((b) => b.addEventListener("click", () => {
      const id = b.dataset.switch;
      if (!id) { localStorage.removeItem("sf-profile"); showProfiles(); return; }
      profile = PROFILES.find((p) => p.id === id); localStorage.setItem("sf-profile", id);
      tadum(); showIntro();
    }));
  }

  // ---------- Rows ----------
  function wireRows() {
    $$(".sf-slider").forEach((s) => {
      const tr = $(".sf-track", s);
      $(".prev", s).addEventListener("click", () => tr.scrollBy({ left: -tr.clientWidth * .85, behavior: "smooth" }));
      $(".next", s).addEventListener("click", () => tr.scrollBy({ left: tr.clientWidth * .85, behavior: "smooth" }));
    });
    $$(".sf-card").forEach((c) => c.addEventListener("click", () => {
      const i = +c.dataset.i, k = c.dataset.kind;
      if (k === "tag") return copyTag(C.lovetags[i].tag);
      if (k === "cast" && i === 2) return $("#rsvp").scrollIntoView({ behavior: "smooth" });
      openDetail(k, i, c);
    }));
  }
  function toast(msg) {
    const t = $(".sf-toast"); t.textContent = msg; t.classList.add("on");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), 2200);
  }
  function copyTag(tag) {
    (navigator.clipboard ? navigator.clipboard.writeText(tag) : Promise.reject())
      .then(() => toast(`Copied ${tag}`), () => toast(tag));
  }

  // ---------- Detail modal ----------
  let lastFocus = null, galleryIdx = 0;
  function wireModal() {
    const m = $("#modal");
    $(".sf-x", m).addEventListener("click", closeModal);
    m.addEventListener("click", (e) => { if (e.target === m) closeModal(); });
    document.addEventListener("keydown", (e) => {
      if (m.hidden) return;
      if (e.key === "Escape") closeModal();
      if (m.dataset.kind === "top") {
        if (e.key === "ArrowRight") renderPhoto(galleryIdx + 1);
        if (e.key === "ArrowLeft") renderPhoto(galleryIdx - 1);
      }
      if (m.dataset.kind === "trip") {
        if (e.key === "ArrowRight") renderTrip(tripIdx + 1);
        if (e.key === "ArrowLeft") renderTrip(tripIdx - 1);
      }
    });
  }
  // Mouse or touch users should not see a card stay "clicked" when focus comes back to it.
  let lastPointer = false;
  document.addEventListener("pointerdown", () => { lastPointer = true; }, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Tab" || e.key.startsWith("Arrow")) { lastPointer = false; $$(".sf-quiet").forEach((x) => x.classList.remove("sf-quiet")); } }, true);
  function quietFocus(el) { el.classList.add("sf-quiet"); el.focus({ preventScroll: true }); el.addEventListener("blur", () => el.classList.remove("sf-quiet"), { once: true }); }
  function closeModal() {
    const m = $("#modal"); m.classList.remove("on");
    setTimeout(() => { m.hidden = true; if (lastFocus) { if (lastPointer) quietFocus(lastFocus); else lastFocus.focus(); } }, 250);
  }
  function openModal(kind, html) {
    const m = $("#modal"); m.dataset.kind = kind;
    $(".sf-modal-body", m).innerHTML = html;
    m.hidden = false; requestAnimationFrame(() => m.classList.add("on"));
    $(".sf-x", m).focus();
  }
  function renderPhoto(i) {
    galleryIdx = (i + C.gallery.length) % C.gallery.length;
    const g = C.gallery[galleryIdx];
    $(".sf-modal-body").innerHTML = `
      <div class="sf-photo-view"><img src="${photo(g.id)}" alt="${esc(g.alt)}">
        <button class="sf-pv prev" aria-label="Previous photo">‹</button><button class="sf-pv next" aria-label="Next photo">›</button></div>
      <div class="sf-m-pad"><h2 id="modal-title" class="sf-m-title">Moment #${galleryIdx + 1}</h2><p>${esc(g.alt)}</p></div>`;
    $(".sf-pv.prev").addEventListener("click", () => renderPhoto(galleryIdx - 1));
    $(".sf-pv.next").addEventListener("click", () => renderPhoto(galleryIdx + 1));
  }
  // Travel Diaries modal: her shot and his shot of the same place, side by side.
  let tripIdx = 0;
  function renderTrip(i, focusSel) {
    const n = IG.trips.length;
    tripIdx = (i + n) % n;
    const t = IG.trips[tripIdx];
    $(".sf-modal-body").innerHTML = `
      <div class="sf-m-hero sf-m-pair">
        <figure><img src="${photo(t.s)}" alt="${esc(`Shruti at ${t.place}, ${t.region}`)}"><figcaption>Her cam · Shruti</figcaption></figure>
        <figure><img src="${photo(t.m)}" alt="${esc(`Mukul at ${t.place}, ${t.region}`)}"><figcaption>His cam · Mukul</figcaption></figure>
        <button class="sf-pv prev" aria-label="Previous trip">‹</button><button class="sf-pv next" aria-label="Next trip">›</button>
      </div>
      <div class="sf-m-pad">
        <h2 id="modal-title" class="sf-m-title">E${tripIdx + 1} · ${esc(t.place)}</h2>
        <p class="sf-meta"><span class="sf-match">Same place, two cameras</span><span>${esc(t.region)}</span><span class="sf-pill">His &amp; Hers</span></p>
        <p class="sf-m-text">One spot, two photographers. She shot him, he shot her, and neither would admit the other's picture came out better.</p>
        <div class="sf-ep-list">${IG.trips.map((x, j) => `<button class="sf-ep-li sf-trip-li${j === tripIdx ? " cur" : ""}" data-trip="${j}"${j === tripIdx ? ' aria-current="true"' : ""}>
          <b>${j + 1}</b><span class="sf-trip-thumbs"><img src="${photo(x.s, 1)}" alt="" loading="lazy"><img src="${photo(x.m, 1)}" alt="" loading="lazy"></span>
          <span><span class="sf-tl-n">${esc(x.place)}</span><span class="sf-tl-r">${esc(x.region)}</span></span></button>`).join("")}</div>
      </div>`;
    $(".sf-m-pair .prev").addEventListener("click", () => renderTrip(tripIdx - 1, ".sf-m-pair .prev"));
    $(".sf-m-pair .next").addEventListener("click", () => renderTrip(tripIdx + 1, ".sf-m-pair .next"));
    $$("[data-trip]").forEach((b) => b.addEventListener("click", () => {
      renderTrip(+b.dataset.trip, ".sf-m-pair .next");
      $("#modal").scrollTo({ top: 0, behavior: FX.reduce ? "auto" : "smooth" });
    }));
    if (focusSel) $(focusSel).focus();
  }
  function openDetail(kind, i, from) {
    lastFocus = from;
    const cal = FX.calendarLinks(C);
    if (kind === "top") { openModal("top", ""); renderPhoto(i); return; }
    if (kind === "trip") { openModal("trip", ""); renderTrip(i); return; }
    if (kind === "bonus") {
      const b = BONUS[i];
      openModal(kind, `
        <div class="sf-m-hero sf-m-art sf-m-bonus" style="--a:${b.colors[0]};--b:${b.colors[1]}">
          ${window.SFArt ? window.SFArt.bg(b.id) : ""}<span class="sf-m-icon" aria-hidden="true">${window.SFArt ? window.SFArt.icon(b.id) : b.icon}</span><span class="sf-m-shade"></span>
          <h2 id="modal-title" class="sf-m-title sf-m-over">${esc(b.name)}</h2></div>
        <div class="sf-m-pad">
          <p class="sf-meta"><span class="sf-match">Bonus feature</span><span>${esc(b.sub)}</span><span class="sf-pill">Extras</span></p>
          <p class="sf-m-text">${esc(b.blurb)}</p>
          <div class="sf-extra" id="sf-extra"></div>
          ${b.id === "team" ? `<div class="sf-btns sf-extra-cta"><a class="sf-btn play" href="#rsvp" data-close>▶  RSVP for your team</a></div>` : ""}
        </div>`);
      const el = $("#sf-extra"), X = window.MSExtras;
      if (X) {
        if (b.id === "scratch") X.scratch(el, { title: false, onReveal: () => toast("Premiere date unlocked 🎉") });
        if (b.id === "dress") X.dressPlanner(el, { title: false, events: eventDays() });
        if (b.id === "team") X.badges(el, { title: false });
      }
      $$("[data-close]").forEach((a) => a.addEventListener("click", closeModal));
      return;
    }
    if (kind === "story") {
      const s = i < 0 ? { season: "Season 5", place: "India", title: "The Wedding", photo: "sea-33", text: `The finale. Two days of ${allEvents().map((x) => x.name.toLowerCase()).join(", ").replace(/, ([^,]*)$/, " and $1")}, with all of you.` } : C.story[i];
      openModal(kind, `
        <div class="sf-m-hero">${s.split ? `<span class="sf-duo">${s.split.map((x, j) => `<span class="sf-duo-f f${j}"><img src="${photo(x)}" alt=""></span>`).join('<i class="sf-duo-h" aria-hidden="true">♥</i>')}</span>` : `<img src="${photo(s.photo)}" alt=""${s.pos ? ` style="object-position:${s.pos}"` : ""}>`}<span class="sf-m-shade"></span>
          <h2 id="modal-title" class="sf-m-title sf-m-over">${esc(s.title)}</h2></div>
        <div class="sf-m-pad">
          <p class="sf-meta"><span class="sf-match">100% Match</span><span>${esc(s.season)}</span><span class="sf-pill">${esc(s.place)}</span></p>
          <p class="sf-m-text">${esc(s.text)}</p>
          <div class="sf-ep-list">${C.story.map((x, j) => `<button class="sf-ep-li sf-season-li${j === i ? " cur" : ""}" data-season="${j}"${j === i ? ' aria-current="true"' : ""}><b>${j + 1}</b>${x.split ? `<span class="sf-ep-duo">${x.split.map((y) => `<img src="${photo(y, 1)}" alt="">`).join("")}</span>` : `<img src="${photo(x.photo, 1)}" alt=""${x.pos ? ` style="object-position:${x.pos}"` : ""}>`}<div><h3>${esc(x.title)}</h3><p>${esc(x.season)} · ${esc(x.place)}</p></div></button>`).join("")}</div>
        </div>`);
      const from0 = lastFocus;
      $$("[data-season]").forEach((btn) => btn.addEventListener("click", () => {
        openDetail("story", +btn.dataset.season, from0);
        const box = $("#modal .sf-modal-box") || $("#modal .sf-modal-body"); if (box) box.scrollTop = 0;
        $("#modal").scrollTop = 0;
      }));
      return;
    }
    if (kind === "ep") {
      const e = allEvents()[i];
      openModal(kind, `
        <div class="sf-m-hero sf-m-art" style="--a:${e.colors[0]};--b:${e.colors[1]}">
          ${window.SFArt ? window.SFArt.bg(e.art || e.id) : ""}<span class="sf-m-icon" aria-hidden="true">${window.SFArt ? window.SFArt.icon(e.art || e.id) : e.icon}</span><span class="sf-m-shade"></span>
          <h2 id="modal-title" class="sf-m-title sf-m-over">E${i + 1} · ${esc(e.name)} <span lang="hi">${esc(e.hindi)}</span></h2></div>
        <div class="sf-m-pad">
          <p class="sf-meta"><span class="sf-match">Can't miss</span><span>${esc(e.day)}</span><span class="sf-pill">${esc(e.time)}</span></p>
          <p class="sf-m-text">${esc(e.note)}</p>
          <p class="sf-m-sub"><b>Venue:</b> ${esc(C.venueName)}</p>
          <div class="sf-btns">
            <a class="sf-btn play" href="#rsvp" data-close>RSVP</a>
            <a class="sf-btn info" target="_blank" rel="noopener" href="${cal.google}">Remind me</a>
          </div>
        </div>`);
      $$("[data-close]").forEach((a) => a.addEventListener("click", closeModal));
      return;
    }
    if (kind === "cast") {
      const who = i === 0 ? { n: C.groomFull, set: CAST.groom, bio: "Engineer by trade, foodie at heart. Gamer, cyclist and the self-declared badminton champion." }
                          : { n: C.brideFull, set: CAST.bride, bio: "An artist with an engineer's brain. Painter, cyclist and the real badminton champion." };
      const p0 = who.set[0];
      openModal(kind, `
        <div class="sf-m-hero sf-m-person">
          <img class="sf-m-blur" src="${photo(p0.id, 1)}" alt="">
          <img class="sf-m-face" src="${photo(p0.id)}" alt="${esc(p0.alt)}">
          <span class="sf-m-shade"></span>
          <h2 id="modal-title" class="sf-m-title sf-m-over">${esc(who.n)}</h2></div>
        <div class="sf-m-pad"><p class="sf-meta"><span class="sf-match">Lead role</span><span class="sf-pill">${i === 0 ? "The Groom" : "The Bride"}</span></p>
          <p class="sf-m-text">${esc(who.bio)}</p>
          <h3 class="sf-m-h3">Behind the scenes</h3>
          <div class="sf-stills">${who.set.map((p, j) => `<button class="sf-still${j ? "" : " cur"}" data-still="${j}" aria-pressed="${!j}" aria-label="Show: ${esc(p.alt)}">
            <img src="${photo(p.id, 1)}" alt="" loading="lazy"></button>`).join("")}</div></div>`);
      $$("[data-still]").forEach((b) => b.addEventListener("click", () => {
        const p = who.set[+b.dataset.still], face = $(".sf-m-face");
        face.src = photo(p.id); face.alt = p.alt; $(".sf-m-blur").src = photo(p.id, 1);
        face.classList.remove("swap"); void face.offsetWidth; face.classList.add("swap");
        $$("[data-still]").forEach((x) => { x.classList.toggle("cur", x === b); x.setAttribute("aria-pressed", String(x === b)); });
      }));
    }
  }

  // ---------- Trailer player ----------
  // Trailer scenes come from config.js (shaadiflix.trailer).
  const TRAILER = ((C.shaadiflix && C.shaadiflix.trailer) || [{ photo: "6987", line: "The Season Finale · 11 & 12 February 2027" }])
    .map((s) => ({ p: s.photo, t: s.line }));
  function wireTrailer() {
    $("#play-trailer").addEventListener("click", (e) => playTrailer(e.currentTarget));
    $("#more-info").addEventListener("click", (e) => openDetail("story", -1, e.currentTarget));
  }
  // ---------- Trailer music (YouTube IFrame API) ----------
  // The song plays in a small, visible YouTube player while the trailer runs.
  const MUSIC = C.shaadiflix && C.shaadiflix.music;
  let ytReady = null;
  function loadYT() {
    if (ytReady) return ytReady;
    ytReady = new Promise((res) => {
      if (window.YT && window.YT.Player) return res(window.YT);
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { prev && prev(); res(window.YT); };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api"; s.async = true;
      s.onerror = () => res(null);
      document.head.appendChild(s);
    });
    return ytReady;
  }
  if (MUSIC && MUSIC.youtube && !MUSIC.file && !FX.reduce) loadYT(); // warm up so the click starts the song at once
  // A song file of your own (music.file) plays from the site itself, so it always works.
  // Load the song once as a blob, so it can always jump to "start" (even on servers without range support).
  let songUrl = null;
  if (MUSIC && MUSIC.file && !FX.reduce) {
    fetch(MUSIC.file).then((r) => (r.ok ? r.blob() : null)).then((b) => { if (b) songUrl = URL.createObjectURL(b); }).catch(() => {});
  }
  // Every music source returns the same small remote: play, pause, seek(ms into the trailer), fadeOut, stop.
  function startFile(box) {
    const a = new Audio(songUrl || MUSIC.file), base = MUSIC.start || 0;
    a.preload = "auto"; a.volume = .8;
    let want = 0, fade;
    const go = () => { try { a.currentTime = base + want / 1000; } catch (e) { /* not seekable yet */ } };
    a.addEventListener("loadedmetadata", go, { once: true });
    a.addEventListener("error", () => { box.hidden = true; });
    const mute = $(".sf-pl-mute", box);
    mute.addEventListener("click", () => {
      a.muted = !a.muted; mute.textContent = a.muted ? "🔇" : "🔊"; mute.setAttribute("aria-label", a.muted ? "Unmute music" : "Mute music");
    });
    return {
      play() { clearInterval(fade); a.volume = .8; a.play().catch(() => { box.hidden = true; }); },
      pause() { clearInterval(fade); a.pause(); },
      seek(ms) { want = ms; go(); },
      fadeOut() { clearInterval(fade); fade = setInterval(() => { if (a.volume <= .05) { clearInterval(fade); a.pause(); } else a.volume = Math.max(0, a.volume - .04); }, 100); },
      stop() { clearInterval(fade); a.pause(); a.removeAttribute("src"); a.load(); }
    };
  }
  function startYT(box) {
    const base = MUSIC.start || 0;
    let player = null, dead = false, fade, want = 0, playing = true;
    loadYT().then((YT) => {
      if (!YT || dead) { box.hidden = true; return; }
      player = new YT.Player($(".sf-yt", box), {
        width: 200, height: 113, videoId: MUSIC.youtube,
        playerVars: { start: base, autoplay: 1, controls: 0, playsinline: 1, rel: 0, modestbranding: 1, disablekb: 1 },
        events: {
          onReady: (e) => { if (dead) return; e.target.setVolume(80); e.target.seekTo(base + want / 1000, true); playing ? e.target.playVideo() : e.target.pauseVideo(); },
          onError: () => { box.hidden = true; } // e.g. 150: the owner blocks playing it on other sites
        }
      });
    });
    const ok = () => player && player.seekTo;
    const mute = $(".sf-pl-mute", box);
    mute.addEventListener("click", () => {
      if (!player || !player.isMuted) return;
      const m = player.isMuted(); m ? player.unMute() : player.mute();
      mute.textContent = m ? "🔊" : "🔇"; mute.setAttribute("aria-label", m ? "Mute music" : "Unmute music");
    });
    return {
      play() { playing = true; clearInterval(fade); if (ok()) { player.setVolume(80); player.playVideo(); } },
      pause() { playing = false; clearInterval(fade); if (ok()) player.pauseVideo(); },
      seek(ms) { want = ms; if (ok()) player.seekTo(base + ms / 1000, true); },
      fadeOut() {
        if (!ok()) return;
        clearInterval(fade);
        let v = player.getVolume();
        fade = setInterval(() => { v -= 4; if (v <= 0) { clearInterval(fade); player.pauseVideo(); } else player.setVolume(v); }, 100);
      },
      stop() { dead = true; clearInterval(fade); try { player && player.destroy(); } catch (e) { /* already gone */ } }
    };
  }
  const NO_MUSIC = { play() {}, pause() {}, seek() {}, fadeOut() {}, stop() {} };
  function startMusic(pl) {
    const box = $(".sf-pl-music", pl);
    if (!MUSIC || !box) return NO_MUSIC;
    if (MUSIC.file) return startFile(box);
    return MUSIC.youtube ? startYT(box) : NO_MUSIC;
  }

  // The trailer runs on one clock (t, in ms), so it can pause, seek and skip like a video.
  const ICO = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V2L7 6l5 4V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z" fill="currentColor"/><text x="12" y="16.5" text-anchor="middle" font-size="6.5" font-weight="700" fill="currentColor">10</text></svg>',
    fwd: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V2l5 4-5 4V7a6 6 0 1 0 6 6h2a8 8 0 1 1-8-8z" fill="currentColor"/><text x="12" y="16.5" text-anchor="middle" font-size="6.5" font-weight="700" fill="currentColor">10</text></svg>'
  };
  const clock = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

  function playTrailer(from) {
    const pl = $("#player");
    const N = TRAILER.length, total = Math.round(((C.shaadiflix && C.shaadiflix.trailerLength) || N * 3.2) * 1000), per = total / N;
    const FADE = 2500; // the music fades over the last 2.5 s
    pl.innerHTML = `
      <div class="sf-pl-stage">${TRAILER.map((s, i) => `<img src="${photo(s.p)}" alt="" data-i="${i}">`).join("")}</div>
      <p class="sf-pl-sub" aria-live="polite"></p>
      <div class="sf-pl-top"><button class="sf-pl-back" aria-label="Close trailer">← Back</button><span>Mukul &amp; Shruti · Official Trailer</span></div>
      <button class="sf-pl-skip">Skip Intro</button>
      <div class="sf-pl-ctrl">
        <input class="sf-pl-seek" type="range" min="0" max="${total}" step="100" value="0" aria-label="Trailer position">
        <div class="sf-pl-btns">
          <button class="sf-pl-b" data-act="toggle" aria-label="Pause">${ICO.pause}</button>
          <button class="sf-pl-b" data-act="back" aria-label="Back 10 seconds">${ICO.back}</button>
          <button class="sf-pl-b" data-act="fwd" aria-label="Forward 10 seconds">${ICO.fwd}</button>
          <span class="sf-pl-time"><b>0:00</b> / ${clock(total)}</span>
        </div>
      </div>
      ${MUSIC && (MUSIC.file || MUSIC.youtube) ? `<div class="sf-pl-music">${MUSIC.file ? "" : `<div class="sf-yt"></div>`}
        <p><span class="sf-eq" aria-hidden="true"><i></i><i></i><i></i></span>${esc(MUSIC.title || "Now playing")}</p>
        <button class="sf-pl-mute" aria-label="Mute music">🔊</button></div>` : ""}
      <div class="sf-pl-next" hidden>
        <p class="sf-kicker">Up next</p><h3>The Wedding · Live</h3><p>11 &amp; 12 February 2027</p>
        <div class="sf-btns"><a class="sf-btn play" href="#rsvp" data-end>RSVP now</a><button class="sf-btn info" data-again>Watch again</button></div>
      </div>`;
    pl.hidden = false; pl.classList.remove("paused", "idle"); document.body.classList.add("noscroll");
    const imgs = $$(".sf-pl-stage img", pl), sub = $(".sf-pl-sub", pl), nxt = $(".sf-pl-next", pl);
    const seek = $(".sf-pl-seek", pl), now = $(".sf-pl-time b", pl), tog = $('[data-act="toggle"]', pl);
    const music = startMusic(pl);
    let t = 0, playing = false, ended = false, k = -1, last = 0, raf, idle, faded = false;

    // show scene k, with its zoom and caption already "offset" ms in
    const show = (nk, offset) => {
      k = nk;
      imgs.forEach((im, j) => {
        const on = j === k;
        if (on) { im.classList.remove("on"); void im.offsetWidth; im.style.animationDelay = `-${offset}ms`; }
        im.classList.toggle("on", on);
      });
      sub.classList.remove("on"); void sub.offsetWidth;
      sub.style.animationDelay = `-${offset}ms`;
      sub.textContent = TRAILER[k].t; sub.classList.add("on");
    };
    const paint = () => {
      seek.value = t; now.textContent = clock(t);
      seek.style.setProperty("--p", (t / total * 100).toFixed(2) + "%");
      const nk = Math.max(0, Math.min(N - 1, Math.floor(t / per)));
      if (nk !== k) show(nk, t - nk * per);
    };
    const frame = (ts) => {
      if (!playing) return;
      t = Math.max(0, t + Math.max(0, ts - last)); last = Math.max(last, ts); // rAF time can be a hair behind performance.now()
      if (!faded && t >= total - FADE) { faded = true; music.fadeOut(); }
      if (t >= total) { t = total; paint(); return finish(); }
      paint(); raf = requestAnimationFrame(frame);
    };
    const setBtn = () => {
      tog.innerHTML = playing ? ICO.pause : ICO.play;
      tog.setAttribute("aria-label", playing ? "Pause" : "Play");
      pl.classList.toggle("paused", !playing);
    };
    const play = () => {
      if (ended) { ended = false; nxt.hidden = true; t = 0; k = -1; music.seek(0); }
      faded = t >= total - FADE;
      if (playing) return;
      playing = true; setBtn(); music.play();
      last = performance.now(); raf = requestAnimationFrame(frame); wake();
    };
    const pause = () => { playing = false; cancelAnimationFrame(raf); setBtn(); music.pause(); wake(); };
    const finish = () => { playing = false; ended = true; cancelAnimationFrame(raf); setBtn(); nxt.hidden = false; $("[data-end]", pl).focus(); music.pause(); wake(); };
    const jump = (ms) => {
      t = Math.max(0, Math.min(total - 1, ms));
      if (ended) { ended = false; nxt.hidden = true; }
      k = -1; paint(); music.seek(t);
      if (t < total - FADE) { faded = false; if (playing) music.play(); }
      wake();
    };
    // hide the controls after 3 s without the mouse moving, like a video player
    const wake = () => { pl.classList.remove("idle"); clearTimeout(idle); if (playing) idle = setTimeout(() => pl.classList.add("idle"), 3000); };
    const close = () => {
      playing = false; cancelAnimationFrame(raf); clearTimeout(idle); music.stop();
      pl.hidden = true; pl.innerHTML = ""; pl.classList.remove("paused", "idle"); document.body.classList.remove("noscroll");
      if (from) (lastPointer ? quietFocus(from) : from.focus());
      document.removeEventListener("keydown", onKey); pl.removeEventListener("pointermove", wake);
    };
    const onKey = (e) => {
      if (e.key === "Escape") return close();
      const inSeek = e.target === seek;
      if (e.key === " " || e.key === "k") { if (e.target.closest && e.target.closest("button, a") && e.key === " ") return; e.preventDefault(); playing ? pause() : play(); }
      else if (!inSeek && e.key === "ArrowLeft") { e.preventDefault(); jump(t - 5000); }
      else if (!inSeek && e.key === "ArrowRight") { e.preventDefault(); jump(t + 5000); }
      else if (e.key === "j") jump(t - 10000);
      else if (e.key === "l") jump(t + 10000);
      else wake();
    };
    document.addEventListener("keydown", onKey);
    pl.addEventListener("pointermove", wake);
    $(".sf-pl-stage", pl).addEventListener("click", () => (playing ? pause() : play()));
    tog.addEventListener("click", () => (playing ? pause() : play()));
    $('[data-act="back"]', pl).addEventListener("click", () => jump(t - 10000));
    $('[data-act="fwd"]', pl).addEventListener("click", () => jump(t + 10000));
    seek.addEventListener("input", () => jump(+seek.value));
    $(".sf-pl-back", pl).addEventListener("click", close);
    $(".sf-pl-skip", pl).addEventListener("click", () => jump(per * (N - 1)));
    $("[data-end]", pl).addEventListener("click", close);
    $("[data-again]", pl).addEventListener("click", () => { jump(0); play(); });
    // Focus Pause so Space pauses right away.
    if (lastPointer) quietFocus(tog); else tog.focus();
    paint(); play();
  }

  // ---------- Start ----------
  // ?p=bride | groom | friends  -> share a personal link per side of the family.
  // ?p=pick forces the profile screen.
  const qp = new URLSearchParams(location.search).get("p");
  const forced = PROFILES.find((p) => p.id === qp);
  if (forced) { profile = forced; localStorage.setItem("sf-profile", forced.id); showIntro(); }
  else if (profile && qp !== "pick") showHome();
  else showProfiles();
})();
