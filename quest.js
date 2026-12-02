/* Shaadi Quest: a 16-bit wedding adventure.
 * CRT boot -> title (PRESS START) -> character select -> playable tandem-cycle
 * side-scroller (Hyderabad -> Seattle -> mandap) with story checkpoints and a
 * static level select -> world map of events -> inventory (travel + venue) ->
 * lovetag high scores -> achievements gallery -> INSERT COIN RSVP -> credits.
 * Every sprite is drawn in code from pixel maps. No image files, no libraries.
 */
(function () {
  "use strict";
  const C = window.CONFIG, FX = window.MSFx, reduce = FX.reduce;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const col = (s, d) => (/^#[0-9a-f]{3,8}$/i.test(String(s)) ? s : d);
  const pad = (n, l = 2) => String(n).padStart(l, "0");
  const evs = C.events.flatMap((d, di) => d.items.map((e, j) => Object.assign({ day: d.day, short: d.short, w: di + 1, n: j + 1 }, e)));
  const boss = evs[evs.length - 1];
  const cal = FX.calendarLinks(C);

  // ---------- Chiptune (WebAudio, off until the player turns it on) ----------
  const Chip = {
    on: false, ac: null,
    enable(v) {
      this.on = v;
      if (v && !this.ac) { const A = window.AudioContext || window.webkitAudioContext; if (A) this.ac = new A(); }
      if (v && this.ac && this.ac.state === "suspended") this.ac.resume();
    },
    tone(f, d, type, v, when, slide) {
      if (!this.on || !this.ac) return;
      const t = this.ac.currentTime + (when || 0);
      const o = this.ac.createOscillator(), g = this.ac.createGain();
      o.type = type || "square"; o.frequency.setValueAtTime(f, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
      g.gain.setValueAtTime(v || .05, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g); g.connect(this.ac.destination); o.start(t); o.stop(t + d + .03);
    },
    seq(notes, step, type) { notes.forEach((f, i) => { if (f) this.tone(f, step * .9, type, .045, i * step); }); },
    blip() { this.tone(880, .06, "square", .04); },
    tick() { this.tone(1400, .018, "square", .015); },
    jump() { this.tone(260, .18, "square", .045, 0, 820); },
    coin() { this.tone(988, .08, "square", .05); this.tone(1319, .3, "square", .05, .08); },
    hit() { this.tone(160, .28, "sawtooth", .06, 0, 55); },
    start() { this.seq([523, 659, 784, 1047, 0, 784, 1047, 1319], .085); },
    fanfare() { this.seq([784, 988, 1175, 1568, 0, 1175, 1568], .09, "triangle"); }
  };

  // ---------- Pixel sprites ----------
  const PAL = { k: "#1a1020", s: "#eab48c", S: "#b97a50", h: "#2a1a14", e: "#1a1020", b: "#3f7be0", B: "#244c9c", p: "#ff5fa2", P: "#b8327a",
    g: "#ffb627", w: "#ffffff", t: "#2b3a6b", r: "#e0213a", q: "#8a78b8", Q: "#5d4c8c", y: "#2ee6c5", o: "#f39a2c", O: "#c4600f", G: "#7ccf4a", D: "#2f6b2a" };
  const SPR = {
    mukul: ["....hhhh....", "...hhhhhh...", "..hhhhhhhh..", "..hssssssh..", "..sesssses..", "..ssssssss..", "..hsSSSSsh..", "...hhhhhh...",
      "....ssss....", "..bbbbbbbb..", ".bbbbggbbbb.", ".sbbbbbbbbs.", ".sbbBBBBbbs.", "..tttttttt..", "..ttt..ttt..", "..kkk..kkk.."],
    shruti: ["....hhhh....", "...hhhhhh...", "..hhhhhhhh..", "..hssssssh..", "..hesrssesh.", "..hssssssh..", "..hsspPssh..", ".hhhssssshh.",
      ".hh.ssss.hh.", "..pppppppp..", ".ppgppppgpp.", ".spppppppps.", ".sppgggppps.", "..pppppppp..", "..PPPPPPPP..", "...kk..kk..."],
    you: ["....qqqq....", "...qqyyqq...", "..qqyqqyqq..", "..qqqqqyqq..", "..qqqqyqqq..", "..qqqyqqqq..", "..qqqqqqqq..", "...qqyqqq...",
      "....qqqq....", "..QQQQQQQQ..", ".QQQQyyQQQQ.", ".qQQQQQQQQq.", ".qQQQQQQQQq.", "..QQQQQQQQ..", "..QQQ..QQQ..", "..kkk..kkk.."],
    heart: [".rr.rr.", "rwrrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."],
    laddoo: ["..ooo..", ".ogooO.", "ooooogO", "ogoooOO", "oooogOO", ".OoOOO.", "..OOO.."],
    bug: ["...k..k...", "....kk....", "..GrGGrG..", "kGDGGGGDGk", ".GGGDDGGG.", "kGGGDDGGGk", ".k.k..k.k."],
    clock: ["..kkkkkk..", ".kwwwwwwk.", "kwwwrrwwwk", "kwwwrrwwwk", "kwwwrrwwwk", "kwwwrrwwwk", "kwwwwwwwwk", "kwwwrrwwwk", ".kwwwwwwk.", "..kkkkkk..", "...k..k...", "..kk..kk.."]
  };
  function drawSprite(ctx, rows, x, y, s, over) {
    const P = over ? Object.assign({}, PAL, over) : PAL;
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = r[i]; if (c !== ".") { ctx.fillStyle = P[c]; ctx.fillRect(x + i * s, y + j * s, s, s); } } });
  }
  function spriteCanvas(rows, s, over, cv) {
    const c = cv || document.createElement("canvas");
    c.width = rows[0].length * s; c.height = rows.length * s;
    drawSprite(c.getContext("2d"), rows, 0, 0, s, over); return c;
  }
  function paintSprites(root) { $$("canvas[data-spr]", root).forEach((c) => spriteCanvas(SPR[c.dataset.spr], +c.dataset.s || 6, null, c)); }

  // ---------- Page copy ----------
  const IG = C.insta || { bride: [], groom: [], trips: [] };
  const igPick = (list, id) => list.find((p) => p.id === id) || list[0] || null;
  const TRIPS = IG.trips || [];
  const PLAYERS = [
    { id: "mukul", tag: "P1", photo: igPick(IG.groom || [], "ig-m-portrait"), name: C.groom, full: C.groomFull, home: C.groomHome, cls: "Code Paladin", move: "Bhangra Combo x7",
      stats: [["Gaming", 10], ["Cycling", 8], ["Badminton", 7], ["Painting", 6]] },
    { id: "shruti", tag: "P2", photo: igPick(IG.bride || [], "ig-s-portrait"), name: C.bride, full: C.brideFull, home: C.brideHome, cls: "Pixel Sorceress", move: "Paintbrush Smash",
      stats: [["Gaming", 8], ["Cycling", 7], ["Badminton", 9], ["Painting", 10]] },
    { id: "you", tag: "P3", name: "YOU", full: "Our favourite guest", home: "Anywhere → Haryana", cls: "Legendary Guest", move: "Dance-floor Takeover",
      stats: [["Dancing", 10], ["Blessings", 10], ["Appetite", 9], ["Selfies", 8]] }
  ];
  const ACH = ["Moonlit Co-op", "Rose Collector", "Hand-in-Hand Combo", "Balloon Pop", "Garden Explorer", "Critical Hit: That Look", "Full Moon Speedrun",
    "Tilak Blessing +100", "Chunni Power-up", "Smile Streak x2", "Moon Boss Portrait", "Side Quest: The Stroll", "Staring Contest: Tie", "Family DLC",
    "Roka Unlocked", "Duo Selfie"];
  const NAV = [["q-title", "START"], ["q-select", "PLAYERS"], ["q-play", "PLAY"], ["q-map", "WORLD MAP"], ["q-bonus", "BONUS ROOM"], ...(TRIPS.length ? [["q-cleared", "CLEARED"]] : []), ["q-items", "ITEMS"],
    ["q-scores", "SCORES"], ["q-gallery", "ACHIEVEMENTS"], ["q-rsvp", "INSERT COIN"], ["q-credits", "CREDITS"]];
  const ord = (n) => n + (n === 1 ? "ST" : n === 2 ? "ND" : n === 3 ? "RD" : "TH");
  const slots = C.travel.map((t) => ({ icon: t.icon, name: t.title, rar: "COMMON", text: t.text }))
    .concat([{ icon: "🗝", name: "Venue Pass", rar: "KEY ITEM", text: `${C.venueName}. ${C.venueAddress}`, act: "venue" },
      { icon: "💾", name: "Save Point", rar: "RARE", text: `Save ${C.dateText} to your calendar so the quest can't start without you.`, act: "save" }]);

  // ---------- Markup ----------
  $("#q-hud").innerHTML = `
    <a class="q-brand" href="#q-title" aria-label="Shaadi Quest, back to title">SQ</a>
    <nav class="q-nav" aria-label="Game menu"><ul>${NAV.map(([id, l]) => `<li><a href="#${id}">${l}</a></li>`).join("")}</ul></nav>
    <button class="q-snd" id="q-snd" type="button" aria-pressed="false"><span aria-hidden="true">♪</span> SOUND <b>OFF</b></button>`;

  $("#q-main").innerHTML = `
  <section class="q-title" id="q-title" aria-labelledby="q-h1">
    <canvas class="q-sky" id="q-sky" aria-hidden="true"></canvas>
    <div class="q-title-in">
      <p class="q-presents">M&amp;S STUDIOS PRESENTS</p>
      <h1 class="q-h1" id="q-h1"><span>SHAADI</span> <span>QUEST</span></h1>
      <p class="q-tagline">${esc(C.groom)} <span class="q-pink" aria-label="and">♥</span> ${esc(C.bride)} · ${esc(C.dateText)}</p>
      <div class="q-duo" aria-hidden="true"><canvas data-spr="mukul" data-s="5"></canvas><span class="q-duo-h">♥</span><canvas data-spr="shruti" data-s="5"></canvas></div>
      <button class="q-start" id="q-start" type="button">PRESS START</button>
      <div class="q-boss">
        <p class="q-boss-k">BOSS BATTLE IN</p>
        <p class="q-boss-t" id="q-cd" aria-live="off">---D --:--:--</p>
        <p class="q-boss-n">Final boss: ${esc(boss.name)} · ${esc(C.venueName)}</p>
      </div>
      <p class="q-copy">© 2027 M&amp;S STUDIOS · 1–2 PLAYERS + YOU</p>
    </div>
  </section>

  <section class="q-sec" id="q-select" aria-labelledby="q-sel-h">
    <p class="q-kick">SCREEN 02 · PLAYER SELECT</p>
    <h2 class="q-h" id="q-sel-h">Choose your player</h2>
    <div class="q-chars">${PLAYERS.map((p) => `
      <article class="q-char q-frame" data-p="${p.id}">
        <p class="q-char-tag">${p.tag}</p>
        <div class="q-char-stage${p.photo ? " has-pic" : ""}">${p.photo ? `<span class="q-char-pic"><img src="photos/${esc(p.photo.id)}-sm.jpg" alt="${esc(p.photo.alt)}" loading="lazy" width="480" height="600"></span>` : ""}<canvas data-spr="${p.id}" data-s="7" role="img" aria-label="Pixel art of ${esc(p.name)}"></canvas></div>
        <h3>${esc(p.name)}</h3>
        <p class="q-char-meta">${esc(p.full)}<br>${esc(p.home)}</p>
        <p class="q-char-cls">CLASS: ${esc(p.cls)}</p>
        <ul class="q-stats">${p.stats.map(([k, v]) => `<li><span>${esc(k)}</span><span class="q-bar" role="img" aria-label="${esc(k)} ${v} out of 10"><i style="--v:${v}"></i></span></li>`).join("")}</ul>
        <p class="q-char-mv">SPECIAL: ${esc(p.move)}</p>
        <button class="q-btn q-pick" type="button" aria-pressed="false" data-p="${p.id}">SELECT ${p.tag}</button>
      </article>`).join("")}</div>
    <p class="q-msg" id="q-sel-msg" role="status" aria-live="polite">P1 and P2 are locked in. P3 slot is open.</p>
  </section>

  <section class="q-sec" id="q-play" aria-labelledby="q-play-h">
    <p class="q-kick">SCREEN 03 · STAGE 1</p>
    <h2 class="q-h" id="q-play-h">The road to the mandap</h2>
    <p class="q-lead">Ride our tandem from Hyderabad to Seattle to the mandap. Jump over bugs and deadlines, grab hearts and laddoos. Every checkpoint unlocks a chapter of our story. Totally optional: the level select below has every chapter.</p>
    <div class="q-game q-frame" id="q-game">
      <canvas id="q-cv" width="320" height="180" role="img" aria-label="Side-scrolling game: ${esc(C.groom)} and ${esc(C.bride)} ride a tandem bicycle"></canvas>
      <div class="q-ov" id="q-ov"></div>
    </div>
    <div class="q-pad">
      <button class="q-btn q-btn-big" id="q-jump" type="button" disabled>▲ JUMP</button>
      <button class="q-btn q-btn-alt" id="q-pause" type="button" disabled>II PAUSE</button>
      <p class="q-keys">SPACE · ↑ · TAP to jump &nbsp; P to pause</p>
    </div>
    <p class="sr-only" id="q-game-live" aria-live="polite"></p>
    <div class="q-levels q-frame" id="q-levels">
      <h3>LEVEL SELECT <small>no playing needed</small></h3>
      ${window.MSScooter ? `<figure class="q-hyd">
        <div class="q-hyd-art">${window.MSScooter({ animate: true, theme: "night" })}</div>
        <figcaption><span class="q-hyd-k">WORLD 1 · START ZONE</span><b>HYDERABAD</b><span>Levels 1-1 and 1-2. Where P1 met P2, and the scooter rides began.</span></figcaption>
      </figure>` : ""}
      <ol>${C.story.map((s, i) => `<li><button class="q-lvl" type="button" data-ch="${i}"><span class="q-lvl-n">1-${i + 1}</span><span class="q-lvl-t"><b>${esc(s.title)}</b><span>${esc(s.season)} · ${esc(s.place)}</span></span><span class="q-lvl-s" aria-hidden="true">☆</span><span class="sr-only q-lvl-sr"></span></button></li>`).join("")}</ol>
    </div>
  </section>

  <section class="q-sec" id="q-map" aria-labelledby="q-map-h">
    <p class="q-kick">SCREEN 04 · WORLD MAP</p>
    <h2 class="q-h" id="q-map-h">Two worlds, ${evs.length} levels</h2>
    <p class="q-lead">Every ceremony is a level. Select one for the quest brief and the dress colour.</p>
    ${C.events.map((d, di) => `
    <div class="q-world q-frame">
      <h3><span class="q-world-n">WORLD ${di + 1}</span> ${esc(d.day)}</h3>
      <ol class="q-nodes">${d.items.map((e, j) => `<li><button class="q-node" type="button" data-ev="${esc(e.id)}" style="--a:${col(e.colors[0], "#ff5fa2")};--b:${col(e.colors[1], "#7b4dff")}">
        <span class="q-node-ic" aria-hidden="true">${esc(e.icon)}</span>
        <span class="q-node-n">${di + 1}-${j + 1} ${esc(e.name)}${e.id === boss.id ? ` <em class="q-bosstag">BOSS</em>` : ""}</span>
        <span class="q-node-hi" lang="hi">${esc(e.hindi)}</span>
        <span class="q-node-t">${esc(e.time)}</span>
        <span class="q-node-d"><i aria-hidden="true"></i>Dress: ${esc(e.dress)}</span>
      </button></li>`).join("")}</ol>
    </div>`).join("")}
  </section>

  <section class="q-sec" id="q-bonus" aria-labelledby="q-bonus-h">
    <p class="q-kick">SCREEN 04 · SECRET WARP · BONUS ROOM</p>
    <h2 class="q-h" id="q-bonus-h">Bonus room</h2>
    <p class="q-lead">You found the secret warp pipe. Three mini-games, no lives lost: scratch the mystery card, gear up for every level, then pick your party.</p>
    <div class="q-bonus">
      <article class="q-bx q-frame q-bx-scratch" aria-labelledby="q-bx1-h">
        <p class="q-bx-tag" aria-hidden="true">GAME 1</p>
        <h3 class="q-bx-h" id="q-bx1-h">SCRATCH CARD: MYSTERY DATE</h3>
        <div id="q-x-scratch"></div>
      </article>
      <article class="q-bx q-frame" aria-labelledby="q-bx2-h">
        <p class="q-bx-tag" aria-hidden="true">GAME 2</p>
        <h3 class="q-bx-h" id="q-bx2-h">OUTFIT SHOP</h3>
        <p class="q-bx-sub">Equip the right colours for each world.</p>
        <div id="q-x-dress"></div>
      </article>
      <article class="q-bx q-frame" aria-labelledby="q-bx3-h">
        <p class="q-bx-tag" aria-hidden="true">GAME 3</p>
        <h3 class="q-bx-h" id="q-bx3-h">PICK YOUR PARTY</h3>
        <p class="q-bx-sub">Choose a side, add your name, save your player badge. Then <a href="#q-rsvp">insert a coin</a>.</p>
        <div id="q-x-badge"></div>
      </article>
    </div>
  </section>
${TRIPS.length ? `
  <section class="q-sec" id="q-cleared" aria-labelledby="q-clr-h">
    <p class="q-kick">SCREEN 04 · BONUS · LEVELS CLEARED</p>
    <h2 class="q-h" id="q-clr-h">${TRIPS.length} / ${TRIPS.length} worlds cleared</h2>
    <p class="q-lead">Before the wedding worlds, we beat these together. Same spot, two cameras: one screenshot per player. Select a stage to replay both shots.</p>
    <ol class="q-clr">${TRIPS.map((t, i) => `<li><button class="q-clr-b" type="button" data-i="${i}" style="--k:${i}" aria-label="World ${i + 1}-1, ${esc(t.place)}, ${esc(t.region)}: stage clear. Open ${esc(C.bride)}'s and ${esc(C.groom)}'s photos">
      <span class="q-clr-hd" aria-hidden="true"><b>WORLD ${i + 1}-1</b> ${esc(t.place)}</span>
      <span class="q-clr-pair" aria-hidden="true">
        <span class="q-clr-shot q-clr-s"><img src="photos/${esc(t.s)}-sm.jpg" alt="" loading="lazy" width="480" height="600"><i>P2 ${esc(C.bride)}</i></span>
        <span class="q-clr-shot q-clr-m"><img src="photos/${esc(t.m)}-sm.jpg" alt="" loading="lazy" width="480" height="600"><i>P1 ${esc(C.groom)}</i></span>
        <span class="q-stamp">STAGE<br>CLEAR</span>
      </span>
      <span class="q-clr-ft" aria-hidden="true"><span>${esc(t.region)}</span><span class="q-clr-st">★★</span></span>
    </button></li>`).join("")}</ol>
  </section>` : ""}

  <section class="q-sec" id="q-items" aria-labelledby="q-items-h">
    <p class="q-kick">SCREEN 05 · INVENTORY</p>
    <h2 class="q-h" id="q-items-h">Pack your bag</h2>
    <div class="q-inv">
      <div class="q-slots q-frame" role="group" aria-label="Inventory items">${slots.map((s, i) => `<button class="q-slot" type="button" data-i="${i}" aria-pressed="false" aria-controls="q-item"><span aria-hidden="true">${esc(s.icon)}</span><b>${esc(s.name)}</b></button>`).join("")}${"<span class=\"q-slot q-slot-empty\" aria-hidden=\"true\"></span>".repeat(Math.max(0, 8 - slots.length))}</div>
      <div class="q-item q-frame" id="q-item" aria-live="polite"></div>
    </div>
    <div class="q-areamap q-frame">
      <p class="q-areamap-h">AREA MAP · ${esc(C.venueName)}</p>
      <iframe title="Map of ${esc(C.venueName)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
        src="https://maps.google.com/maps?q=${encodeURIComponent(C.venueName + ", " + C.venueAddress)}&amp;z=12&amp;output=embed"></iframe>
    </div>
  </section>

  <section class="q-sec" id="q-scores" aria-labelledby="q-scores-h">
    <p class="q-kick">SCREEN 06 · HIGH SCORES</p>
    <h2 class="q-h" id="q-scores-h">Lovetag leaderboard</h2>
    <div class="q-frame q-hs-wrap">
      <table class="q-hs">
        <caption class="sr-only">Wedding hashtags ranked like arcade high scores. Select a hashtag to copy it.</caption>
        <thead><tr><th scope="col">RANK</th><th scope="col">LOVETAG</th><th scope="col">SCORE</th></tr></thead>
        <tbody>${C.lovetags.map((t, i) => `<tr><td class="q-hs-r">${ord(i + 1)}</td>
          <td><button class="q-tag" type="button" data-tag="${esc(t.tag)}">${esc(t.tag)}</button><span class="q-hs-why">${esc(t.why)}</span></td>
          <td class="q-hs-s">${i < 9 ? String(9 - i).repeat(6) : "000000"}</td></tr>`).join("")}</tbody>
      </table>
      <p class="q-msg" id="q-tag-msg" role="status" aria-live="polite">Select a tag to copy it. Use it on every post.</p>
    </div>
  </section>

  <section class="q-sec" id="q-gallery" aria-labelledby="q-gal-h">
    <p class="q-kick">SCREEN 07 · ACHIEVEMENTS</p>
    <h2 class="q-h" id="q-gal-h">${C.gallery.length} / ${C.gallery.length} unlocked</h2>
    <ul class="q-ach">${C.gallery.map((p, i) => `<li><button class="q-ach-b" type="button" data-i="${i}">
      <span class="q-ach-img"><img src="photos/${esc(p.id)}-sm.jpg" alt="${esc(p.alt)}" loading="lazy" width="600" height="600"></span>
      <span class="q-ach-t"><span aria-hidden="true">🏆</span> ${esc(ACH[i] || "Secret Achievement")}</span>
      <span class="q-ach-u">UNLOCKED</span></button></li>`).join("")}</ul>
  </section>

  <section class="q-sec" id="q-rsvp" aria-labelledby="q-rsvp-h">
    <p class="q-kick">SCREEN 08 · PLAYER 3</p>
    <div class="q-cab">
      <div class="q-marquee"><h2 class="q-h" id="q-rsvp-h">Join the party</h2></div>
      <div class="q-screen">
        <p class="q-lead">Kindly reply by <b>${esc(C.rsvpBy)}</b>. One coin, unlimited blessings.</p>
        <div class="q-slotbox" id="q-slotbox">
          <button class="q-coin-btn" id="q-coin" type="button" aria-controls="q-form"><span class="q-coin" aria-hidden="true"></span>INSERT COIN</button>
          <p class="q-credit" id="q-credit" aria-live="polite">CREDITS 0</p>
        </div>
        <div class="q-form" id="q-form" hidden></div>
      </div>
      <div class="q-cab-base" aria-hidden="true"><i></i><i></i><i></i></div>
    </div>
  </section>

  <section class="q-sec q-credits" id="q-credits" aria-labelledby="q-cr-h">
    <p class="q-kick">SCREEN 09 · CREDITS</p>
    <h2 class="q-h" id="q-cr-h">Thank you for playing</h2>
    <div class="q-cart">${window.MSLogo({ labels: true, animate: false })}</div>
    <dl class="q-roll">
      <div><dt>PLAYER 1</dt><dd>${esc(C.groomFull)} · ${esc(C.groomHome)}</dd></div>
      <div><dt>PLAYER 2</dt><dd>${esc(C.brideFull)} · ${esc(C.brideHome)}</dd></div>
      <div><dt>PLAYER 3</dt><dd>You, obviously</dd></div>
      <div><dt>LEVEL DESIGN</dt><dd>Both families</dd></div>
      <div><dt>WORLDS</dt><dd>${C.events.map((d) => esc(d.short)).join(" · ")}</dd></div>
      <div><dt>FINAL STAGE</dt><dd>${esc(C.venueName)}</dd></div>
      <div><dt>CATERING</dt><dd>Infinite laddoos</dd></div>
    </dl>
    <p class="q-lead" lang="hi">आपकी उपस्थिति हमारा सौभाग्य</p>
    <button class="q-start q-again" id="q-again" type="button">PRESS START TO PLAY AGAIN</button>
  </section>`;

  $("#q-foot").innerHTML = `
    <p>${C.lovetags.map((t) => esc(t.tag)).join(" · ")}</p>
    <p>${esc(C.groom)} &amp; ${esc(C.bride)} · ${esc(C.dateText)} · ${esc(C.venueName)}</p>
    <p class="q-small">A fan-made parody for our wedding. Not affiliated with any brand. No cartridges were blown into during development.</p>`;

  // Dialogs + toast live outside main
  document.body.insertAdjacentHTML("beforeend", `
    <dialog class="q-dlg" id="q-dlg" aria-labelledby="q-dlg-t">
      <div class="q-dlg-in">
        <div class="q-dlg-pic" id="q-dlg-pic" aria-hidden="true"></div>
        <div class="q-dlg-body">
          <p class="q-dlg-who" id="q-dlg-who"></p>
          <h2 class="q-dlg-t" id="q-dlg-t"></h2>
          <p class="q-dlg-txt"><span id="q-dlg-type" aria-hidden="true"></span><span class="q-caret" aria-hidden="true">▌</span><span class="sr-only" id="q-dlg-sr"></span></p>
          <div class="q-dlg-act"><span class="q-dlg-pg" id="q-dlg-pg" aria-hidden="true"></span><button class="q-btn" id="q-dlg-next" type="button">OK ▶</button></div>
        </div>
      </div>
    </dialog>
    <dialog class="q-lb" id="q-lb" aria-label="Achievement photo">
      <figure><img id="q-lb-img" alt=""><figcaption id="q-lb-cap"></figcaption></figure>
      <div class="q-lb-act">
        <button class="q-btn q-btn-alt" id="q-lb-prev" type="button" aria-label="Previous photo">◀</button>
        <button class="q-btn" id="q-lb-close" type="button">CLOSE ✕</button>
        <button class="q-btn q-btn-alt" id="q-lb-next" type="button" aria-label="Next photo">▶</button>
      </div>
    </dialog>
    <div class="q-toast" id="q-toast" role="status" aria-live="polite"></div>`);

  paintSprites(document);

  // ---------- Bonus room (shared extras, pixel skin via --x-* in quest.css) ----------
  if (window.MSExtras) {
    const X = window.MSExtras;
    X.scratch($("#q-x-scratch"), { title: false, onReveal: () => { Chip.coin(); achieve("Mystery Date Unlocked", C.dateText); } });
    X.dressPlanner($("#q-x-dress"), { title: false });
    X.badges($("#q-x-badge"), { title: false });
  }

  // ---------- Sound toggle ----------
  const snd = $("#q-snd");
  snd.addEventListener("click", () => {
    const on = !Chip.on; Chip.enable(on);
    snd.setAttribute("aria-pressed", String(on)); snd.querySelector("b").textContent = on ? "ON" : "OFF";
    if (on) Chip.coin();
  });
  // menu blips
  document.addEventListener("click", (e) => { if (e.target.closest(".q-nav a, .q-pick, .q-slot, .q-node, .q-lvl, .q-tag, .q-ach-b")) Chip.blip(); });

  // ---------- Toast + pixel confetti ----------
  const toast = $("#q-toast"); let toastT = 0;
  function achieve(name, sub) {
    clearTimeout(toastT);
    toast.innerHTML = `<span class="q-toast-i" aria-hidden="true">🏆</span><span><b>ACHIEVEMENT UNLOCKED</b><span>${esc(name)}</span>${sub ? `<small>${esc(sub)}</small>` : ""}</span>`;
    toast.classList.add("on"); Chip.fanfare();
    toastT = setTimeout(() => toast.classList.remove("on"), 5000);
  }
  function pixelConfetti() {
    if (reduce) return;
    const S = 4, c = document.createElement("canvas"), x = c.getContext("2d");
    c.setAttribute("aria-hidden", "true"); c.className = "q-confetti";
    c.width = Math.ceil(innerWidth / S); c.height = Math.ceil(innerHeight / S);
    document.body.appendChild(c);
    const cols = ["#ff5fa2", "#2ee6c5", "#ffb627", "#7b4dff", "#ffffff", "#e0213a"];
    const P = Array.from({ length: 140 }, () => ({ x: c.width / 2 + (Math.random() - .5) * 20, y: c.height * .45, vx: (Math.random() - .5) * 4,
      vy: -Math.random() * 4 - 1, s: Math.random() < .3 ? 2 : 1, c: cols[(Math.random() * cols.length) | 0] }));
    let f = 0;
    (function tick() {
      x.clearRect(0, 0, c.width, c.height);
      P.forEach((p) => { p.vy += .08; p.vx *= .99; p.x += p.vx; p.y += p.vy; x.fillStyle = p.c; x.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); });
      if (++f < 240) requestAnimationFrame(tick); else c.remove();
    })();
  }

  // ---------- RPG dialogue box with typewriter ----------
  const dlg = $("#q-dlg"), dType = $("#q-dlg-type"), dNext = $("#q-dlg-next"), dPg = $("#q-dlg-pg");
  let dPages = [], dIdx = 0, typeT = 0, typing = false, dOnClose = null, dSkip = false;
  function typePage() {
    clearInterval(typeT); typeT = 0;
    const text = dPages[dIdx];
    dPg.textContent = dPages.length > 1 ? `${dIdx + 1}/${dPages.length}` : "";
    const last = dIdx === dPages.length - 1;
    const done = () => { typing = false; dlg.classList.remove("typing"); dNext.textContent = last ? "OK ▶" : "NEXT ▼"; };
    if (reduce) { dType.textContent = text; done(); return; }
    let i = 0; typing = true; dlg.classList.add("typing"); dNext.textContent = "SKIP ▶▶"; dType.textContent = "";
    typeT = setInterval(() => {
      i += 1; dType.textContent = text.slice(0, i);
      if (i % 3 === 0) Chip.tick();
      if (i >= text.length) { clearInterval(typeT); typeT = 0; done(); }
    }, 26);
  }
  function say(o) {
    if (dlg.open) { const f = dOnClose; dOnClose = null; dSkip = true; dlg.close(); if (f) f(); }
    dPages = o.pages; dIdx = 0; dOnClose = o.onClose || null;
    $("#q-dlg-who").textContent = o.who; $("#q-dlg-t").textContent = o.title;
    $("#q-dlg-sr").textContent = o.pages.join(" ");
    const pic = $("#q-dlg-pic");
    pic.style.cssText = o.grad ? `--a:${o.grad[0]};--b:${o.grad[1]}` : "";
    pic.className = "q-dlg-pic" + (o.photo ? " has-photo" : "");
    if (o.photo) pic.innerHTML = `<img src="photos/${esc(o.photo)}-sm.jpg" alt="">`;
    else if (o.icon) pic.innerHTML = `<span>${esc(o.icon)}</span>`;
    else { pic.innerHTML = ""; const cv = document.createElement("canvas"); spriteCanvas(SPR[o.sprite || "you"], 6, null, cv); pic.appendChild(cv); }
    dlg.showModal(); dNext.focus();
    typePage();
  }
  dNext.addEventListener("click", () => {
    if (typing) { clearInterval(typeT); typeT = 0; dType.textContent = dPages[dIdx]; typing = false; dlg.classList.remove("typing");
      dNext.textContent = dIdx === dPages.length - 1 ? "OK ▶" : "NEXT ▼"; return; }
    Chip.blip();
    if (dIdx < dPages.length - 1) { dIdx++; typePage(); } else dlg.close();
  });
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", () => {
    if (dSkip) { dSkip = false; return; }
    clearInterval(typeT); typeT = 0; typing = false; dlg.classList.remove("typing");
    const f = dOnClose; dOnClose = null; if (f) f();
  });

  // ---------- Title: boot sequence, sky, countdown ----------
  function drawSky() {
    const cv = $("#q-sky"), box = cv.parentElement.getBoundingClientRect();
    const w = 200, h = Math.max(90, Math.round(w * box.height / Math.max(1, box.width)));
    cv.width = w; cv.height = h;
    const x = cv.getContext("2d");
    bands(x, w, h, ["#0e0724", "#1a0d3a", "#2b1458", "#4a1a72", "#7a2486", "#b8357f", "#ff5fa2", "#ff9a5c"]);
    const R = rng(11022027);
    for (let i = 0; i < 70; i++) { x.fillStyle = R() < .2 ? "#2ee6c5" : "#fff3d6"; x.fillRect((R() * w) | 0, (R() * h * .55) | 0, 1, 1); }
    // moon
    const mx = Math.round(w * .78), my = Math.round(h * .2);
    for (let yy = -9; yy <= 9; yy++) for (let xx = -9; xx <= 9; xx++) if (xx * xx + yy * yy <= 81) { x.fillStyle = (xx + 3) * (xx + 3) + (yy + 2) * (yy + 2) < 20 ? "#fff8e0" : "#ffe7a8"; x.fillRect(mx + xx, my + yy, 1, 1); }
    // far mountains + hills
    x.fillStyle = "#3a1660";
    for (let i = 0; i < w; i++) { const hh = 22 + Math.sin(i * .07) * 7 + Math.sin(i * .19) * 3; x.fillRect(i, h - Math.round(hh) - 14, 1, 40); }
    x.fillStyle = "#24103f";
    for (let i = 0; i < w; i++) { const hh = 12 + Math.sin(i * .05 + 2) * 5; x.fillRect(i, h - Math.round(hh), 1, 20); }
    // tiny skylines: minarets left, needle right
    x.fillStyle = "#1a0b30";
    [[10, 26], [24, 26]].forEach(([a, b]) => { x.fillRect(a, h - 14 - b, 3, b); x.fillRect(a - 1, h - 16 - b, 5, 2); });
    x.fillRect(12, h - 26, 14, 12);
    x.fillRect(w - 26, h - 52, 2, 40); x.fillRect(w - 30, h - 52, 10, 3); x.fillRect(w - 25, h - 60, 1, 8);
    // fireflies
    x.fillStyle = "#ffb627";
    for (let i = 0; i < 14; i++) x.fillRect((R() * w) | 0, h - 4 - ((R() * 18) | 0), 1, 1);
  }
  drawSky();
  let skyT = 0; addEventListener("resize", () => { clearTimeout(skyT); skyT = setTimeout(drawSky, 150); });

  FX.countdown(C.weddingStart, (t) => { $("#q-cd").textContent = `${pad(t.d, 3)}D ${pad(t.h)}:${pad(t.m)}:${pad(t.s)}`; });

  (function boot() {
    try { if (reduce || sessionStorage.getItem("q-booted")) return; sessionStorage.setItem("q-booted", "1"); } catch (e) { if (reduce) return; }
    const el = document.createElement("div");
    el.className = "q-boot"; el.setAttribute("aria-hidden", "true");
    el.innerHTML = `<pre></pre><p>PRESS ANY KEY</p>`;
    document.body.appendChild(el);
    const pre = el.querySelector("pre");
    const lines = ["MS-BIOS v11.02.2027", "CPU: 2 HEARTS @ INFINITE MHz", `LOADING ${C.groom.toUpperCase()}.SAV ...... OK`, `LOADING ${C.bride.toUpperCase()}.SAV ...... OK`,
      "MOUNTING /HYDERABAD /SEATTLE /HOME", "LADDOO CACHE ........ 9999", "", "READY."];
    let i = 0, t = 0;
    const end = () => { clearTimeout(t); el.classList.add("off"); setTimeout(() => el.remove(), 500); removeEventListener("keydown", end); el.removeEventListener("click", end); };
    const step = () => { pre.textContent += lines[i++] + "\n"; t = setTimeout(i < lines.length ? step : end, i < lines.length ? 170 : 500); };
    addEventListener("keydown", end); el.addEventListener("click", end);
    t = setTimeout(step, 250);
  })();

  const go = (id) => { const el = document.getElementById(id); el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); const h = el.querySelector("h2, h1"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };
  $("#q-start").addEventListener("click", () => { Chip.start(); go("q-select"); });
  $("#q-again").addEventListener("click", () => { Chip.start(); go("q-title"); });

  // ---------- Character select ----------
  const selMsg = $("#q-sel-msg");
  $$(".q-pick").forEach((b) => b.addEventListener("click", () => {
    $$(".q-pick").forEach((x) => { x.setAttribute("aria-pressed", String(x === b)); x.closest(".q-char").classList.toggle("on", x === b); });
    const p = PLAYERS.find((x) => x.id === b.dataset.p);
    selMsg.innerHTML = p.id === "you"
      ? `P3 selected: ${esc(p.cls)}! Unlock your slot: <a href="#q-rsvp">insert a coin</a>.`
      : `${esc(p.tag)} ${esc(p.name)} selected. Special move: ${esc(p.move)}. <a href="#q-play">Start the stage</a>.`;
  }));

  // ---------- World map ----------
  $$(".q-node").forEach((b) => b.addEventListener("click", () => {
    const e = evs.find((x) => x.id === b.dataset.ev);
    say({ who: `WORLD ${e.w}-${e.n} · ${e.short}`, title: `${e.name} · ${e.hindi}`, icon: e.icon, grad: [col(e.colors[0], "#ff5fa2"), col(e.colors[1], "#7b4dff")],
      pages: [e.note, `When: ${e.day}, ${e.time}. Dress colour: ${e.dress}.`, e.id === boss.id ? "This is the final boss. Bring tissues and your best blessings." : "Reward: food, music and memories with the whole party."] });
  }));

  // ---------- Inventory ----------
  const item = $("#q-item");
  function showItem(i) {
    const s = slots[i];
    $$(".q-slot[data-i]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.i === i)));
    let act = "";
    if (s.act === "venue") act = `<a class="q-btn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(C.venueName + " " + C.venueAddress)}">USE: GET DIRECTIONS</a>`;
    if (s.act === "save") act = `<a class="q-btn" target="_blank" rel="noopener" href="${esc(cal.google)}">SAVE TO GOOGLE</a> <button class="q-btn q-btn-alt" type="button" id="q-ics">DOWNLOAD .ICS</button>`;
    item.innerHTML = `<p class="q-item-ic" aria-hidden="true">${esc(s.icon)}</p><p class="q-item-r">${esc(s.rar)}</p><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p>${act ? `<p class="q-item-act">${act}</p>` : ""}`;
    const ics = $("#q-ics"); if (ics) ics.addEventListener("click", cal.ics);
  }
  $$(".q-slot[data-i]").forEach((b) => b.addEventListener("click", () => showItem(+b.dataset.i)));
  showItem(slots.length - 2);

  // ---------- High scores ----------
  let tagged = false;
  $$(".q-tag").forEach((b) => b.addEventListener("click", () => {
    const msg = $("#q-tag-msg");
    (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.tag) : Promise.reject())
      .then(() => { msg.textContent = `COPIED ${b.dataset.tag} ✓`; Chip.coin(); if (!tagged) { tagged = true; achieve("Hashtag Hero", b.dataset.tag); } },
        () => { msg.textContent = `Copy this: ${b.dataset.tag}`; });
  }));

  // ---------- Achievements lightbox ----------
  // One lightbox, two photo sets: achievements, and the cleared-level screenshot pairs.
  const LB_SETS = {
    ach: { label: "Achievement photo", items: C.gallery.map((p, i) => ({ id: p.id, alt: p.alt,
      cap: `<b>🏆 ${esc(ACH[i] || "Secret Achievement")}</b> <span>${i + 1} / ${C.gallery.length}</span>` })) },
    clr: { label: "Stage clear screenshot", items: TRIPS.flatMap((t, i) => [[t.s, "P2", C.bride], [t.m, "P1", C.groom]].map(([id, tag, who], k) => ({ id,
      alt: `${who} at ${t.place}, ${t.region}`,
      cap: `<b>WORLD ${i + 1}-1 · ${esc(t.place)} · STAGE CLEAR</b> <span>${tag} ${esc(who)} · ${i * 2 + k + 1} / ${TRIPS.length * 2}</span>` }))) }
  };
  const lb = $("#q-lb"); let lbI = 0, lbSet = LB_SETS.ach, lbFrom = null;
  function lbShow(i) {
    const L = lbSet.items;
    lbI = (i + L.length) % L.length;
    const p = L[lbI];
    const img = $("#q-lb-img"); img.src = `photos/${p.id}.jpg`; img.alt = p.alt;
    $("#q-lb-cap").innerHTML = p.cap;
  }
  function lbOpen(set, i, from) {
    lbSet = LB_SETS[set]; lbFrom = from; lb.setAttribute("aria-label", lbSet.label);
    lbShow(i); lb.showModal(); $("#q-lb-close").focus();
  }
  lb.addEventListener("close", () => { if (lbFrom) lbFrom.focus(); lbFrom = null; });
  $$(".q-ach-b").forEach((b) => b.addEventListener("click", () => lbOpen("ach", +b.dataset.i, b)));
  $$(".q-clr-b").forEach((b) => b.addEventListener("click", () => { Chip.coin(); lbOpen("clr", +b.dataset.i * 2, b); }));
  $("#q-lb-prev").addEventListener("click", () => lbShow(lbI - 1));
  $("#q-lb-next").addEventListener("click", () => lbShow(lbI + 1));
  $("#q-lb-close").addEventListener("click", () => lb.close());
  lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") lbShow(lbI - 1); if (e.key === "ArrowRight") lbShow(lbI + 1); });

  // ---------- RSVP: insert coin ----------
  const form = $("#q-form"), coinBtn = $("#q-coin"), credit = $("#q-credit");
  window.MSRsvp.mount(form, { source: "quest", submitLabel: "▶ PRESS START TO SEND",
    onSuccess: (yes, name) => {
      if (yes) { achieve("Wedding Guest", `Welcome to the party, ${name}`); pixelConfetti(); credit.textContent = "PLAYER 3 HAS JOINED"; }
      else { achieve("Blessings Sent", "Your save file is safe with us"); credit.textContent = "GAME SAVED"; }
    } });
  coinBtn.addEventListener("click", () => {
    Chip.coin();
    const open = () => { $("#q-slotbox").classList.add("paid"); credit.textContent = "CREDITS 1 · PLAYER 3 READY"; form.hidden = false; form.querySelector("input").focus({ preventScroll: true }); coinBtn.disabled = true; };
    if (reduce) open(); else { coinBtn.classList.add("drop"); setTimeout(open, 650); }
  });

  // ---------- Konami code ----------
  const KON = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"]; let kI = 0;
  addEventListener("keydown", (e) => {
    kI = e.key === KON[kI] || e.key.toLowerCase() === KON[kI] ? kI + 1 : (e.key === KON[0] ? 1 : 0);
    if (kI === KON.length) { kI = 0; achieve("Laddoo Overload", "+30 laddoos at the buffet"); pixelConfetti(); }
  });

  FX.reveal(".q-sec");

  // =====================================================================
  //  THE GAME
  // =====================================================================
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function mk(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.imageSmoothingEnabled = false; return [c, x]; }
  function bands(x, w, h, cols) {
    const n = cols.length, bh = h / n;
    for (let i = 0; i < n; i++) {
      x.fillStyle = cols[i]; x.fillRect(0, Math.floor(i * bh), w, Math.ceil(bh) + 1);
      if (i < n - 1) { // ordered dither into the next band
        x.fillStyle = cols[i + 1]; const y0 = Math.floor((i + 1) * bh) - 4;
        for (let k = 0; k < 4; k++) for (let xx = (k % 2); xx < w; xx += k < 2 ? 4 : 2) x.fillRect(xx, y0 + k, 1, 1);
      }
    }
  }
  function ln(x, x0, y0, x1, y1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0 || 1; for (let i = 0; i <= n; i++) x.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1); }
  function tri(x, cx, top, base, half) { for (let y = top; y < base; y++) { const w = Math.round(half * (y - top) / (base - top)); x.fillRect(cx - w, y, w * 2 + 1, 1); } }

  const W = 320, H = 180, GY = 150, LEN = 6000, PX = 60;
  const cv = $("#q-cv"), g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
  const IMG = {}; ["heart", "laddoo", "bug", "clock", "mukul", "shruti"].forEach((k) => { IMG[k] = spriteCanvas(SPR[k], 1); });
  IMG.heartOff = spriteCanvas(SPR.heart, 1, { r: "#4a3a6a", w: "#6a5a8a" });

  const STAGES = [
    { from: 0, name: "HYDERABAD", sky: ["#1b0f3a", "#3a1a6a", "#7a2a86", "#d8457f", "#ff8a5c", "#ffb627"], far: "#4a2070", land: "#2e1150", mid: "#1f0c38", road: "#2b1d4a", edge: "#ffb627" },
    { from: 2800, name: "SEATTLE", sky: ["#0e1838", "#1c2f5e", "#2f4f86", "#3f7aa8", "#5fa8c0", "#9fd8d0"], far: "#25406e", land: "#1a2d55", mid: "#0f2a2a", road: "#1d2440", edge: "#2ee6c5", rain: true },
    { from: 4500, name: "HOME · HARYANA", sky: ["#0e0724", "#2a1458", "#5a1f7a", "#a3307f", "#ff5fa2", "#ffb627"], far: "#4a1a5a", land: "#2f0f40", mid: "#240a30", road: "#2a1438", edge: "#ff5fa2", stars: true }
  ];
  STAGES.forEach((st, si) => {
    const [sk, sx] = mk(W, GY); bands(sx, W, GY, st.sky);
    const R = rng(99 + si);
    if (st.stars || si === 0) for (let i = 0; i < (st.stars ? 60 : 20); i++) { sx.fillStyle = "#fff3d6"; sx.fillRect((R() * W) | 0, (R() * 60) | 0, 1, 1); }
    if (si === 0) { sx.fillStyle = "#ffd36b"; for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) if (x * x + y * y <= 100) sx.fillRect(250 + x, 112 + y, 1, 1); }
    if (si === 2) { sx.fillStyle = "#ffe7a8"; for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) if (x * x + y * y <= 64 && (x - 4) * (x - 4) + (y + 2) * (y + 2) > 40) sx.fillRect(270 + x, 30 + y, 1, 1); }
    st.skyC = sk;
    // far layer: 640 wide tile
    const [fc, fx] = mk(640, GY);
    fx.fillStyle = st.far;
    for (let x = 0; x < 640; x += 18) { const h = 18 + ((x * 37) % 28); fx.fillRect(x, GY - h, 15, h); }
    fx.fillStyle = st.land;
    if (si === 0) { // Charminar
      const c = 400;
      fx.fillRect(c, 98, 60, 52); fx.clearRect(c + 18, 120, 24, 30); for (let y = 0; y < 8; y++) { const w = Math.round(Math.sqrt(64 - y * y) * 1.5); fx.clearRect(c + 30 - w, 120 - y, w * 2, 1); }
      fx.fillRect(c - 4, 60, 8, 90); fx.fillRect(c + 56, 60, 8, 90); fx.fillRect(c - 3, 55, 6, 5); fx.fillRect(c + 57, 55, 6, 5); fx.fillRect(c - 1, 48, 2, 7); fx.fillRect(c + 59, 48, 2, 7);
      fx.fillRect(c, 90, 60, 8); fx.fillRect(c + 22, 82, 16, 8); fx.fillRect(c + 26, 78, 8, 4);
      fx.fillStyle = "#ffb627"; for (let i = 0; i < 6; i++) fx.fillRect(c + 6 + i * 9, 102, 2, 2);
    } else if (si === 1) { // Rainier + needle
      fx.fillStyle = "#3a5a8a"; tri(fx, 470, 62, GY, 120); fx.fillStyle = "#d8ecf4"; tri(fx, 470, 62, 84, 22);
      fx.fillStyle = st.land; ln(fx, 196, GY, 203, 82); ln(fx, 212, GY, 207, 82); ln(fx, 197, GY, 204, 82); ln(fx, 211, GY, 206, 82);
      fx.fillRect(190, 76, 30, 4); fx.fillRect(194, 72, 22, 4); fx.fillRect(198, 80, 14, 3); fx.fillRect(204, 54, 2, 18); fx.fillRect(196, 112, 18, 2);
      fx.fillStyle = "#2ee6c5"; fx.fillRect(191, 77, 28, 1);
    } else { // haveli with chhatris
      const c = 120; fx.fillRect(c, 104, 90, 46); fx.fillRect(c - 6, 98, 102, 6);
      [c + 4, c + 38, c + 72].forEach((a) => { fx.fillRect(a, 88, 14, 10); fx.fillRect(a + 2, 84, 10, 4); fx.fillRect(a + 5, 80, 4, 4); });
      fx.fillStyle = "#ffb627"; for (let i = 0; i < 5; i++) { fx.fillRect(c + 10 + i * 17, 114, 3, 5); fx.fillRect(c + 10 + i * 17, 128, 3, 5); }
    }
    st.farC = fc;
    // mid layer: 320 tile
    const [mc, mx] = mk(W, GY); mx.fillStyle = st.mid;
    if (si === 0) [40, 210].forEach((a) => { for (let y = 0; y < 34; y++) mx.fillRect(a + Math.round(Math.sin(y / 9) * 2), GY - y, 3, 1); [[-12, -2], [12, -2], [-9, 4], [9, 4]].forEach(([dx, dy]) => ln(mx, a + 1, GY - 34, a + 1 + dx, GY - 34 + dy + 6)); mx.fillRect(a - 3, GY - 37, 9, 4); });
    else if (si === 1) [20, 70, 150, 240, 290].forEach((a, i) => { const h = 28 + (i % 2) * 10; tri(mx, a, GY - h, GY - 3, 8); mx.fillRect(a - 1, GY - 4, 3, 4); });
    else {
      [0, 160].forEach((a) => { mx.fillRect(a + 6, GY - 40, 2, 40); });
      mx.fillStyle = "#ffb627"; for (let i = 0; i < 160; i += 5) { const y = GY - 38 + Math.round(Math.sin(Math.PI * i / 160) * 10); mx.fillRect(i + 7, y, 2, 2); mx.fillRect(i + 167, y, 2, 2); }
      [[50, "#f39a2c"], [110, "#ffb627"], [220, "#f39a2c"], [280, "#ff5fa2"]].forEach(([a, c]) => { mx.fillStyle = "#2f6b2a"; mx.fillRect(a - 6, GY - 6, 14, 6); mx.fillStyle = c; [[-4, -8], [0, -10], [4, -8], [-6, -4], [6, -4]].forEach(([dx, dy]) => mx.fillRect(a + dx, GY + dy, 3, 3)); });
    }
    st.midC = mc;
  });
  const CPS = C.story.map((_, i) => Math.round(LEN * (i + 1) / (C.story.length + 1)));
  const RING = []; for (let a = 0; a < 24; a++) { const p = [Math.round(Math.cos(a / 24 * 6.283) * 6), Math.round(Math.sin(a / 24 * 6.283) * 6)]; if (!RING.some((q) => q[0] === p[0] && q[1] === p[1])) RING.push(p); }

  const S = { x: 0, y: 0, vy: 0, score: 0, hp: 3, inv: 0, f: 0, buf: 0, running: false, done: false, stage: 0, banner: null, objs: [], cps: [], fl: [] };
  const holds = new Set(); // why the loop is held: "user", "dlg"
  const unlocked = new Set();
  function reset() {
    Object.assign(S, { x: 0, y: 0, vy: 0, score: 0, hp: 3, inv: 0, f: 0, buf: 0, done: false, stage: 0, banner: { t: STAGES[0].name, a: 150 }, fl: [] });
    const R = rng(20270212); S.objs = [];
    let x = 460;
    while (x < LEN - 300) {
      if (!CPS.some((c) => Math.abs(c - x) < 120)) {
        S.objs.push({ t: R() < .55 ? "bug" : "clock", x });
        if (R() < .65) S.objs.push({ t: R() < .55 ? "heart" : "laddoo", x: x + 70 + ((R() * 30) | 0), h: R() < .5 ? 6 : 40 });
      }
      x += 150 + ((R() * 140) | 0) - Math.min(40, (x / LEN * 40) | 0);
    }
    S.cps = CPS.map((x, i) => ({ x, i, hit: false }));
  }
  const live = $("#q-game-live");
  const stageAt = (x) => { let s = 0; STAGES.forEach((st, i) => { if (x >= st.from) s = i; }); return s; };

  function update(dt) {
    S.f += dt;
    const sp = (2.3 + S.x / LEN * .9) * dt;
    S.x = Math.min(LEN, S.x + sp);
    if (S.buf > 0) { S.buf -= dt; if (S.y === 0) { S.vy = 7.4; S.buf = 0; Chip.jump(); } }
    if (S.y > 0 || S.vy > 0) { S.y += S.vy * dt; S.vy -= .42 * dt; if (S.y <= 0) { S.y = 0; S.vy = 0; } }
    if (S.inv > 0) S.inv -= dt;
    const st = stageAt(S.x);
    if (st !== S.stage) { S.stage = st; S.banner = { t: STAGES[st].name, a: 150 }; live.textContent = `Entering ${STAGES[st].name}`; }
    if (S.banner) { S.banner.a -= dt; if (S.banner.a <= 0) S.banner = null; }
    S.fl.forEach((f) => { f.t -= dt; f.y -= .4 * dt; }); S.fl = S.fl.filter((f) => f.t > 0);
    for (const o of S.objs) {
      if (o.got) continue;
      const ox = o.x - S.x;
      if (ox > 110 || ox < 40) continue;
      if (o.t === "bug" || o.t === "clock") {
        const h = o.t === "bug" ? 7 : 12;
        if (ox < 92 && ox + 10 > 64 && S.y < h - 1 && S.inv <= 0) {
          o.got = true; S.inv = 70; S.hp -= 1; Chip.hit();
          S.fl.push({ x: PX + 10, y: GY - 40, txt: o.t === "bug" ? "BUG!" : "DEADLINE!", c: "#ff6b6b", t: 50 });
          if (S.hp <= 0) { S.hp = 3; S.fl.push({ x: PX - 10, y: GY - 60, txt: "CONTINUE ♥", c: "#2ee6c5", t: 80 }); }
        }
      } else if (ox < 96 && ox + 7 > 60 && S.y < o.h + 6 && S.y + 30 > o.h) {
        o.got = true; const v = o.t === "heart" ? 100 : 50; S.score += v; Chip.coin();
        if (o.t === "heart" && S.hp < 3) S.hp += 1;
        S.fl.push({ x: ox, y: GY - o.h - 14, txt: "+" + v, c: "#ffb627", t: 45 });
      }
    }
    for (const c of S.cps) {
      if (!c.hit && c.x - S.x <= PX + 20) { c.hit = true; checkpoint(c.i); return; }
    }
    if (S.x >= LEN) clear();
  }

  function draw() {
    const st = STAGES[S.stage], sx = S.x;
    g.drawImage(st.skyC, 0, 0);
    const prev = STAGES[S.stage - 1], into = sx - st.from;
    if (prev && into < 240) { g.globalAlpha = 1 - into / 240; g.drawImage(prev.skyC, 0, 0); g.globalAlpha = 1; }
    const tile = (img, spd, w) => { const o = -((sx * spd) % w); for (let x = o; x < W; x += w) g.drawImage(img, Math.round(x), 0); };
    tile(st.farC, .25, 640); tile(st.midC, .55, W);
    // road
    g.fillStyle = st.road; g.fillRect(0, GY, W, H - GY);
    g.fillStyle = st.edge; g.fillRect(0, GY, W, 2);
    g.fillStyle = "rgba(255,255,255,.18)"; for (let x = -((sx) % 24); x < W; x += 24) g.fillRect(Math.round(x), GY + 14, 12, 2);
    g.fillStyle = "rgba(0,0,0,.25)"; for (let x = -((sx * 1.2) % 9); x < W; x += 9) g.fillRect(Math.round(x), GY + 24, 3, 1);
    // checkpoints
    S.cps.forEach((c) => {
      const x = Math.round(c.x - sx); if (x < -20 || x > W + 10) return;
      g.fillStyle = "#e6dcff"; g.fillRect(x, GY - 34, 2, 34);
      g.fillStyle = c.hit ? "#ffb627" : "#ff5fa2"; g.fillRect(x + 2, GY - 34, 10, 7);
      g.fillStyle = "#1a1020"; g.fillRect(x + 5, GY - 32, 3, 3);
    });
    // mandap at the end
    const m = Math.round(LEN + 150 - sx);
    if (m < W + 20) {
      g.fillStyle = "#ffe7a8"; g.fillRect(m, GY - 52, 4, 52); g.fillRect(m + 60, GY - 52, 4, 52);
      g.fillStyle = "#c3195d"; g.fillRect(m - 6, GY - 60, 76, 8); g.fillStyle = "#e0213a"; tri(g, m + 32, GY - 80, GY - 60, 40);
      g.fillStyle = "#ffb627"; g.fillRect(m - 6, GY - 61, 76, 1); for (let i = 0; i < 64; i += 5) g.fillRect(m + i, GY - 51 + Math.round(Math.sin(Math.PI * i / 64) * 6), 3, 3);
      g.fillStyle = (S.f | 0) % 10 < 5 ? "#ffb627" : "#f39a2c"; g.fillRect(m + 29, GY - 8, 6, 4); g.fillStyle = "#e85d04"; g.fillRect(m + 30, GY - 12, 4, 4); g.fillStyle = "#ffe7a8"; g.fillRect(m + 31, GY - 15, 2, 3);
      g.fillStyle = "#6a3a1a"; g.fillRect(m + 24, GY - 4, 16, 4);
    }
    // objects
    for (const o of S.objs) {
      if (o.got) continue;
      const x = Math.round(o.x - sx); if (x < -12 || x > W + 4) continue;
      if (o.t === "bug") g.drawImage(IMG.bug, x, GY - 7 + (((S.f / 6) | 0) % 2));
      else if (o.t === "clock") g.drawImage(IMG.clock, x, GY - 12);
      else g.drawImage(IMG[o.t], x, Math.round(GY - o.h - 7 + Math.sin(S.f / 8 + o.x) * 1.5));
    }
    // player: tandem
    if (!(S.inv > 0 && ((S.f / 4) | 0) % 2)) drawTandem(PX, Math.round(GY - S.y));
    // floaters
    g.font = "8px 'Press Start 2P', monospace"; g.textBaseline = "top";
    S.fl.forEach((f) => { g.fillStyle = "#000"; g.fillText(f.txt, Math.round(f.x) + 1, Math.round(f.y) + 1); g.fillStyle = f.c; g.fillText(f.txt, Math.round(f.x), Math.round(f.y)); });
    if (st.rain) { g.fillStyle = "rgba(200,230,255,.45)"; for (let i = 0; i < 40; i++) { const rx = (i * 53 + S.f * 3) % W, ry = (i * 97 + S.f * 6) % GY; g.fillRect(Math.round(rx), Math.round(ry), 1, 3); } }
    // HUD
    for (let i = 0; i < 3; i++) g.drawImage(i < S.hp ? IMG.heart : IMG.heartOff, 6 + i * 9, 6);
    const sc = "SCORE " + pad(S.score, 6);
    g.fillStyle = "#000"; g.fillText(sc, W - 6 - sc.length * 8 + 1, 7); g.fillStyle = "#fff"; g.fillText(sc, W - 6 - sc.length * 8, 6);
    g.fillStyle = "rgba(0,0,0,.45)"; g.fillRect(110, 8, 100, 4);
    g.fillStyle = "#2ee6c5"; g.fillRect(110, 8, Math.round(100 * S.x / LEN), 4);
    CPS.forEach((c) => { g.fillStyle = unlocked.has(CPS.indexOf(c)) ? "#ffb627" : "#ff5fa2"; g.fillRect(110 + Math.round(100 * c / LEN), 7, 1, 6); });
    g.fillStyle = "#e0213a"; g.fillRect(209, 6, 3, 8);
    if (S.banner) {
      const a = Math.min(1, S.banner.a / 30); g.globalAlpha = a;
      const t = S.banner.t, tw = t.length * 8;
      g.fillStyle = "rgba(20,11,46,.8)"; g.fillRect((W - tw) / 2 - 8, 40, tw + 16, 18);
      g.fillStyle = "#ffb627"; g.fillText(t, (W - tw) / 2, 45); g.globalAlpha = 1;
    }
  }
  function drawTandem(x, by) {
    const f = S.f, bob = S.y === 0 && ((f / 8) | 0) % 2 ? 1 : 0;
    // riders (head + torso rows only)
    const legs = (hx) => { const a = f * .25; g.fillStyle = "#2b3a6b"; ln(g, hx, by - 14, hx + 3 + Math.round(Math.cos(a) * 3), by - 7 + Math.round(Math.sin(a) * 3)); };
    legs(x + 9); legs(x + 21);
    g.drawImage(IMG.mukul, 0, 0, 12, 13, x + 3, by - 27 + bob, 12, 13);
    g.drawImage(IMG.shruti, 0, 0, 12, 13, x + 15, by - 27 + bob, 12, 13);
    // frame
    g.fillStyle = "#ff5fa2";
    ln(g, x + 6, by - 6, x + 11, by - 14); ln(g, x + 11, by - 14, x + 30, by - 14); ln(g, x + 30, by - 14, x + 32, by - 6);
    ln(g, x + 6, by - 6, x + 23, by - 7); ln(g, x + 23, by - 7, x + 23, by - 14);
    g.fillStyle = "#e6dcff"; g.fillRect(x + 28, by - 18, 5, 1); g.fillRect(x + 30, by - 17, 1, 3);
    g.fillStyle = "#1a1020"; g.fillRect(x + 9, by - 15, 4, 1); g.fillRect(x + 21, by - 15, 4, 1);
    // wheels
    [[x + 6, by - 6], [x + 32, by - 6]].forEach(([cx, cy]) => {
      g.fillStyle = "#1a1020"; RING.forEach(([dx, dy]) => g.fillRect(cx + dx, cy + dy, 1, 1));
      g.fillStyle = "#cbbcf0"; const a = f * .35; ln(g, cx - Math.round(Math.cos(a) * 4), cy - Math.round(Math.sin(a) * 4), cx + Math.round(Math.cos(a) * 4), cy + Math.round(Math.sin(a) * 4));
    });
  }

  // loop control
  let raf = 0, last = 0;
  function frame(t) {
    raf = 0;
    const dt = Math.min(3, (t - last) / 16.67 || 1); last = t;
    update(dt); draw();
    if (S.running && !holds.size) raf = requestAnimationFrame(frame);
  }
  function loop() { if (raf || !S.running || holds.size) return; last = performance.now(); raf = requestAnimationFrame(frame); }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  function hold(r) { holds.add(r); stop(); }
  function release(r) { holds.delete(r); loop(); }

  const ov = $("#q-ov"), jumpB = $("#q-jump"), pauseB = $("#q-pause");
  function overlay(state) {
    ov.hidden = !state;
    jumpB.disabled = pauseB.disabled = !!state || !S.running;
    if (!state) return;
    if (state === "start") ov.innerHTML = `<p class="q-ov-k">STAGE 1</p><h3>READY, PLAYER 1 &amp; 2?</h3>
      ${reduce ? `<p>Reduced motion is on, so the ride waits for you. Every chapter is in the level select below.</p>` : `<p>Jump: SPACE / ↑ / tap. Pause: P.</p>`}
      <p class="q-ov-b"><button class="q-btn" type="button" data-act="start">▶ ${reduce ? "PLAY ANYWAY" : "START GAME"}</button> <a class="q-btn q-btn-alt" href="#q-levels">LEVEL SELECT</a></p>`;
    else if (state === "paused") ov.innerHTML = `<h3>PAUSED</h3><p>${(S.x / LEN * 100) | 0}% of the way to the mandap.</p>
      <p class="q-ov-b"><button class="q-btn" type="button" data-act="resume">▶ RESUME</button> <button class="q-btn q-btn-alt" type="button" data-act="restart">↺ RESTART</button></p>`;
    else if (state === "clear") ov.innerHTML = `<p class="q-ov-k">STAGE CLEAR</p><h3>SCORE ${pad(S.score, 6)}</h3><p>You reached the mandap. Now the real quest needs Player 3.</p>
      <p class="q-ov-b"><a class="q-btn" href="#q-rsvp">INSERT COIN ▶</a> <button class="q-btn q-btn-alt" type="button" data-act="restart">↺ PLAY AGAIN</button></p>`;
  }
  function begin() { reset(); S.running = true; holds.clear(); overlay(null); Chip.start(); jumpB.focus({ preventScroll: true }); loop(); }
  function pause() { if (!S.running || holds.has("user")) return; hold("user"); overlay("paused"); draw(); }
  function resume() { overlay(null); jumpB.disabled = pauseB.disabled = false; jumpB.focus({ preventScroll: true }); release("user"); }
  function jump() { if (S.running && !holds.size) S.buf = 8; }
  ov.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    if (b.dataset.act === "start" || b.dataset.act === "restart") begin();
    if (b.dataset.act === "resume") resume();
  });
  jumpB.addEventListener("click", jump);
  pauseB.addEventListener("click", () => { pause(); const r = ov.querySelector("[data-act=resume]"); if (r) r.focus(); });
  cv.addEventListener("pointerdown", (e) => { if (S.running && !holds.size) { e.preventDefault(); jump(); } });
  addEventListener("keydown", (e) => {
    if (!S.running || holds.size || dlg.open || lb.open) return;
    if (e.target.closest && e.target.closest("input, textarea, select, a")) return;
    if (e.key === " " || e.key === "ArrowUp" || e.key === "w") { e.preventDefault(); jump(); }
    else if (e.key === "p" || e.key === "P" || e.key === "Escape") { pause(); const r = ov.querySelector("[data-act=resume]"); if (r) r.focus(); }
  });
  // pause when hidden or scrolled away
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
  if ("IntersectionObserver" in window) new IntersectionObserver((en) => { if (!en[0].isIntersecting) pause(); }, { threshold: .3 }).observe($("#q-game"));

  function markLevel(i) {
    unlocked.add(i);
    const b = $(`.q-lvl[data-ch="${i}"]`); if (!b) return;
    b.classList.add("got"); b.querySelector(".q-lvl-s").textContent = "★"; b.querySelector(".q-lvl-sr").textContent = "(cleared in game)";
  }
  function chapter(i, onClose) {
    const s = C.story[i];
    say({ who: `CHAPTER 1-${i + 1} · ${s.season} · ${s.place}`, title: s.title, photo: s.photo, pages: [s.text], onClose });
  }
  function checkpoint(i) {
    markLevel(i); hold("dlg"); draw();
    live.textContent = `Checkpoint ${i + 1} reached. Chapter unlocked.`;
    chapter(i, () => { release("dlg"); if (S.running) jumpB.focus({ preventScroll: true }); });
  }
  function clear() {
    S.running = false; S.done = true; stop(); draw(); overlay("clear");
    achieve("Road to the Mandap", `Score ${pad(S.score, 6)}`); pixelConfetti();
    say({ who: "STAGE CLEAR", title: `${C.groom} ♥ ${C.bride}`, sprite: "you",
      pages: [`${C.groom} and ${C.bride} made it from Hyderabad to Seattle to the mandap.`, `The final level: ${C.dateText} at ${C.venueName}.`, "But no co-op quest is complete without Player 3. Insert a coin to join the party."],
      onClose: () => { const a = ov.querySelector("a"); if (a) a.focus(); } });
  }
  $$(".q-lvl").forEach((b) => b.addEventListener("click", () => chapter(+b.dataset.ch, () => b.focus())));

  reset(); S.banner = null; S.x = 0;
  overlay("start");
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(draw);
  draw();
})();
