/* ===== The Mixed Doubles Final · live on Shaadi Sports (fictional channel) ===== */
(function () {
  "use strict";
  const C = window.CONFIG;
  const FX = window.MSFx;
  const REDUCE = FX.reduce;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const pad = (n) => String(n).padStart(2, "0");
  const town = (home) => String(home).split(",")[0].trim();
  const TEAM_G = "Team " + town(C.groomHome);
  const TEAM_B = "Team " + town(C.brideHome);
  const ABBR = (s) => String(s).slice(0, 3).toUpperCase();
  const venueQ = C.venueName + ", " + C.venueAddress;

  /* ---------- Sound (off until the viewer turns it on) ---------- */
  const Sound = {
    on: false, ctx: null,
    ensure() { if (!this.ctx) { const A = window.AudioContext || window.webkitAudioContext; if (A) this.ctx = new A(); } return this.ctx; },
    noise(dur) {
      const ctx = this.ctx, len = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const s = ctx.createBufferSource(); s.buffer = b; return s;
    },
    hit() {
      if (!this.on || !this.ensure()) return;
      const ctx = this.ctx, t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(240, t + .08);
      g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + .12);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .13);
    },
    cheer(len) {
      if (!this.on || !this.ensure()) return;
      const ctx = this.ctx, t = ctx.currentTime, dur = len || 2.2, n = this.noise(dur), f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = "bandpass"; f.frequency.value = 1100; f.Q.value = .6;
      g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(.28, t + .25); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      n.connect(f).connect(g).connect(ctx.destination); n.start(t); n.stop(t + dur);
      for (let i = 0; i < 5; i++) {
        const o = ctx.createOscillator(), og = ctx.createGain(), st = t + Math.random() * .6;
        o.type = "sawtooth"; o.frequency.setValueAtTime(380 + Math.random() * 300, st); o.frequency.linearRampToValueAtTime(700 + Math.random() * 400, st + .5);
        og.gain.setValueAtTime(.001, st); og.gain.linearRampToValueAtTime(.025, st + .1); og.gain.linearRampToValueAtTime(.001, st + .7);
        o.connect(og).connect(ctx.destination); o.start(st); o.stop(st + .75);
      }
    },
    miss() {
      if (!this.on || !this.ensure()) return;
      const ctx = this.ctx, t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(320, t); o.frequency.exponentialRampToValueAtTime(110, t + .4);
      g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + .45);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .46);
    }
  };

  /* ---------- Small SVG helpers ---------- */
  const shuttleSvg = `<svg viewBox="0 0 24 24" aria-hidden="true" class="fn-ico"><path d="M12 22a3 3 0 0 0 3-3H9a3 3 0 0 0 3 3z" fill="currentColor"/><path d="M9 18 5 3h14l-4 15z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 18 8.5 3M14 18l1.5-15M12 18V3M6 8h12M7.3 13h9.4" stroke="currentColor" stroke-width="1"/></svg>`;
  const kit = (a, b) => `<svg viewBox="0 0 60 52" class="fn-kit" aria-hidden="true"><path d="M20 4 8 10 2 24l9 4 4-8v30h30V20l4 8 9-4-6-14-12-6c-2 5-6 7-10 7s-8-2-10-7z" fill="${esc(a)}" stroke="rgba(0,0,0,.35)" stroke-width="1.2"/><path d="M2 24l9 4 4-8V12L8 10zM58 24l-9 4-4-8V12l7-2z" fill="${esc(b)}"/><path d="M20 4c2 5 6 7 10 7s8-2 10-7" fill="none" stroke="${esc(b)}" stroke-width="3"/></svg>`;
  const avatar = (shirt, trim, initial, hair) => `<svg viewBox="0 0 200 220" class="fn-avatar" aria-hidden="true">
      <defs><radialGradient id="fl-${initial}" cx="50%" cy="20%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
      <rect width="200" height="220" fill="url(#fl-${initial})"/>
      <text x="100" y="150" text-anchor="middle" font-family="Oswald" font-weight="700" font-size="150" fill="rgba(255,255,255,.12)">${initial}</text>
      <path d="M40 220c0-48 26-74 60-74s60 26 60 74z" fill="${shirt}"/><path d="M84 148l16 22 16-22" fill="none" stroke="${trim}" stroke-width="7"/>
      <rect x="88" y="124" width="24" height="26" rx="6" fill="#c98b62"/><circle cx="100" cy="98" r="36" fill="#d79c70"/>
      ${hair}
      <g transform="translate(150 70) rotate(28)"><ellipse cx="0" cy="0" rx="18" ry="24" fill="none" stroke="#f4f7f2" stroke-width="4"/><path d="M-12-12h24M-14 0h28M-12 12h24M-8-20v40M0-24v48M8-20v40" stroke="#f4f7f2" stroke-width="1" opacity=".7"/><rect x="-3" y="24" width="6" height="40" rx="3" fill="#f6a821"/></g>
    </svg>`;
  const hairM = `<path d="M64 92c0-26 16-40 36-40s36 12 36 38c-8-10-20-14-36-14s-28 6-36 16z" fill="#1d1410"/>`;
  const hairS = `<path d="M62 104c-4-34 14-52 38-52s42 18 38 52c4 30 4 50-6 70h-14c8-20 10-40 8-60-8-8-20-12-26-22-6 10-18 16-28 22-2 22 0 40 8 60H66c-10-20-8-40-4-70z" fill="#1d1410"/>`;

  /* ---------- Page copy ---------- */
  const PLAYERS = [
    { key: "g", name: C.groom, full: C.groomFull, team: TEAM_G, home: C.groomHome, num: "11", role: "Smash specialist",
      shirt: "#1f4fbf", trim: "#f6a821", hair: hairM,
      stats: [["Smash speed", "287 km/h*", 92], ["Cycling", "1,800 km a season", 84], ["Gaming rank", "Diamond II", 80], ["Painting", "Bold abstract era", 70]],
      fact: "Signature move: the Patiala peg… of a jump smash." },
    { key: "b", name: C.bride, full: C.brideFull, team: TEAM_B, home: C.brideHome, num: "12", role: "Net-play maestro",
      shirt: "#9d1b3f", trim: "#5fbf6a", hair: hairS,
      stats: [["Smash speed", "295 km/h*", 95], ["Cycling", "2,000 km a season", 88], ["Gaming rank", "Legend", 93], ["Painting", "Watercolour pro", 90]],
      fact: "Signature move: the Haryanvi drop shot nobody returns." }
  ];
  const ROAD = [
    { km: "km 0", elev: 34, tag: "Stage 1", cat: "Flat start" },
    { km: "km 0 + many coffee breaks", elev: 52, tag: "Stage 2", cat: "Cat 3 climb" },
    { km: "km 12,600", elev: 88, tag: "Stage 3", cat: "Hors catégorie" },
    { km: "km 23,800", elev: 70, tag: "Stage 4", cat: "Cat 1 climb" },
    { km: "km 23,890", elev: 100, tag: "Finish", cat: "Summit finish" }
  ];
  const stages = C.story.map((s, i) => Object.assign({}, ROAD[Math.min(i, ROAD.length - 2)], { place: s.place, title: s.title, text: s.text, photo: s.photo, season: s.season }));
  stages.push(Object.assign({}, ROAD[ROAD.length - 1], { place: town(C.venueAddress.split(",").slice(-2, -1)[0] || "Haryana").replace(/\d+/g, "").trim() || "Haryana",
    title: "The Final · " + C.venueName, text: "Every road ends here. " + C.dateText + ". Two teams, one trophy, and all of you in the stands.", photo: "6979", season: "Final" }));

  const commentary = `Welcome to the final of the season… From ${town(C.groomHome)}, ${C.groomFull}. From ${town(C.brideHome)}, ${C.brideFull}. They met in Hyderabad, trained in Seattle, and now it all comes down to ${C.dateText}. What a match this is going to be!`;

  /* ---------- Header chrome ---------- */
  function renderTop() {
    $("#fn-top").innerHTML = `
      <div class="fn-top-row">
        <a class="fn-ident" href="#fn-main" aria-label="Shaadi Sports, back to the top"><span class="fn-ident-mark">${shuttleSvg}</span><span class="fn-ident-txt">SHAADI<b>SPORTS</b></span></a>
        <span class="fn-live" aria-label="Live"><i aria-hidden="true"></i>LIVE</span>
        <div class="fn-bug" aria-label="Scoreboard">
          <span class="fn-bug-t"><b>${esc(ABBR(C.groom))}</b><i>${esc(town(C.groomHome))}</i></span>
          <span class="fn-bug-h" aria-hidden="true">♥</span>
          <span class="fn-bug-t"><b>${esc(ABBR(C.bride))}</b><i>${esc(town(C.brideHome))}</i></span>
          <span class="fn-bug-c"><small>Match starts in</small><b id="fn-cd">–</b></span>
        </div>
        <button class="fn-sound" id="fn-sound" type="button" aria-pressed="false"><span aria-hidden="true">🔇</span><span class="fn-sound-l">Sound off</span></button>
      </div>
      <nav class="fn-nav" aria-label="Programme guide">
        <a href="#fn-players">Players</a><a href="#fn-rally">Rally</a><a href="#fn-fixtures">Fixtures</a><a href="#fn-road">Road to the Final</a><a href="#fn-stadium">Stadium</a><a href="#fn-replay">Replays</a><a href="#fn-tickets" class="fn-nav-cta">Tickets</a>
      </nav>`;
    const b = $("#fn-sound");
    b.addEventListener("click", () => {
      Sound.on = !Sound.on;
      if (Sound.on) { Sound.ensure(); if (Sound.ctx && Sound.ctx.state === "suspended") Sound.ctx.resume(); }
      b.setAttribute("aria-pressed", String(Sound.on));
      b.firstElementChild.textContent = Sound.on ? "🔊" : "🔇";
      b.lastElementChild.textContent = Sound.on ? "Sound on" : "Sound off";
      if (Sound.on) Sound.cheer(1.2);
    });
  }

  let cdTimer = null;
  function startCountdown() {
    if (cdTimer) return;
    const el = $("#fn-cd"), big = $("#fn-hero-cd");
    cdTimer = FX.countdown(C.weddingStart, (t) => {
      el.textContent = `${t.d}d ${pad(t.h)}h ${pad(t.m)}m`;
      if (big) big.innerHTML = [[t.d, "Days"], [pad(t.h), "Hrs"], [pad(t.m), "Min"], [pad(t.s), "Sec"]].map((x) => `<span><b>${x[0]}</b><i>${x[1]}</i></span>`).join("");
    });
  }
  function stopCountdown() { clearInterval(cdTimer); cdTimer = null; }

  /* ---------- Sections ---------- */
  const l3 = (tag, title, sub, id) => `<header class="fn-l3"><span class="fn-l3-tag">${tag}</span><h2 id="${id}">${title}</h2>${sub ? `<p class="fn-l3-sub">${sub}</p>` : ""}</header>`;

  function hero() {
    return `
    <section class="fn-hero" id="fn-hero" aria-labelledby="fn-h1">
      <div class="fn-sky" aria-hidden="true">
        <div class="fn-tower fn-tower-l"><span></span><span></span><span></span><span></span><span></span><span></span></div>
        <div class="fn-tower fn-tower-r"><span></span><span></span><span></span><span></span><span></span><span></span></div>
        <div class="fn-beam fn-beam-l"></div><div class="fn-beam fn-beam-r"></div>
        <div class="fn-crowd"></div><div class="fn-flashes" id="fn-flashes"></div>
        <div class="fn-court"><svg viewBox="0 0 400 120" preserveAspectRatio="none"><path d="M60 118 120 4h160l60 114zM90 118l42-114M310 118 268 4M200 4v114M75 90h250M110 22h180" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.2" vector-effect="non-scaling-stroke"/></svg></div>
      </div>
      <div class="fn-hero-in">
        <p class="fn-kicker"><span>Live from ${esc(C.venueName)}</span></p>
        <h1 id="fn-h1"><span class="fn-h1-s">The Mixed Doubles</span><span class="fn-h1-b">Final</span></h1>
        <p class="fn-vs"><span class="fn-vs-p"><b>${esc(C.groom)}</b><i>${esc(TEAM_G)}</i></span><span class="fn-vs-x" aria-hidden="true">&amp;</span><span class="fn-vs-p"><b>${esc(C.bride)}</b><i>${esc(TEAM_B)}</i></span></p>
        <p class="fn-date">${esc(C.dateText)} · Haryana, India</p>
        <div class="fn-hero-cd" id="fn-hero-cd" aria-hidden="true"></div>
        <div class="fn-hero-cta"><a class="fn-btn fn-btn-hot" href="#fn-tickets">Get your tickets</a><a class="fn-btn" href="#fn-rally">Play a rally</a></div>
      </div>
      <div class="fn-caption">
        <span class="fn-caption-tag">Commentary</span>
        <p class="sr-only">${esc(commentary)}</p>
        <p class="fn-caption-txt" id="fn-type" aria-hidden="true"></p>
      </div>
      <div class="fn-hero-logo" aria-hidden="true">${window.MSLogo({ labels: false, animate: !REDUCE })}</div>
    </section>`;
  }

  function players() {
    const card = (p) => `
      <div class="fn-card fn-rv" data-team="${p.key}">
        <div class="fn-card-in">
          <div class="fn-face fn-front" aria-hidden="false">
            <div class="fn-card-top"><span class="fn-num">#${p.num}</span><span class="fn-card-team">${esc(p.team)}</span></div>
            <div class="fn-card-art" style="--shirt:${p.shirt}">${avatar(p.shirt, p.trim, p.name.charAt(0), p.hair)}</div>
            <div class="fn-card-name"><h3>${esc(p.name)}</h3><p>${esc(p.role)}</p></div>
            <span class="fn-card-hint" aria-hidden="true">Tap to flip ↻</span>
          </div>
          <div class="fn-face fn-back" aria-hidden="true">
            <h3>${esc(p.full)}</h3><p class="fn-card-home">${esc(p.home)} · ${esc(p.team)}</p>
            <dl class="fn-stats">${p.stats.map((s) => `<div><dt>${esc(s[0])}</dt><dd><span>${esc(s[1])}</span><i style="--v:${s[2]}%"></i></dd></div>`).join("")}</dl>
            <p class="fn-card-fact">${esc(p.fact)}</p>
          </div>
        </div>
        <button class="fn-card-btn" type="button" aria-pressed="false" aria-label="Flip ${esc(p.name)}'s player card">
        </button>
      </div>`;
    const together = `
      <div class="fn-card fn-card-tt fn-rv" data-team="t">
        <div class="fn-card-in">
          <div class="fn-face fn-front" aria-hidden="false">
            <div class="fn-card-top"><span class="fn-num">#1</span><span class="fn-card-team">Rare · Holo</span></div>
            <div class="fn-card-art fn-card-photo"><img src="photos/6987-sm.jpg" alt="${esc(C.bride)} and ${esc(C.groom)} smiling side by side"></div>
            <div class="fn-card-name"><h3>Team Together</h3><p>${esc(town(C.groomHome))} ♥ ${esc(town(C.brideHome))}</p></div>
            <span class="fn-card-hint" aria-hidden="true">Tap to flip ↻</span>
          </div>
          <div class="fn-face fn-back" aria-hidden="true">
            <h3>${esc(C.groom)} &amp; ${esc(C.bride)}</h3><p class="fn-card-home">Mixed doubles · since Hyderabad</p>
            <dl class="fn-stats">
              <div><dt>Matches won together</dt><dd><span>All of them</span><i style="--v:100%"></i></dd></div>
              <div><dt>Home grounds</dt><dd><span>${new Set(C.story.map((s) => s.place)).size} and counting</span><i style="--v:78%"></i></dd></div>
              <div><dt>Shared hobbies</dt><dd><span>Painting, cycling, gaming, badminton</span><i style="--v:96%"></i></dd></div>
              <div><dt>Day job</dt><dd><span>Software engineers, Seattle</span><i style="--v:88%"></i></dd></div>
            </dl>
            <p class="fn-card-fact">Coach's note: unbeatable when they play on the same side of the net.</p>
          </div>
        </div>
        <button class="fn-card-btn" type="button" aria-pressed="false" aria-label="Flip the Team Together card"></button>
      </div>`;
    return `
    <section class="fn-sec" id="fn-players" aria-labelledby="fn-h-players">
      ${l3("Line-up", "Meet the players", "Collect all three. Tap a card to flip it and see the stats.", "fn-h-players")}
      <div class="fn-cards">${card(PLAYERS[0])}${card(PLAYERS[1])}${together}</div>
      <p class="fn-fine">*Stats verified by absolutely nobody.</p>
    </section>`;
  }

  function rally() {
    return `
    <section class="fn-sec fn-sec-dark" id="fn-rally" aria-labelledby="fn-h-rally">
      ${l3("Mini game", "Keep the rally alive", "Hit the shuttle when it glows near a player. Every 5 hits unlocks a highlight from our story. Optional: you can skip it.", "fn-h-rally")}
      <div class="fn-game">
        <div class="fn-game-hud">
          <span>Hits <b id="fn-hits">0</b></span><span>Best <b id="fn-best">0</b></span><span>Highlights <b id="fn-hl">0/${C.story.length}</b></span>
        </div>
        <div class="fn-game-box">
          <canvas id="fn-canvas" tabindex="0" aria-label="Badminton court. Press Space, Enter or tap to hit the shuttle." aria-describedby="fn-game-help"></canvas>
          <div class="fn-game-over" id="fn-game-over">
            <p class="fn-go-t" id="fn-go-t">Ready to serve?</p>
            <button class="fn-btn fn-btn-hot" type="button" id="fn-start">Start rally</button>
          </div>
          <div class="fn-toast" id="fn-toast" aria-hidden="true"></div>
        </div>
        <p class="sr-only" id="fn-game-help">Space, Enter or a tap on the court hits the shuttle while it glows.</p>
        <div class="fn-game-ctl">
          <button class="fn-btn fn-btn-hit" type="button" id="fn-hit" disabled>Hit! <kbd>Space</kbd></button>
          <button class="fn-btn" type="button" id="fn-pause" disabled aria-pressed="false">Pause</button>
          <button class="fn-btn fn-btn-ghost" type="button" id="fn-skip">Skip the game: show all highlights</button>
        </div>
        <p class="fn-game-live" id="fn-game-live" role="status" aria-live="polite"></p>
      </div>
      <h3 class="fn-sub-h">Highlights reel</h3>
      <div class="fn-hls" id="fn-hls">${C.story.map((s, i) => `
        <article class="fn-hlc" data-i="${i}" aria-labelledby="fn-hlt-${i}">
          <div class="fn-hlc-img"><img src="photos/${esc(s.photo)}-sm.jpg" alt="" loading="lazy"><span class="fn-hlc-lock" aria-hidden="true">🔒 ${(i + 1) * 5} hits</span><span class="fn-hlc-tag">${esc(s.season)} · ${esc(s.place)}</span></div>
          <h4 id="fn-hlt-${i}"><span class="fn-hlc-locked-t">Locked highlight ${i + 1}</span><span class="fn-hlc-open-t">${esc(s.title)}</span></h4>
          <p class="fn-hlc-txt">${esc(s.text)}</p>
        </article>`).join("")}</div>
    </section>`;
  }

  function fixtures() {
    const stage = (i) => i === 0 ? "Group Stage" : i === C.events.length - 1 ? "The Final" : "Knockouts";
    return `
    <section class="fn-sec" id="fn-fixtures" aria-labelledby="fn-h-fix">
      ${l3("Fixtures", "Match schedule", `All matches at ${esc(C.venueName)}. Wear the team kit of the day.`, "fn-h-fix")}
      ${C.events.map((d, di) => `
      <div class="fn-fix fn-rv">
        <h3 class="fn-fix-day"><span>Day ${di + 1} · ${stage(di)}</span><small>${esc(d.day)}</small></h3>
        <table class="fn-table">
          <caption class="sr-only">Day ${di + 1}, ${esc(d.day)}</caption>
          <thead><tr><th scope="col">Match</th><th scope="col">Kick-off</th><th scope="col">Team kit</th><th scope="col">Preview</th></tr></thead>
          <tbody>${d.items.map((e) => `
            <tr style="--k1:${esc(e.colors[0])};--k2:${esc(e.colors[1])}">
              <th scope="row"><span class="fn-ev-i" aria-hidden="true">${esc(e.icon)}</span><span><b>${esc(e.name)}</b><i lang="hi">${esc(e.hindi)}</i></span></th>
              <td data-l="Kick-off">${esc(e.time)}</td>
              <td data-l="Team kit"><span class="fn-kitcell">${kit(e.colors[0], e.colors[1])}<span>${esc(e.dress)}</span></span></td>
              <td data-l="Preview">${esc(e.note)}</td>
            </tr>`).join("")}</tbody>
        </table>
      </div>`).join("")}
      <div class="fn-cal"><a class="fn-btn" id="fn-gcal" target="_blank" rel="noopener">Add to Google Calendar</a><button class="fn-btn fn-btn-ghost" type="button" id="fn-ics">Download .ics</button></div>
    </section>`;
  }

  function road() {
    const n = stages.length;
    const pts = stages.map((s, i) => ({ x: 4 + (92 * i) / (n - 1), y: 92 - s.elev * .72 }));
    let d = `M0 ${pts[0].y + 6} L${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < n; i++) {
      const a = pts[i - 1], b = pts[i], dx = (b.x - a.x) / 2;
      d += ` C${a.x + dx} ${a.y} ${b.x - dx} ${b.y} ${b.x} ${b.y}`;
    }
    d += ` L100 ${pts[n - 1].y + 4}`;
    return `
    <section class="fn-sec fn-sec-road" id="fn-road" aria-labelledby="fn-h-road">
      ${l3("Stage profile", "Road to the Final", "A cycling tour across the world. Pick a stage to see the story.", "fn-h-road")}
      <div class="fn-prof fn-rv">
        <svg class="fn-prof-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id="fn-pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6a821" stop-opacity=".55"/><stop offset="1" stop-color="#0d5c3a" stop-opacity=".05"/></linearGradient></defs>
          ${[20, 40, 60, 80].map((y) => `<line x1="0" x2="100" y1="${y}" y2="${y}" class="fn-prof-grid"/>`).join("")}
          <path d="${d} L100 100 L0 100Z" fill="url(#fn-pg)" class="fn-prof-area"/>
          <path d="${d}" class="fn-prof-line"/>
          ${pts.map((p) => `<line x1="${p.x}" x2="${p.x}" y1="${p.y}" y2="100" class="fn-prof-drop"/>`).join("")}
        </svg>
        <div class="fn-prof-pts">${stages.map((s, i) => `
          <button type="button" class="fn-pt${i === n - 1 ? " fn-pt-fin" : ""}" style="left:${pts[i].x}%;top:${pts[i].y}%" data-i="${i}" aria-pressed="${i === 0}" aria-controls="fn-stage">
            <span class="fn-pt-dot" aria-hidden="true"></span><span class="fn-pt-l"><b>${esc(s.tag)}</b><i>${esc(s.place)}</i></span>
          </button>`).join("")}</div>
        <span class="fn-prof-axis fn-prof-axis-l" aria-hidden="true">Altitude of love ↑</span>
      </div>
      <div class="fn-stage" id="fn-stage" aria-live="polite"></div>
    </section>`;
  }

  function stadium() {
    return `
    <section class="fn-sec" id="fn-stadium" aria-labelledby="fn-h-stad">
      ${l3("Stadium guide", "Getting to the ground", `${esc(C.venueName)} · ${esc(C.venueAddress)}`, "fn-h-stad")}
      <div class="fn-stad">
        <ul class="fn-travel">${C.travel.map((t, i) => `<li class="fn-rv"><span class="fn-gate" aria-hidden="true">Gate ${String.fromCharCode(65 + i)}</span><span class="fn-tr-i" aria-hidden="true">${esc(t.icon)}</span><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></li>`).join("")}</ul>
        <div class="fn-map fn-rv">
          <iframe title="Map to ${esc(C.venueName)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
            src="https://maps.google.com/maps?q=${encodeURIComponent(venueQ)}&amp;z=12&amp;output=embed"></iframe>
          <a class="fn-btn fn-btn-hot" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(C.venueName + " " + C.venueAddress)}">Get directions →</a>
        </div>
      </div>
    </section>`;
  }

  function replay() {
    return `
    <section class="fn-sec fn-sec-dark" id="fn-replay" aria-labelledby="fn-h-rep">
      ${l3("Instant replay", "Photo highlights", "Tap any shot for a slow-motion replay.", "fn-h-rep")}
      <ul class="fn-gal">${C.gallery.map((g, i) => `<li class="fn-rv"><button type="button" class="fn-shot" data-i="${i}" aria-label="Replay: ${esc(g.alt)}"><img src="photos/${esc(g.id)}-sm.jpg" alt="" loading="lazy"><span class="fn-shot-t" aria-hidden="true">▶ ${pad(Math.floor((i * 7 + 12) / 60))}:${pad((i * 37 + 12) % 60)}</span></button></li>`).join("")}</ul>
      <dialog class="fn-lb" id="fn-lb" aria-labelledby="fn-lb-cap">
        <div class="fn-lb-in">
          <div class="fn-lb-frame"><img id="fn-lb-img" alt=""><span class="fn-lb-bug" aria-hidden="true"><i></i>SLOW-MO REPLAY</span><span class="fn-lb-ctr" id="fn-lb-ctr" aria-hidden="true"></span></div>
          <p class="fn-lb-cap" id="fn-lb-cap"></p>
          <div class="fn-lb-ctl"><button class="fn-btn" type="button" id="fn-lb-prev">← Prev</button><button class="fn-btn" type="button" id="fn-lb-next">Next →</button><button class="fn-btn fn-btn-hot" type="button" id="fn-lb-close">Close</button></div>
        </div>
      </dialog>
    </section>`;
  }

  function tickets() {
    return `
    <section class="fn-sec fn-sec-tix" id="fn-tickets" aria-labelledby="fn-h-tix">
      ${l3("Box office", "Get your tickets", `Entry is free, seats are limited to family and friends. Please reply by ${esc(C.rsvpBy)}.`, "fn-h-tix")}
      <div class="fn-tix fn-rv">
        <div class="fn-tix-stub" aria-hidden="true">
          <span class="fn-tix-adm">ADMIT</span><span class="fn-tix-all">ALL</span>
          <span class="fn-tix-ev">Mixed Doubles Final</span><span class="fn-tix-d">${esc(C.dateText)}</span>
          <span class="fn-barcode"></span>
        </div>
        <div class="fn-tix-main">
          <div class="fn-tix-hd"><span class="fn-ident-txt">SHAADI<b>SPORTS</b></span><span>Season final · ${esc(C.venueName)}</span></div>
          <div id="fn-rsvp"></div>
        </div>
      </div>
      <div class="fn-pass-wrap" id="fn-pass-wrap" hidden></div>
    </section>`;
  }

  function footer() {
    const tags = C.lovetags.map((t) => `<li><b>${esc(t.tag)}</b><span>${esc(t.why)}</span></li>`).join("");
    $("#fn-foot").innerHTML = `
      <div class="fn-foot-logo" aria-hidden="true">${window.MSLogo()}</div>
      <p class="fn-foot-h">${esc(C.groomFull)} &amp; ${esc(C.brideFull)}</p>
      <p>${esc(C.dateText)} · ${esc(C.venueName)}</p>
      <ul class="fn-tags">${tags}</ul>
      <p class="fn-parody">Shaadi Sports is a fictional channel. Broadcast rights belong to the families of Patiala and Charkhi Dadri. A fan-made parody for our wedding. Not affiliated with any brand.</p>`;
  }

  /* ---------- Ticker (pausable) ---------- */
  function ticker() {
    const items = [
      `${C.groom} and ${C.bride} confirmed for the final · ${C.dateText}`,
      `Venue: ${C.venueName}, Haryana`,
      `Tickets: reply by ${C.rsvpBy}`,
      ...C.lovetags.map((t) => `${t.tag}: ${t.why}`),
      ...C.events.flatMap((d) => d.items.map((e) => `${d.short}: ${e.name} · kit ${e.dress} · ${e.time}`)),
      "Weather: cool February evenings, bring a warm layer"
    ];
    const seq = items.map((t) => `<span>${esc(t)}</span>`).join(`<i aria-hidden="true">${shuttleSvg}</i>`);
    $("#fn-ticker").innerHTML = `
      <span class="fn-tk-lbl">Wedding wire</span>
      <div class="fn-tk-view"><div class="fn-tk-track" id="fn-tk-track"><div class="fn-tk-seq">${seq}<i aria-hidden="true">${shuttleSvg}</i></div><div class="fn-tk-seq" aria-hidden="true">${seq}<i>${shuttleSvg}</i></div></div></div>
      <button type="button" class="fn-tk-btn" id="fn-tk-btn" aria-pressed="false" aria-label="Pause ticker">❚❚</button>`;
    const btn = $("#fn-tk-btn"), tr = $("#fn-tk-track");
    btn.addEventListener("click", () => {
      const p = tr.classList.toggle("paused");
      btn.setAttribute("aria-pressed", String(p));
      btn.setAttribute("aria-label", p ? "Play ticker" : "Pause ticker");
      btn.textContent = p ? "▶" : "❚❚";
    });
  }

  /* ---------- Intro: typewriter + camera flashes ---------- */
  let typeTimer = null, flashTimer = null, heroVisible = true;
  function typewriter() {
    const el = $("#fn-type");
    if (REDUCE) { el.textContent = commentary; return; }
    let i = 0;
    const step = () => {
      el.textContent = commentary.slice(0, ++i);
      if (i < commentary.length) typeTimer = setTimeout(step, commentary[i - 1] === "…" || commentary[i - 1] === "." ? 380 : 32);
    };
    typeTimer = setTimeout(step, 1600);
  }
  function startFlashes() {
    if (REDUCE || flashTimer) return;
    const box = $("#fn-flashes");
    flashTimer = setInterval(() => {
      if (box.childElementCount > 14) return;
      const f = document.createElement("i");
      f.style.left = (Math.random() * 100).toFixed(1) + "%";
      f.style.top = (Math.random() * 100).toFixed(1) + "%";
      f.style.setProperty("--s", (0.6 + Math.random() * 0.9).toFixed(2));
      f.addEventListener("animationend", () => f.remove());
      box.appendChild(f);
    }, 170);
  }
  function stopFlashes() { clearInterval(flashTimer); flashTimer = null; }

  /* ---------- Player cards ---------- */
  function wireCards() {
    $$(".fn-card").forEach((c) => {
      const b = $(".fn-card-btn", c), fr = $(".fn-front", c), bk = $(".fn-back", c);
      b.addEventListener("click", () => {
        const on = c.classList.toggle("flipped");
        b.setAttribute("aria-pressed", String(on));
        fr.setAttribute("aria-hidden", String(on));
        bk.setAttribute("aria-hidden", String(!on));
      });
    });
  }

  /* ---------- Rally mini game ---------- */
  const Game = {
    running: false, paused: false, raf: 0, last: 0,
    hits: 0, best: 0, total: 0, unlocked: 0, side: 0, t: 0, dur: 1.25, swing: [0, 0], w: 0, h: 0,
    init() {
      this.cv = $("#fn-canvas"); this.ctx = this.cv.getContext("2d");
      this.fit(); addEventListener("resize", () => { this.fit(); if (!this.running || this.paused) this.draw(); });
      this.draw();
      $("#fn-start").addEventListener("click", () => this.start());
      $("#fn-hit").addEventListener("click", () => this.hit());
      $("#fn-pause").addEventListener("click", () => this.paused ? this.resume() : this.pause(true));
      $("#fn-skip").addEventListener("click", () => { for (let i = this.unlocked; i < C.story.length; i++) this.unlock(i, true); live("All highlights unlocked. Scroll down to watch the reel."); $("#fn-hls").scrollIntoView({ behavior: REDUCE ? "auto" : "smooth", block: "start" }); });
      this.cv.addEventListener("pointerdown", (e) => { e.preventDefault(); if (this.running) this.hit(); });
      this.cv.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (this.running) this.hit(); else this.start(); } });
      document.addEventListener("keydown", (e) => {
        if (e.key !== " " || !this.running || this.paused) return;
        const tg = e.target; if (tg.closest && tg.closest("input,textarea,select,button,a,dialog,canvas")) return;
        e.preventDefault(); this.hit();
      });
      document.addEventListener("visibilitychange", () => { if (document.hidden) this.pause(false); });
      if ("IntersectionObserver" in window) new IntersectionObserver((en) => { if (!en[0].isIntersecting) this.pause(false); }, { threshold: .15 }).observe(this.cv);
    },
    fit() {
      const r = this.cv.parentElement.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
      this.w = r.width; this.h = Math.max(260, Math.min(380, r.width * .52));
      this.cv.style.height = this.h + "px";
      this.cv.width = this.w * dpr; this.cv.height = this.h * dpr; this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    },
    geom() {
      const g = this.h - 34, px = [this.w * .14, this.w * .86], ry = g - 82;
      return { g, px, ry, net: this.w / 2, peak: Math.min(this.h * .62, ry - 16) };
    },
    pos() {
      const G = this.geom(), x0 = G.px[this.side] + (this.side ? -26 : 26), x1 = G.px[1 - this.side] + (this.side ? 26 : -26);
      const t = this.t, x = x0 + (x1 - x0) * t, y = G.ry - 4 * G.peak * t * (1 - t);
      return { x, y, dir: Math.sign(x1 - x0) };
    },
    start() {
      this.hits = 0; this.side = 0; this.t = 0; this.dur = 1.3; this.running = true; this.paused = false;
      $("#fn-game-over").hidden = true; $("#fn-hit").disabled = false; $("#fn-pause").disabled = false;
      $("#fn-hits").textContent = "0"; this.setPause(false);
      this.cv.focus({ preventScroll: true }); live("Rally started. " + C.groom + " serves.");
      this.loop();
    },
    loop() { cancelAnimationFrame(this.raf); this.last = performance.now(); const f = (now) => { if (!this.running || this.paused) return; this.step(Math.min(.05, (now - this.last) / 1000)); this.last = now; this.draw(); this.raf = requestAnimationFrame(f); }; this.raf = requestAnimationFrame(f); },
    inWindow() { return this.t >= .7; },
    step(dt) {
      this.t += dt / this.dur;
      this.swing = this.swing.map((s) => Math.max(0, s - dt * 4));
      const G = this.geom();
      if (this.pos().y >= G.g - 4) this.end();
    },
    hit() {
      if (!this.running || this.paused) return;
      if (!this.inWindow()) return;
      const receiver = 1 - this.side;
      this.swing[receiver] = 1; this.side = receiver; this.t = 0;
      this.dur = Math.max(.62, this.dur * .955);
      this.hits++; this.total++; Sound.hit();
      $("#fn-hits").textContent = this.hits;
      if (this.hits > this.best) { this.best = this.hits; $("#fn-best").textContent = this.best; }
      const want = Math.floor(this.total / 5);
      if (want > this.unlocked && this.unlocked < C.story.length) this.unlock(this.unlocked, false);
    },
    end() {
      this.running = false; cancelAnimationFrame(this.raf); Sound.miss();
      $("#fn-hit").disabled = true; $("#fn-pause").disabled = true;
      const msg = this.hits === 0 ? "Out! Tap when the shuttle glows." : `Rally over: ${this.hits} hit${this.hits === 1 ? "" : "s"}.`;
      $("#fn-go-t").textContent = msg; $("#fn-start").textContent = "Play again";
      $("#fn-game-over").hidden = false; live(msg + " Best " + this.best + ".");
      this.draw();
    },
    setPause(p) { const b = $("#fn-pause"); b.setAttribute("aria-pressed", String(p)); b.textContent = p ? "Resume" : "Pause"; },
    pause(user) { if (!this.running || this.paused) return; this.paused = true; cancelAnimationFrame(this.raf); this.setPause(true); this.draw(); if (user) live("Paused."); },
    resume() { if (!this.running) return; this.paused = false; this.setPause(false); this.cv.focus({ preventScroll: true }); this.loop(); },
    unlock(i, quiet) {
      if (i >= C.story.length) return;
      const card = $(`.fn-hlc[data-i="${i}"]`);
      if (card.classList.contains("open")) return;
      card.classList.add("open"); this.unlocked = Math.max(this.unlocked, i + 1);
      $("#fn-hl").textContent = `${this.unlocked}/${C.story.length}`;
      if (quiet) return;
      const s = C.story[i], t = $("#fn-toast");
      t.innerHTML = `<span>Highlight unlocked</span><b>${esc(s.season)} · ${esc(s.title)}</b>`;
      t.classList.remove("show"); void t.offsetWidth; t.classList.add("show");
      live(`Highlight unlocked: ${s.season}, ${s.title}. ${s.text}`);
      Sound.cheer(1.4);
    },
    draw() {
      const c = this.ctx, w = this.w, h = this.h, G = this.geom();
      c.clearRect(0, 0, w, h);
      const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#04180f"); sky.addColorStop(.7, "#0b4a2f"); sky.addColorStop(1, "#0d5c3a");
      c.fillStyle = sky; c.fillRect(0, 0, w, h);
      // floodlight glow
      [w * .18, w * .82].forEach((x) => { const r = c.createRadialGradient(x, 0, 0, x, 0, h * .9); r.addColorStop(0, "rgba(255,255,240,.22)"); r.addColorStop(1, "rgba(255,255,240,0)"); c.fillStyle = r; c.fillRect(0, 0, w, h); });
      // court floor
      c.fillStyle = "#127a4b"; c.fillRect(0, G.g, w, h - G.g);
      c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(w * .04, G.g); c.lineTo(w * .96, G.g); c.stroke();
      c.beginPath(); [.04, .2, .8, .96].forEach((f) => { c.moveTo(w * f, G.g); c.lineTo(w * f, G.g + 8); }); c.stroke();
      // net
      c.fillStyle = "#e9eee6"; c.fillRect(G.net - 2, G.g - 96, 4, 96);
      c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1;
      for (let y = G.g - 92; y < G.g - 50; y += 6) { c.beginPath(); c.moveTo(G.net - 10, y); c.lineTo(G.net + 10, y); c.stroke(); }
      c.fillStyle = "#fff"; c.fillRect(G.net - 11, G.g - 94, 22, 4);
      // players
      const kits = [["#1f4fbf", "#f6a821", C.groom], ["#9d1b3f", "#5fbf6a", C.bride]];
      G.px.forEach((x, i) => {
        const k = kits[i], dir = i ? -1 : 1, sw = this.swing[i];
        c.save(); c.translate(x, G.g);
        c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(0, 0, 22, 5, 0, 0, 6.28); c.fill();
        c.strokeStyle = "#1d1410"; c.lineWidth = 6; c.lineCap = "round";
        c.beginPath(); c.moveTo(-6, -32); c.lineTo(-10, 0); c.moveTo(6, -32); c.lineTo(10, 0); c.stroke();
        c.fillStyle = k[0]; c.beginPath(); c.roundRect ? c.roundRect(-13, -66, 26, 38, 8) : c.rect(-13, -66, 26, 38); c.fill();
        c.fillStyle = k[1]; c.fillRect(-13, -50, 26, 4);
        c.fillStyle = "#d79c70"; c.beginPath(); c.arc(0, -78, 11, 0, 6.28); c.fill();
        c.fillStyle = "#1d1410"; c.beginPath(); c.arc(0, -82, 11, Math.PI, 0); c.fill();
        // racket arm
        const ang = (-1.9 + sw * 1.6) * dir;
        c.save(); c.translate(10 * dir, -60); c.rotate(ang * (dir > 0 ? 1 : 1));
        c.strokeStyle = "#d79c70"; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -22); c.stroke();
        c.strokeStyle = "#f6a821"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -22); c.lineTo(0, -38); c.stroke();
        c.strokeStyle = "#f4f7f2"; c.lineWidth = 2.5; c.beginPath(); c.ellipse(0, -50, 9, 13, 0, 0, 6.28); c.stroke();
        c.restore();
        c.fillStyle = "#f4f7f2"; c.font = "600 13px 'Barlow Condensed', sans-serif"; c.textAlign = "center";
        c.fillText(String(k[2]).toUpperCase(), 0, 22);
        c.restore();
      });
      // shuttle
      if (this.running || this.hits > 0) {
        const p = this.pos(), glow = this.running && this.inWindow();
        if (glow) { c.fillStyle = "rgba(246,168,33,.28)"; c.beginPath(); c.arc(p.x, p.y, 22, 0, 6.28); c.fill(); c.strokeStyle = "#f6a821"; c.lineWidth = 2; c.stroke(); }
        c.save(); c.translate(p.x, p.y); c.rotate(p.dir > 0 ? Math.PI / 2 + (this.t - .5) * 1.4 : -Math.PI / 2 - (this.t - .5) * 1.4);
        c.fillStyle = "#fff"; c.beginPath(); c.moveTo(-7, -14); c.lineTo(7, -14); c.lineTo(3, 2); c.lineTo(-3, 2); c.closePath(); c.fill();
        c.fillStyle = "#f6a821"; c.beginPath(); c.arc(0, 4, 4, 0, 6.28); c.fill();
        c.restore();
      }
      if (this.paused) { c.fillStyle = "rgba(0,0,0,.5)"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "700 28px Oswald, sans-serif"; c.textAlign = "center"; c.fillText("PAUSED", w / 2, h / 2); }
    }
  };
  let liveT = null;
  function live(msg) { const el = $("#fn-game-live"); clearTimeout(liveT); el.textContent = ""; liveT = setTimeout(() => { el.textContent = msg; }, 60); }

  /* ---------- Road to the Final ---------- */
  function showStage(i) {
    const s = stages[i];
    $$(".fn-pt").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.i === i)));
    $("#fn-stage").innerHTML = `
      <figure class="fn-stage-in"><img src="photos/${esc(s.photo)}-sm.jpg" alt="${esc(C.groom)} and ${esc(C.bride)} · ${esc(s.title)}">
      <figcaption><span class="fn-stage-tag">${esc(s.tag)} · ${esc(s.cat)} · ${esc(s.km)}</span><h3>${esc(s.place)}: ${esc(s.title)}</h3><p>${esc(s.text)}</p></figcaption></figure>`;
  }
  function wireRoad() {
    $$(".fn-pt").forEach((b) => b.addEventListener("click", () => showStage(+b.dataset.i)));
    showStage(0);
  }

  /* ---------- Gallery lightbox ---------- */
  function wireReplay() {
    const dlg = $("#fn-lb"), img = $("#fn-lb-img"), cap = $("#fn-lb-cap"), ctr = $("#fn-lb-ctr");
    let cur = 0, opener = null;
    const show = (i) => {
      cur = (i + C.gallery.length) % C.gallery.length;
      const g = C.gallery[cur];
      img.classList.remove("zoom"); img.src = `photos/${g.id}.jpg`; img.alt = g.alt;
      cap.textContent = g.alt; ctr.textContent = `${cur + 1} / ${C.gallery.length}`;
      void img.offsetWidth; img.classList.add("zoom");
    };
    $$(".fn-shot").forEach((b) => b.addEventListener("click", () => {
      opener = b; show(+b.dataset.i);
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
      $("#fn-lb-close").focus();
    }));
    const close = () => { if (dlg.open) dlg.close(); };
    dlg.addEventListener("close", () => { img.classList.remove("zoom"); if (opener) opener.focus(); });
    $("#fn-lb-close").addEventListener("click", close);
    $("#fn-lb-prev").addEventListener("click", () => show(cur - 1));
    $("#fn-lb-next").addEventListener("click", () => show(cur + 1));
    dlg.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") show(cur - 1); if (e.key === "ArrowRight") show(cur + 1); });
    dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });
  }

  /* ---------- Tickets ---------- */
  function hash(s) { let h = 2166136261; for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function crowd() {
    let s = "";
    for (let i = 0; i < 28; i++) s += `<i style="--d:${(i * .07).toFixed(2)}s;--c:${["#f6a821", "#f4f7f2", "#5fbf6a", "#e2445c", "#4fb3e9"][i % 5]}"></i>`;
    return `<div class="fn-crowdwave" aria-hidden="true">${s}</div>`;
  }
  function onRsvp(yes, name) {
    const h = hash(name.toLowerCase()), gate = String.fromCharCode(65 + (h % 6)), row = String.fromCharCode(65 + ((h >> 4) % 12)), seat = 1 + ((h >> 9) % 40);
    const wrap = $("#fn-pass-wrap");
    wrap.innerHTML = `
      <div class="fn-pass${yes ? "" : " fn-pass-home"}">
        <div class="fn-pass-hd"><span class="fn-ident-txt">SHAADI<b>SPORTS</b></span><span class="fn-live"><i aria-hidden="true"></i>${yes ? "CONFIRMED" : "ON AIR AT HOME"}</span></div>
        <h3 tabindex="-1" id="fn-pass-h">${yes ? "Your ticket to the final" : "Your couch-side pass"}</h3>
        <dl class="fn-pass-grid">
          <div class="fn-pass-name"><dt>Guest</dt><dd>${esc(name)}</dd></div>
          <div><dt>Gate</dt><dd>${yes ? gate : "TV"}</dd></div>
          <div><dt>Row</dt><dd>${yes ? row : "Sofa"}</dd></div>
          <div><dt>Seat</dt><dd>${yes ? seat : "Comfy"}</dd></div>
          <div><dt>Stand</dt><dd>${yes ? "Family Stand" : "Blessings Stand"}</dd></div>
        </dl>
        <p class="fn-pass-ev">${esc(C.dateText)} · ${esc(C.venueName)}</p>
        <p class="fn-pass-note">${yes ? "Screenshot this ticket. Gate and seat are just for fun: everyone gets the best view." : "We'll miss you in the stands. Thank you for your blessings."}</p>
        <span class="fn-barcode fn-barcode-h" aria-hidden="true"></span>
      </div>
      ${yes ? crowd() : ""}`;
    wrap.hidden = false;
    $("#fn-pass-h").focus({ preventScroll: true });
    wrap.scrollIntoView({ behavior: REDUCE ? "auto" : "smooth", block: "center" });
    if (yes) {
      FX.confetti({ colors: ["#f6a821", "#f4f7f2", "#127a4b", "#5fbf6a", "#e2445c", "#ffd166"] });
      Sound.cheer(2.6);
    }
  }

  /* ---------- Boot ---------- */
  function boot() {
    renderTop();
    $("#fn-main").innerHTML = hero() + players() + rally() + fixtures() + road() + stadium() + replay() + tickets();
    footer(); ticker();

    const cal = FX.calendarLinks(C);
    $("#fn-gcal").href = cal.google;
    $("#fn-ics").addEventListener("click", cal.ics);

    window.MSRsvp.mount($("#fn-rsvp"), { source: "final", submitLabel: "Get my ticket 🎟", onSuccess: onRsvp });

    wireCards(); wireRoad(); wireReplay(); Game.init();
    FX.reveal(".fn-rv, .fn-l3, .fn-prof");

    typewriter(); startCountdown();
    if (!REDUCE) document.body.classList.add("fn-anim");

    // Pause flashes when the hero leaves the screen; pause everything when the tab is hidden.
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((en) => { heroVisible = en[0].isIntersecting; heroVisible && !document.hidden ? startFlashes() : stopFlashes(); }, { threshold: .05 }).observe($("#fn-hero"));
    } else startFlashes();
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { stopFlashes(); stopCountdown(); document.body.classList.add("fn-hidden"); }
      else { startCountdown(); if (heroVisible) startFlashes(); document.body.classList.remove("fn-hidden"); }
    });
  }
  boot();
})();
