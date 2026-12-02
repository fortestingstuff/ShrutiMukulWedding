/* The Shaadi Times: a vintage broadsheet special edition.
 * Doormat + "extra! extra!" spinning-paper intro -> unfolding front page ->
 * six page-turned sections (front, story, events, travel + classifieds,
 * crossword, letters + reply-coupon RSVP).
 * All wedding facts come from window.CONFIG; only newspaper copy lives here.
 */
(function () {
  "use strict";
  const C = window.CONFIG, FX = window.MSFx, reduce = FX.reduce;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const city = (h) => String(h).split(",")[0].trim();
  const UP = (s) => String(s).toUpperCase();
  const live = (m) => { const el = $("#tm-live"); el.textContent = ""; setTimeout(() => { el.textContent = m; }, 30); };

  const evs = C.events.flatMap((d) => d.items.map((e) => Object.assign({ day: d.day, short: d.short }, e)));
  const cal = FX.calendarLinks(C);
  const gCity = city(C.groomHome), bCity = city(C.brideHome);
  const altFor = (id) => (C.gallery.find((g) => g.id === id) || { alt: `${C.groom} and ${C.bride} together` }).alt;
  const firstPlace = (C.story[0] || {}).place || "";
  const homeStory = C.story.find((s, i) => i > 0 && s.place !== firstPlace && /^[A-Za-z ]+$/.test(s.place));
  const INK = ["#9e1b1b", "#e8a317", "#1b1712", "#e9dfc6", "#c2410c"];

  // ---------- Shared bits ----------
  const halftone = (id, alt, cls, big) => `
    <figure class="ht ${cls || ""}">
      <div class="ht-frame"><div class="ht-in"><img src="photos/${esc(id)}${big ? "" : "-sm"}.jpg" alt="${esc(alt)}" loading="lazy"></div></div>
      <button type="button" class="ht-dev" aria-pressed="false">Develop in colour</button>
    </figure>`;
  const folio = (n, label) => `<div class="folio" aria-hidden="true"><span>Page ${n}</span><span class="folio-name">The Shaadi Times</span><span>${esc(C.dateText)}</span></div>
    <div class="sec-banner"><h2 tabindex="-1">${esc(label)}</h2></div>`;
  const cont = (i) => i < PAGES.length - 1
    ? `<p class="cont"><button type="button" class="tm-go" data-go="${i + 1}">Continued on Page ${i + 2}: ${esc(PAGES[i + 1].label)} ▸</button></p>`
    : `<p class="cont"><button type="button" class="tm-go" data-go="0">◂ Back to the Front Page</button></p>`;

  const PAGES = [
    { id: "front", label: "Front Page", short: "Front" },
    { id: "story", label: "Our Story", short: "Story" },
    { id: "events", label: "Events Listings", short: "Events" },
    { id: "travel", label: "Travel Desk & Classifieds", short: "Travel" },
    { id: "puzzle", label: "Puzzles", short: "Crossword" },
    { id: "letters", label: "Letters to the Editor", short: "RSVP" }
  ];
  const HEADLINE = `${UP(gCity)} BOY TO WED ${UP(bCity)} GIRL`;

  // ---------- Page 1: front ----------
  function front() {
    const first = evs[0], last = evs[evs.length - 1];
    return `
    <header class="mast">
      <div class="ear ear-l ink"><p class="ear-h">Weather</p><p class="ear-big"><span aria-hidden="true">☀</span> 100% chance of dancing</p>
        <p>High: excitement · Low: none<br>Winds: dhol, from the north-west</p></div>
      <div class="mast-c">
        <p class="mast-motto">“All the news that’s fit to celebrate”</p>
        <p class="mast-name">The Shaadi Times</p>
      </div>
      <div class="ear ear-r ink"><p class="ear-h">Price</p><p class="ear-big">1 blessing</p><p>Family pays double.<br>Late City Edition</p></div>
    </header>
    <div class="mast-rule"><span>Special Wedding Edition · Vol. MMXXVII</span><span>${esc(C.dateText)}</span><span>${esc(gCity)} · ${esc(bCity)} · ${esc(homeStory ? homeStory.place : firstPlace)}</span></div>
    <h1 class="hl" tabindex="-1"><span class="sr-only">${esc(HEADLINE)}</span><span class="tw" aria-hidden="true"><span class="tw-ghost">${esc(HEADLINE)}</span><span class="tw-ink"></span></span></h1>
    <p class="deck ink">${esc(C.groomFull)} and ${esc(C.brideFull)}, two software engineers who met in ${esc(firstPlace)}, to marry at ${esc(C.venueName)}.
      Aunties on high alert. Dance floors braced for impact.</p>
    <div class="fp-grid">
      <aside class="fp-l" aria-label="In brief">
        <section class="box ink"><h3 class="box-h">In Brief</h3>
          <p><b>SPORTS.</b> The couple’s long-running badminton rivalry remains unresolved. Both sides claim the last shuttle was “clearly in”.</p>
          <p><b>ARTS.</b> A joint painting exhibition is rumoured. Critics call it “colourful, much like the bride’s family WhatsApp group”.</p>
          <p><b>TECH.</b> Two engineers, one release. The launch has passed review with zero blocking comments from either family.</p>
          <p><b>CYCLING.</b> The pair have cycled many trails together. Next route: seven rounds, on foot.</p>
        </section>
        <section class="box ink"><h3 class="box-h">Inside Today</h3>
          <ul class="index">${PAGES.slice(1).map((p, i) => `<li><button type="button" class="tm-go" data-go="${i + 1}"><span>${esc(p.label)}</span><span class="dots" aria-hidden="true"></span><span>${i + 2}</span></button></li>`).join("")}</ul>
        </section>
      </aside>
      <article class="fp-main" aria-label="Lead story">
        ${halftone("6965", altFor("6965"), "ht-lead ink", true)}
        <p class="cap ink">The happy couple, photographed by our staff photographer moments before refusing to say who proposed first.</p>
        <div class="cols ink">
          <p class="dc"><span class="dateline">${esc(UP(gCity))} &amp; ${esc(UP(bCity))}.</span> In news that has jammed family group chats from ${esc(gCity)} to ${esc(bCity)}, ${esc(C.groomFull)} of ${esc(C.groomHome)} and ${esc(C.brideFull)} of ${esc(C.brideHome)} have confirmed that they will marry on ${esc(C.dateText)}.</p>
          <p>The pair first crossed paths in ${esc(firstPlace)}, where, according to colleagues, “a quick chai” became a two-hour conversation and then a habit.${homeStory ? ` They now live and work in ${esc(homeStory.place)}, where they cycle, paint, game and argue about badminton line calls.` : ""}</p>
          <blockquote class="pq"><p>“Two engineers, one final release. No rollbacks planned.”</p><cite>A senior aunty, speaking on condition of anonymity</cite></blockquote>
          <p>Sources close to both families say preparations are well under way: ${evs.length} functions over ${C.events.length} days, beginning with the ${esc(first.name)} and building to the ${esc(last.name)}. Caterers report record orders of gulab jamun.</p>
          <p>The ceremonies will take place at ${esc(C.venueName)}, ${esc(C.venueAddress)}. Readers are advised to pack comfortable shoes, a warm layer and their best moves.</p>
          <p>Readers wishing to attend should clip the reply coupon on Page ${PAGES.length} and return it by <b>${esc(C.rsvpBy)}</b>. Full listings on Page 3.</p>
        </div>
      </article>
      <aside class="fp-r" aria-label="Sidebar">
        <section class="box box-cd ink" aria-labelledby="cdbox-h"><h3 class="box-h" id="cdbox-h">Days to the Big Story</h3>
          <p class="cd-days" aria-hidden="true"><span id="cd-d">0</span></p>
          <p class="cd-hms" aria-hidden="true"><span id="cd-h">00</span>h <span id="cd-m">00</span>m <span id="cd-s">00</span>s</p>
          <p class="sr-only" id="cd-sr" aria-live="polite"></p>
          <p class="cd-foot">${esc(C.dateText)}</p>
        </section>
        <section class="box ink" aria-labelledby="tr-h"><h3 class="box-h" id="tr-h">Trending</h3>
          <ol class="trend">${C.lovetags.map((t, i) => `<li><span class="tr-n" aria-hidden="true">${i + 1}</span><div>
            <button type="button" class="tr-tag" data-tag="${esc(t.tag)}" aria-label="Copy ${esc(t.tag)}">${esc(t.tag)} <span aria-hidden="true">▲</span></button>
            <p>${esc(t.why)}</p></div></li>`).join("")}</ol>
          <p class="tr-msg" aria-live="polite"></p>
        </section>
        <section class="box box-q ink"><h3 class="box-h">Quote of the Day</h3>
          <p>“Beta, when is the wedding?”</p><p class="q-by">Every relative, every phone call, since 2023. Answer: ${esc(C.dateText)}.</p></section>
      </aside>
    </div>
    ${cont(0)}`;
  }

  // ---------- Page 2: story ----------
  const KICK = ["Exclusive", "Developing Story", "International", "Breaking"];
  function story() {
    const tag = C.lovetags[Math.min(2, C.lovetags.length - 1)];
    return `${folio(2, "Our Story")}
      <p class="sec-deck ink">A special investigation in ${C.story.length} parts, by our correspondents across the country and the world.</p>
      <div class="feat-grid">${C.story.map((s, i) => `
        <article class="feat ${i === 0 ? "feat-lead" : i % 2 ? "feat-l" : "feat-r"} ink" aria-labelledby="ft-${i}">
          <p class="kick">${esc(KICK[i % KICK.length])} · ${esc(s.season)} · ${esc(s.place)}</p>
          <h3 id="ft-${i}">${esc(s.title)}</h3>
          <p class="byline">By Our ${esc(s.place)} Correspondent</p>
          ${halftone(s.photo, altFor(s.photo), "ht-feat")}
          <p class="dc">${esc(s.text)}</p>${i === 0 ? `
          <aside class="fact" aria-label="Fact file"><h4 class="box-h">Fact File: The Story So Far</h4><ol>${C.story.map((x) => `<li><b>${esc(x.season)}</b><span>${esc(x.place)}: ${esc(x.title)}</span></li>`).join("")}</ol></aside>` : ""}
        </article>`).join("")}${tag ? `<blockquote class="pq pq-feat ${C.story.length % 2 ? "pq-wide" : "feat-r"} ink"><p>“${esc(tag.why)}”</p><cite>${esc(tag.tag)}</cite></blockquote>` : ""}
      </div>
      <section class="supp ink" aria-labelledby="supp-h">
        <h3 class="supp-h" id="supp-h">Photo Supplement · The Society Pages</h3>
        <p class="supp-note">Press “Develop in colour” on any print to see it the way it really looked.</p>
        <div class="supp-grid">${C.gallery.slice(0, 8).map((g) => halftone(g.id, g.alt, "ht-supp")).join("")}</div>
      </section>
      ${cont(1)}`;
  }

  // ---------- Page 3: events ----------
  const QUIPS = ["“Unmissable.” The Aunties’ Gazette", "“I laughed, I cried, I ate.” Chacha ji", "“Five dhols out of five.” Dance Weekly",
    "“Bring tissues.” Mummy", "“A blockbuster.” Cousins’ Review", "“Better than the trailer.” Bua ji"];
  function events() {
    let q = 0;
    return `${folio(3, "Events Listings")}
      <p class="sec-deck ink">What’s on, where and when. ${esc(C.venueName)} presents a ${C.events.length}-day festival of colour, music and ceremony.</p>
      <div class="list-grid">${C.events.map((d) => `
        <section class="list-day ink" aria-label="${esc(d.day)}">
          <h3 class="list-h"><span>Now Showing</span>${esc(d.day)}</h3>
          <ul class="list">${d.items.map((e) => `
            <li class="lst">
              <span class="lst-ic" aria-hidden="true">${esc(e.icon)}</span>
              <div class="lst-b">
                <h4><span class="lst-name">${esc(e.name)}</span> <span class="lst-hi" lang="hi">${esc(e.hindi)}</span></h4>
                <p class="lst-time"><span>Showtime</span><span class="dots" aria-hidden="true"></span><span>${esc(e.time)}</span></p>
                <p>${esc(e.note)}</p>
                <p class="lst-meta">Dress code: <b>${esc(e.dress)}</b> · <span aria-label="Five stars">★★★★★</span> ${esc(QUIPS[q++ % QUIPS.length])}</p>
              </div>
            </li>`).join("")}</ul>
        </section>`).join("")}
      </div>
      <section class="venue box ink" aria-labelledby="ven-h">
        <h3 class="box-h" id="ven-h">Venue</h3>
        <p class="ven-name">${esc(C.venueName)}</p>
        <p>${esc(C.venueAddress)}</p>
        <p class="btns">
          <a class="btn" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(C.venueName + ", " + C.venueAddress)}" target="_blank" rel="noopener">Get directions<span class="sr-only"> (opens in a new tab)</span></a>
          <a class="btn" href="${esc(cal.google)}" target="_blank" rel="noopener">Add to Google Calendar<span class="sr-only"> (opens in a new tab)</span></a>
          <button type="button" class="btn" id="tm-ics">Download .ics</button>
        </p>
        <p class="fine">All showtimes as listed. Programme subject to change at the discretion of the mothers.</p>
      </section>
      ${cont(2)}`;
  }

  // ---------- Page 4: travel + classifieds ----------
  const EV_ADS = {
    haldi: (n) => ["LOST", `All dignity. Last seen at the ${n}, covered in turmeric. Finder may keep it.`],
    mehndi: (n) => ["FOR RENT", `One free hand during the ${n}. Will hold your chai and feed you samosas. Rates: one blessing per hour.`],
    sangeet: (n) => ["WANTED", `Dancers for the ${n}. No experience needed. Enthusiasm mandatory. Uncles who “don’t dance” especially welcome.`],
    baraat: (n) => ["SITUATION VACANT", `Dhol players, nagin dancers and one patient horse for the ${n}. Must tolerate cousins.`],
    jaimala: (n) => ["SPORTS", `Lifting competition at the ${n}. Teams from both families now in training. Odds: even.`],
    phere: (n) => ["NOTICE", `Seven rounds at the ${n}. Shoe-stealing gang reportedly active nearby. Guard your footwear.`]
  };
  const ADS = [
    ["MATRIMONIAL", "Search closed. Heartfelt thanks to every aunty for her tireless effort. Profiles may now be retired."],
    ["FOR SALE", "Two one-way tickets home. Return journey: married."],
    ["TECH SUPPORT", "Bride and groom are both software engineers. Please do not ask them to fix your printer at the wedding."],
    ["LOST & FOUND", `One heart, lost in ${firstPlace} several years ago. Found. Will not be returned.`],
    ["SERVICES", "Professional chai pourers available around the clock. Cutting or full. References: every guest."],
    ["GAMING", "Player 2 has joined the game. Co-op mode unlocked permanently. No respawns needed."],
    ["ART", "Commissions open for a portrait of the couple. Painted by the couple. Price: one dance."]
  ];
  function travel() {
    const evAds = evs.map((e) => (EV_ADS[e.id] || ((n) => ["NOTICE", `Attendance at the ${n} is compulsory. Bring your appetite.`]))(esc(e.name)));
    const all = [];
    ADS.forEach((a, i) => { all.push([esc(a[0]), esc(a[1])]); if (evAds[i]) all.push(evAds[i]); });
    evAds.slice(ADS.length).forEach((a) => all.push(a));
    return `${folio(4, "Travel Desk")}
      <p class="sec-deck ink">Getting to ${esc(C.venueName)}: our travel editor’s advice for guests from near and far.</p>
      <div class="trav">${C.travel.map((t) => `
        <article class="trv ink"><p class="trv-ic" aria-hidden="true">${esc(t.icon)}</p><h3>${esc(t.title)}</h3><p class="dc">${esc(t.text)}</p></article>`).join("")}
      </div>
      <section class="cls" aria-labelledby="cls-h">
        <div class="sec-banner sec-banner-sm"><h2 id="cls-h">Classifieds</h2></div>
        <p class="sec-deck">Rates: free. Replies: to the families, in person, on the dance floor.</p>
        <div class="cls-grid">${all.map((a, i) => `<p class="ad ink"><b>${a[0]}.</b> ${a[1]} <span class="box-no">Box No. ${1102 + i * 7}</span></p>`).join("")}</div>
      </section>
      ${cont(3)}`;
  }

  // ---------- Page 5: crossword ----------
  const letters = (s) => UP(s).replace(/[^A-Z]/g, "");
  function clueList() {
    const out = [];
    const add = (w, clue) => { w = letters(w); if (w.length >= 3 && w.length <= 11 && !out.some((o) => o.w === w)) out.push({ w, clue }); };
    add(C.groom, `The groom, a ${gCity} boy (${letters(C.groom).length})`);
    add(C.bride, `The bride, from ${C.brideHome} (${letters(C.bride).length})`);
    add(gCity, `The groom’s hometown, in ${C.groomHome.split(",").slice(1).join(",").trim() || "India"} (${letters(gCity).length})`);
    const bw = bCity.split(/\s+/);
    add(bw[bw.length - 1], bw.length > 1 ? `${bw.slice(0, -1).join(" ")} ____, the bride’s hometown (${letters(bw[bw.length - 1]).length})` : `The bride’s hometown (${letters(bCity).length})`);
    C.story.forEach((s) => { if (/^[A-Za-z]+$/.test(s.place)) add(s.place, `${s.season}: “${s.title}” (${letters(s.place).length})`); });
    add("Badminton", "Racket sport behind the couple’s fiercest rivalry (9)");
    add("Cycling", "Two-wheeled weekend hobby (7)");
    add("Painting", "Hobby with brushes and canvas (8)");
    evs.forEach((e) => add(e.name, `${e.note} (${letters(e.name).length})`));
    return out;
  }
  function buildCrossword(list, max) {
    const cells = new Map();
    const k = (r, c) => r + "," + c;
    const placed = [];
    let b = { r0: 0, r1: 0, c0: 0, c1: 0 };
    const at = (r, c) => cells.get(k(r, c));
    function score(w, r, c, dir) {
      const dr = dir === "d" ? 1 : 0, dc = dir === "a" ? 1 : 0;
      if (at(r - dr, c - dc) || at(r + dr * w.length, c + dc * w.length)) return -1;
      let cross = 0;
      for (let i = 0; i < w.length; i++) {
        const rr = r + dr * i, cc = c + dc * i, g = at(rr, cc);
        if (g) { if (g.ch !== w[i] || g[dir]) return -1; cross++; }
        else if (at(rr + dc, cc + dr) || at(rr - dc, cc - dr)) return -1;
      }
      const r1 = Math.max(b.r1, r + dr * (w.length - 1)), c1 = Math.max(b.c1, c + dc * (w.length - 1));
      const r0 = Math.min(b.r0, r), c0 = Math.min(b.c0, c);
      if (r1 - r0 + 1 > max || c1 - c0 + 1 > max) return -1;
      return cross ? cross * 100 - ((r1 - r0) + (c1 - c0)) : -1;
    }
    function put(e, r, c, dir) {
      const dr = dir === "d" ? 1 : 0, dc = dir === "a" ? 1 : 0;
      for (let i = 0; i < e.w.length; i++) {
        const key = k(r + dr * i, c + dc * i);
        const g = cells.get(key) || { ch: e.w[i] };
        g[dir] = true; cells.set(key, g);
      }
      b = { r0: Math.min(b.r0, r), r1: Math.max(b.r1, r + dr * (e.w.length - 1)), c0: Math.min(b.c0, c), c1: Math.max(b.c1, c + dc * (e.w.length - 1)) };
      placed.push({ w: e.w, clue: e.clue, r, c, dir });
    }
    const words = list.slice();
    put(words.shift(), 0, 0, "a");
    for (let pass = 0; pass < 2; pass++) {
      for (let wi = 0; wi < words.length; wi++) {
        const e = words[wi];
        let best = null;
        cells.forEach((g, key) => {
          const [gr, gc] = key.split(",").map(Number);
          ["a", "d"].forEach((dir) => {
            if (g[dir]) return;
            for (let i = 0; i < e.w.length; i++) {
              if (e.w[i] !== g.ch) continue;
              const r = dir === "d" ? gr - i : gr, c = dir === "a" ? gc - i : gc;
              const s = score(e.w, r, c, dir);
              if (s > 0 && (!best || s > best.s)) best = { s, r, c, dir };
            }
          });
        });
        if (best) { put(e, best.r, best.c, best.dir); words.splice(wi--, 1); }
      }
    }
    // normalise + number
    placed.forEach((p) => { p.r -= b.r0; p.c -= b.c0; });
    const starts = Array.from(new Set(placed.map((p) => p.r * 100 + p.c))).sort((x, y) => x - y);
    placed.forEach((p) => { p.n = starts.indexOf(p.r * 100 + p.c) + 1; });
    const grid = {};
    cells.forEach((g, key) => { const [r, c] = key.split(",").map(Number); grid[(r - b.r0) + "," + (c - b.c0)] = g.ch; });
    return { rows: b.r1 - b.r0 + 1, cols: b.c1 - b.c0 + 1, grid, placed };
  }
  // Try several deterministic word orders; keep the grid that fits the most words.
  const CW = (function () {
    const list = clueList().slice(0, 12);
    let seed = 7, best = null;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let t = 0; t < 60; t++) {
      const order = t === 0 ? list : list.map((e) => [rnd() + e.w.length / 14, e]).sort((x, y) => y[0] - x[0]).map((x) => x[1]);
      const g = buildCrossword(order, 13);
      const sc = g.placed.length * 1000 - g.rows * g.cols;
      if (!best || sc > best.sc) best = Object.assign(g, { sc });
    }
    return best;
  })();
  function puzzle() {
    const nums = {};
    CW.placed.forEach((p) => { nums[p.r + "," + p.c] = p.n; });
    let cellsHtml = "";
    for (let r = 0; r < CW.rows; r++) for (let c = 0; c < CW.cols; c++) {
      const key = r + "," + c;
      if (!CW.grid[key]) { cellsHtml += `<span class="cw-x" aria-hidden="true"></span>`; continue; }
      const words = CW.placed.filter((p) => p.dir === "a" ? p.r === r && c >= p.c && c < p.c + p.w.length : p.c === c && r >= p.r && r < p.r + p.w.length);
      const label = words.map((p) => `${p.n} ${p.dir === "a" ? "Across" : "Down"}, letter ${(p.dir === "a" ? c - p.c : r - p.r) + 1} of ${p.w.length}`).join("; ");
      cellsHtml += `<span class="cw-c">${nums[key] ? `<span class="cw-n" aria-hidden="true">${nums[key]}</span>` : ""}<input class="cw-i" data-r="${r}" data-c="${c}" maxlength="1" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="${esc(label)}"></span>`;
    }
    const clues = (dir) => CW.placed.filter((p) => p.dir === dir).sort((x, y) => x.n - y.n)
      .map((p) => `<li><button type="button" class="cw-clue" data-n="${p.n}" data-dir="${dir}"><b>${p.n}</b> ${esc(p.clue)}</button></li>`).join("");
    return `${folio(5, "Puzzles")}
      <p class="sec-deck ink">The Shaadi Times Cryptic-Free Crossword No. 1. Everything you need is in this newspaper. Solutions published after the pheras.</p>
      <div class="cw-wrap ink">
        <div class="cw-board">
          <p class="cw-active" id="cw-active" aria-live="polite">Select a square or a clue to begin.</p>
          <div class="cw-grid" role="group" aria-label="Crossword grid, ${CW.rows} rows by ${CW.cols} columns. Arrow keys move, Space switches direction." style="--cols:${CW.cols};--rows:${CW.rows}">${cellsHtml}</div>
          <p class="btns cw-btns">
            <button type="button" class="btn btn-ink" id="cw-check">Check answers</button>
            <button type="button" class="btn" id="cw-reveal">Reveal</button>
            <button type="button" class="btn" id="cw-clear">Clear</button>
          </p>
          <p class="cw-status" id="cw-status" role="status"></p>
        </div>
        <div class="cw-clues">
          <section><h3 class="box-h">Across</h3><ol>${clues("a")}</ol></section>
          <section><h3 class="box-h">Down</h3><ol>${clues("d")}</ol></section>
        </div>
      </div>
      ${cont(4)}`;
  }

  // ---------- Page 6: letters + RSVP ----------
  function letters6() {
    return `${folio(6, "Letters to the Editor")}
      <div class="let-grid">
        <div class="letters">
          <article class="letter ink"><p>Sir, I have already stitched three outfits for this wedding and I am told there are ${evs.length} functions. Kindly advise whether repeating an outfit is legal.</p><p class="sig">A Concerned Mausi, ${esc(bCity)}</p></article>
          <article class="letter ink"><p>Sir, my son’s friend’s cousin says the couple met at work. In my day we met through a photograph and a horoscope. I approve, provided there is bhangra.</p><p class="sig">Retired Uncle, ${esc(gCity)}</p></article>
          <article class="letter ink"><p>Sir, as their colleagues${homeStory ? ` in ${esc(homeStory.place)}` : ""}, we confirm both have stopped answering messages after 6 pm “because wedding planning”. We wish them every happiness and ask only for laddoos.</p><p class="sig">The Team</p></article>
          <article class="letter letter-ed ink"><p><b>The Editor replies:</b> All are welcome, outfits may be repeated, bhangra is confirmed and laddoos are guaranteed. Please use the reply coupon.</p></article>
        </div>
        <div class="coupon-wrap ink">
          <div class="coupon" id="tm-coupon">
            <span class="scissors" aria-hidden="true">✂</span>
            <h3 class="cp-h">Reply Coupon</h3>
            <p class="cp-sub">Kindly fill in and return by <b>${esc(C.rsvpBy)}</b>. No stamp required.</p>
            <div id="tm-rsvp"></div>
            <div class="stamp" id="tm-stamp" aria-hidden="true"><span>Received</span><small id="tm-stamp-d"></small></div>
          </div>
        </div>
      </div>
      ${cont(5)}`;
  }

  const RENDER = [front, story, events, travel, puzzle, letters6];

  // ---------- Build the paper ----------
  $("#tm-pages").innerHTML = PAGES.map((p, i) => `<li><button type="button" class="tm-pg" data-go="${i}"><span class="pg-n">P${i + 1}</span> ${esc(p.short)}</button></li>`).join("");
  $("#tm-sheets").innerHTML = PAGES.map((p, i) => `<section class="sheet" id="pg-${p.id}" aria-label="Page ${i + 1}: ${esc(p.label)}" hidden>${RENDER[i]()}</section>`).join("");
  $("#tm-foot").innerHTML = `
    <div class="seal" aria-hidden="true">${window.MSLogo ? window.MSLogo({ labels: false, animate: false }) : ""}</div>
    <p>Printed and published with love by the families of ${esc(C.groomFull)} and ${esc(C.brideFull)}.<br>${esc(C.venueName)} · ${esc(C.dateText)}</p>
    <p class="fine"><a href="index.html">All editions</a> · A fan-made parody for our wedding. Not affiliated with any brand.</p>`;
  const sheets = $$(".sheet");
  if (!reduce) document.body.classList.add("tm-anim");

  // halftone develop toggles
  document.addEventListener("click", (e) => {
    const dev = e.target.closest(".ht-dev");
    if (dev) {
      const on = dev.closest(".ht").classList.toggle("dev");
      dev.setAttribute("aria-pressed", String(on));
      dev.textContent = on ? "Back to newsprint" : "Develop in colour";
    }
    const go = e.target.closest("[data-go]");
    if (go) goTo(+go.dataset.go, true);
    const tag = e.target.closest(".tr-tag");
    if (tag) {
      const msg = $(".tr-msg");
      (navigator.clipboard ? navigator.clipboard.writeText(tag.dataset.tag) : Promise.reject())
        .then(() => { msg.textContent = `Copied ${tag.dataset.tag}`; }, () => { msg.textContent = `Use ${tag.dataset.tag}`; });
    }
  });
  $("#tm-ics").addEventListener("click", cal.ics);

  // ---------- Front page live bits ----------
  let twTimer = 0, cdTimer = 0, typed = false, lastDays = -1;
  function enterFront() {
    const ink = $(".tw-ink");
    if (typed || reduce) { ink.textContent = HEADLINE; typed = true; }
    else {
      let i = 0; ink.textContent = ""; ink.classList.add("typing");
      twTimer = setInterval(() => {
        ink.textContent = HEADLINE.slice(0, ++i);
        if (i >= HEADLINE.length) { clearInterval(twTimer); twTimer = 0; typed = true; ink.classList.remove("typing"); }
      }, 60);
    }
    const pad = (n) => String(n).padStart(2, "0");
    cdTimer = FX.countdown(C.weddingStart, (t) => {
      $("#cd-d").textContent = t.d; $("#cd-h").textContent = pad(t.h); $("#cd-m").textContent = pad(t.m); $("#cd-s").textContent = pad(t.s);
      if (t.d !== lastDays) {
        lastDays = t.d;
        const done = !t.d && !t.h && !t.m && !t.s;
        $("#cd-sr").textContent = done ? "The big story is here." : `${t.d} days, ${t.h} hours to go.`;
      }
    });
  }
  function leaveFront() {
    if (twTimer) { clearInterval(twTimer); twTimer = 0; $(".tw-ink").textContent = HEADLINE; $(".tw-ink").classList.remove("typing"); typed = true; }
    if (cdTimer) { clearInterval(cdTimer); cdTimer = 0; }
  }

  // ---------- Page turns ----------
  let cur = -1, turnT = 0;
  const navBtns = $$(".tm-pg");
  function finishTurn() {
    clearTimeout(turnT); turnT = 0;
    sheets.forEach((s, i) => { s.classList.remove("turn-out", "turn-in", "under"); if (i !== cur) s.hidden = true; });
  }
  function goTo(i, fromUser) {
    if (i < 0 || i >= sheets.length || i === cur) return;
    if (turnT) finishTurn();
    const prev = cur, out = sheets[prev], inn = sheets[i];
    if (prev === 0) leaveFront();
    cur = i;
    inn.hidden = false;
    navBtns.forEach((b, j) => { if (j === i) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    const navH = $(".tm-nav").offsetHeight;
    const top = $("#tm-sheets").getBoundingClientRect().top + scrollY - navH;
    if (fromUser && scrollY > top) scrollTo({ top, behavior: "instant" });
    if (out && !reduce) {
      if (i > prev) out.classList.add("turn-out");
      else { inn.classList.add("turn-in"); out.classList.add("under"); }
      turnT = setTimeout(finishTurn, 950);
    } else if (out) out.hidden = true;
    FX.reveal(".ink", inn);
    if (i === 0) enterFront();
    if (fromUser) {
      const h = inn.querySelector("h1, h2");
      if (h) h.focus({ preventScroll: true });
      if (location.hash !== "#p" + (i + 1)) history.pushState(null, "", "#p" + (i + 1));
      live(`Page ${i + 1}: ${PAGES[i].label}`);
    }
  }
  const fromHash = () => { const m = /^#p(\d)$/.exec(location.hash); return m ? Math.min(PAGES.length, Math.max(1, +m[1])) - 1 : -1; };
  addEventListener("popstate", () => { const i = fromHash(); goTo(i < 0 ? 0 : i, false); });

  // ---------- Crossword behaviour ----------
  (function crossword() {
    const inputs = $$(".cw-i");
    const cell = (r, c) => inputs.find((x) => +x.dataset.r === r && +x.dataset.c === c);
    const sol = (inp) => CW.grid[inp.dataset.r + "," + inp.dataset.c];
    let dir = "a";
    const wordAt = (r, c, d) => CW.placed.find((p) => p.dir === d && (d === "a" ? p.r === r && c >= p.c && c < p.c + p.w.length : p.c === c && r >= p.r && r < p.r + p.w.length));
    const cellsOf = (p) => Array.from(p.w, (_, i) => cell(p.dir === "d" ? p.r + i : p.r, p.dir === "a" ? p.c + i : p.c));
    function highlight(inp) {
      const r = +inp.dataset.r, c = +inp.dataset.c;
      let p = wordAt(r, c, dir);
      if (!p) { dir = dir === "a" ? "d" : "a"; p = wordAt(r, c, dir); }
      inputs.forEach((x) => x.parentNode.classList.remove("hl"));
      $$(".cw-clue").forEach((b) => b.classList.remove("on"));
      if (!p) return;
      cellsOf(p).forEach((x) => x.parentNode.classList.add("hl"));
      const btn = $(`.cw-clue[data-n="${p.n}"][data-dir="${p.dir}"]`);
      if (btn) btn.classList.add("on");
      $("#cw-active").textContent = `${p.n} ${p.dir === "a" ? "Across" : "Down"}: ${p.clue}`;
    }
    function step(inp, dr, dc) {
      let r = +inp.dataset.r + dr, c = +inp.dataset.c + dc;
      while (r >= 0 && c >= 0 && r < CW.rows && c < CW.cols) { const n = cell(r, c); if (n) return n; r += dr; c += dc; }
      return null;
    }
    inputs.forEach((inp) => {
      inp.addEventListener("focus", () => { highlight(inp); inp.select(); });
      inp.addEventListener("mousedown", () => { if (document.activeElement === inp) { dir = dir === "a" ? "d" : "a"; setTimeout(() => highlight(inp)); } });
      inp.addEventListener("input", () => {
        const v = letters(inp.value).slice(-1);
        inp.value = v;
        inp.parentNode.classList.remove("bad", "ok");
        if (v) {
          const p = wordAt(+inp.dataset.r, +inp.dataset.c, dir);
          const n = p ? step(inp, dir === "d" ? 1 : 0, dir === "a" ? 1 : 0) : null;
          if (n && p && wordAt(+n.dataset.r, +n.dataset.c, dir) === p) n.focus();
        }
      });
      inp.addEventListener("keydown", (e) => {
        const mv = { ArrowRight: [0, 1, "a"], ArrowLeft: [0, -1, "a"], ArrowDown: [1, 0, "d"], ArrowUp: [-1, 0, "d"] }[e.key];
        if (mv) {
          e.preventDefault();
          if (dir !== mv[2] && wordAt(+inp.dataset.r, +inp.dataset.c, mv[2])) { dir = mv[2]; highlight(inp); return; }
          const n = step(inp, mv[0], mv[1]); if (n) n.focus();
        } else if (e.key === " ") {
          e.preventDefault(); dir = dir === "a" ? "d" : "a"; highlight(inp);
        } else if (e.key === "Backspace" && !inp.value) {
          e.preventDefault();
          const n = step(inp, dir === "d" ? -1 : 0, dir === "a" ? -1 : 0);
          if (n) { n.value = ""; n.focus(); }
        }
      });
    });
    $$(".cw-clue").forEach((b) => b.addEventListener("click", () => {
      const p = CW.placed.find((x) => x.n === +b.dataset.n && x.dir === b.dataset.dir);
      dir = p.dir; const first = cellsOf(p).find((x) => !x.value) || cellsOf(p)[0]; first.focus();
    }));
    const status = $("#cw-status");
    $("#cw-check").addEventListener("click", () => {
      let filled = 0;
      inputs.forEach((x) => {
        x.parentNode.classList.remove("bad", "ok");
        if (x.value) { filled++; x.parentNode.classList.add(x.value === sol(x) ? "ok" : "bad"); }
      });
      const right = CW.placed.filter((p) => cellsOf(p).every((x) => x.value === sol(x))).length;
      if (right === CW.placed.length) {
        status.textContent = `Solved! All ${right} answers correct. Hold the front page.`;
        status.className = "cw-status win";
        FX.confetti({ colors: INK });
      } else {
        status.textContent = filled ? `${right} of ${CW.placed.length} answers correct. Wrong letters are marked in red.` : "The grid is empty. Start with the groom’s name.";
        status.className = "cw-status";
      }
    });
    $("#cw-reveal").addEventListener("click", () => {
      inputs.forEach((x) => { x.value = sol(x); x.parentNode.classList.remove("bad", "ok"); });
      status.textContent = "Answers revealed. Our puzzle editor is disappointed but not surprised."; status.className = "cw-status";
    });
    $("#cw-clear").addEventListener("click", () => {
      inputs.forEach((x) => { x.value = ""; x.parentNode.classList.remove("bad", "ok"); });
      status.textContent = "Grid cleared."; status.className = "cw-status";
    });
  })();

  // ---------- RSVP coupon ----------
  window.MSRsvp.mount($("#tm-rsvp"), {
    source: "times", submitLabel: "Post my reply ✉",
    onSuccess: (yes) => {
      const st = $("#tm-stamp"), cp = $("#tm-coupon");
      $("#tm-stamp-d").textContent = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
      st.classList.remove("on"); void st.offsetWidth; st.classList.add("on");
      cp.classList.add("filed");
      const r = cp.getBoundingClientRect();
      FX.confetti({ colors: INK, x: r.left + r.width / 2, y: r.top + 80, count: yes ? 180 : 60 });
    }
  });

  // ---------- Intro: doormat -> extra! extra! -> unfold ----------
  const intro = $("#tm-intro"), app = $("#tm-app");
  const startPage = fromHash();
  const wantIntro = startPage < 0 && !reduce && !/[?&]nointro\b/.test(location.search);
  if (!wantIntro) { goTo(Math.max(0, startPage), false); return; }

  const photo = (C.story[0] || {}).photo || "6979";
  intro.innerHTML = `
    <div class="in-scene" aria-hidden="true">
      <div class="in-door"><span class="in-knob"></span></div>
      <div class="in-floor"></div>
      <div class="in-mat"><span>Swagatam</span></div>
      <div class="in-fold"><span class="in-band"></span><span class="in-fold-t">The Shaadi Times</span></div>
    </div>
    <div class="in-film" aria-hidden="true"></div>
    <div class="in-spin" aria-hidden="true">
      <div class="in-sheet">
        <div class="half top"><p class="in-mast">The Shaadi Times</p><p class="in-kick">Extra! Extra!</p><p class="in-hl">${esc(UP(C.groom))} &amp; ${esc(UP(C.bride))} TO WED!</p></div>
        <div class="half bot"><div class="in-ph" style="background-image:url('photos/${esc(photo)}-sm.jpg')"></div><p class="in-small">Full story on Page 1 · ${esc(C.dateText)}</p></div>
      </div>
    </div>
    <p class="in-extra" aria-hidden="true">Extra! Extra! Read all about it!</p>
    <button type="button" class="in-skip">Skip intro ▸</button>`;
  intro.hidden = false;
  app.inert = true;
  document.body.classList.add("intro-on");
  const skip = $(".in-skip", intro);
  skip.focus();
  const steps = [];
  const at = (ms, fn) => steps.push(setTimeout(fn, ms));
  intro.classList.add("s1");
  at(1500, () => intro.classList.add("s2"));
  at(3300, () => intro.classList.add("s3"));
  at(4600, () => intro.classList.add("s4"));
  at(5300, done);
  function done() {
    steps.forEach(clearTimeout); steps.length = 0;
    intro.hidden = true; intro.innerHTML = "";
    app.inert = false;
    document.body.classList.remove("intro-on");
    goTo(0, false);
    $(".hl").focus({ preventScroll: true });
  }
  skip.addEventListener("click", done);
  addEventListener("keydown", function esc1(e) { if (e.key === "Escape" && !intro.hidden) { removeEventListener("keydown", esc1); done(); } });
})();
