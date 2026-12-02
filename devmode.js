/* MS Code: the wedding invite as a code editor.
 * Boot terminal -> IDE with explorer, tabs, git graph of our story,
 * interactive terminal (type `help`), and an RSVP "pull request".
 */
(function () {
  "use strict";
  const C = window.CONFIG, FX = window.MSFx;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const root = $("#dv-root");
  const sleep = (ms) => new Promise((r) => setTimeout(r, FX.reduce ? 0 : ms));
  // Functions: the same list SHAADIFLIX shows the bride's side (config shaadiflix.events.bride), else C.events.
  const DAYS = (() => { const E = (C.shaadiflix && C.shaadiflix.events) || {}; let L = E.bride; if (typeof L === "string") L = E[L]; return L || C.events; })();
  const evs = DAYS.flatMap((d) => d.items.map((e) => Object.assign({ day: d.day, short: d.short }, e)));

  // ---------- tiny syntax highlighters ----------
  const T = (cls, s) => `<span class="t-${cls}">${esc(s)}</span>`;
  function hlJson(obj, ind = 0) {
    const pad = "  ".repeat(ind);
    if (Array.isArray(obj)) return "[\n" + obj.map((v) => pad + "  " + hlJson(v, ind + 1)).join(",\n") + "\n" + pad + "]";
    if (obj && typeof obj === "object") return "{\n" + Object.entries(obj).map(([k, v]) => pad + "  " + T("key", `"${k}"`) + ": " + hlJson(v, ind + 1)).join(",\n") + "\n" + pad + "}";
    if (typeof obj === "number") return T("num", obj);
    if (typeof obj === "boolean") return T("kw", obj);
    return T("str", JSON.stringify(obj));
  }
  const lines = (html) => html.split("\n").map((l, i) => `<div class="ln"><span class="no">${i + 1}</span><span class="code">${l || " "}</span></div>`).join("");

  // ---------- files ----------
  const FILES = [
    { id: "readme", name: "README.md", icon: "ⓘ", color: "#519aba" },
    { id: "scratch", name: "save-the-date.lock", icon: "🔒", color: "#f9e2af" },
    { id: "story", name: "our-story.git", icon: "⎇", color: "#f05133" },
    { id: "events", name: "events.json", icon: "{}", color: "#cbcb41" },
    { id: "dress", name: "dress-code.css", icon: "#", color: "#89b4fa" },
    { id: "venue", name: "venue.yaml", icon: "⚑", color: "#a074c4" },
    { id: "gallery", name: "gallery/", icon: "▣", color: "#8dc149", folder: true },
    { id: "tags", name: "lovetags.ts", icon: "TS", color: "#3178c6" },
    { id: "team", name: "team.config", icon: "⚙", color: "#cba6f7" },
    { id: "rsvp", name: "RSVP.pr", icon: "⇄", color: "#e2445c" }
  ];
  // Files whose editor pane mounts a lib/extras.js widget below a short "source" header.
  const EXTRA = { scratch: "scratch", dress: "dressPlanner", team: "badges" };
  const extraView = (code, label) => `<div class="xf">
      <div class="editor-code xf-code">${lines(code)}</div>
      <section class="xf-preview" aria-label="${esc(label)}">
        <p class="pv-title">PREVIEW · ${esc(label)}</p>
        <div class="xf-mount" id="xf-mount"></div>
      </section>
    </div>`;
  const fileById = (id) => FILES.find((f) => f.id === id);
  const IG = C.insta;
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  // Photo lists shared by the gallery/ and trips.diff views and the lightbox: {id, alt, path}.
  const GALLERY = [
    ...C.gallery.map((g) => ({ id: g.id, alt: g.alt, path: `us/IMG_${g.id}.jpg` })),
    ...IG.bride.map((p) => ({ id: p.id, alt: p.alt, path: `shruti/${p.id.replace(/^ig-s-/, "")}.jpg` })),
    ...IG.groom.map((p) => ({ id: p.id, alt: p.alt, path: `mukul/${p.id.replace(/^ig-m-/, "")}.jpg` }))
  ];
  const TRIPS = IG.trips.flatMap((t) => [
    { id: t.s, alt: `Shruti at ${t.place}, ${t.region}`, path: `shruti/${slug(t.place)}.jpg` },
    { id: t.m, alt: `Mukul at ${t.place}, ${t.region}`, path: `mukul/${slug(t.place)}.jpg` }
  ]);

  const RENDER = {
    readme() {
      return `<article class="md">
        <div class="md-hero">
          <img src="photos/sea-33.jpg" alt="Mukul and Shruti under an orange maple in Seattle">
          <div class="md-hero-txt">
            <p class="md-kicker">mukul-shruti / forever · <span class="md-badge">release v1.0.0</span> <span class="md-badge ok">build passing</span> <span class="md-badge pink">love 100%</span></p>
            <h1><span>Mukul</span> <em>&amp;</em> <span>Shruti</span></h1>
            <p class="md-date">${esc(C.dateText)} · ${esc(C.venueName)}</p>
            <p class="md-cd"><span id="md-cd">–</span> until release</p>
          </div>
        </div>
        <h2># You're invited 💌</h2>
        <p>Two software engineers met at <b>Amazon</b>, moved to <b>Seattle</b>, and are finally merging to forever. Join us for the final release.</p>
        <pre class="md-code"><span class="t-cm"># install</span>
<span class="t-fn">git</span> clone https://love.dev/mukul-shruti/forever.git
<span class="t-fn">cd</span> forever &amp;&amp; <span class="t-fn">npm</span> run wedding  <span class="t-cm"># 11–12 Feb 2027</span></pre>
        <div class="md-actions">
          <button class="dv-btn primary" data-open="rsvp">⇄ Open RSVP pull request</button>
          <button class="dv-btn" data-open="events">{ } View events.json</button>
          <button class="dv-btn" data-open="story">⎇ git log --graph</button>
          <button class="dv-btn" data-open="scratch">🔒 Unlock save-the-date.lock</button>
        </div>
        <h2>## Contributors</h2>
        <div class="md-contrib">
          <div><img src="photos/cast-m-main-sm.jpg" alt="" loading="lazy"><b>@mukul</b><span>${esc(C.groomFull)} · ${esc(C.groomHome)}</span></div>
          <div><img src="photos/cast-s-main-sm.jpg" alt="" loading="lazy"><b>@shruti</b><span>${esc(C.brideFull)} · ${esc(C.brideHome)}</span></div>
        </div>
        <div class="md-logo" id="md-logo"></div>
        <p class="md-muted">Tip: use the terminal below. Type <code>help</code>.</p>
      </article>`;
    },
    scratch() {
      const code = [
        T("cm", "# save-the-date.lock · auto-generated, do not edit"),
        T("cm", "# 🔒 locked until you scratch the foil below (or press Reveal)"),
        `${T("key", "release")}: ${T("str", '"v1.0.0"')}`,
        `${T("key", "date")}: ${T("str", '"██ & ██ ████████ ████"')}`,
        `${T("key", "venue")}: ${T("str", '"██████████████"')}`,
        `${T("key", "integrity")}: ${T("str", '"sha256-❤"')}`
      ].join("\n");
      return extraView(code, "scratch card");
    },
    dress() {
      const code = [
        T("cm", "/* dress-code.css · draft colours, the couple will confirm */"),
        ...evs.map((e) => `${T("fn", "." + e.id)} { ${T("key", "background")}: ${T("num", e.colors[0])}; ${T("key", "accent")}: ${T("num", e.colors[1])}; } ${T("cm", "/* " + e.name + " */")}`)
      ].join("\n");
      return extraView(code, "what to wear");
    },
    team() {
      const code = [
        T("cm", "; team.config · pick your side, then download your badge"),
        T("kw", "[teams]"),
        `${T("key", "bride")} = ${T("str", '"Team Shruti"')}  ${T("cm", "; ladkiwale · bride's side")}`,
        `${T("key", "groom")} = ${T("str", '"Team Mukul"')}   ${T("cm", "; ladkewale · groom's side")}`,
        `${T("key", "both")}  = ${T("str", '"Team Both"')}    ${T("cm", "; here for the food")}`,
        T("kw", "[you]"),
        `${T("key", "side")} = ${T("var", "?")}  ${T("cm", "; set it below ↓")}`
      ].join("\n");
      return extraView(code, "badge maker");
    },
    story() {
      const nodes = [
        { l: 0, h: "a1b2c3d", m: "init: hello world 👶", who: "mukul" },
        { l: 2, h: "f00d42e", m: "init: hello world 👶", who: "shruti" },
        { l: 0, h: "7e57ab1", m: "feat: engineering degree 🎓", who: "mukul" },
        { l: 2, h: "c0ffee1", m: "feat: engineering degree 🎓", who: "shruti" },
        { l: 0, h: "badc0de", m: "feat: join Amazon", who: "mukul" },
        { l: 2, h: "5ca1ab1", m: "feat: join Amazon", who: "shruti" },
        { l: 1, h: "1ove000", m: "Merge branch 'shruti' into 'mukul': we met ❤️", who: "both", merge: true },
        { l: 1, h: "b4dm1n7", m: "feat: badminton, cycling, painting & gaming nights", who: "both" },
        { l: 1, h: "5ea771e", m: "chore: relocate to Seattle ✈️", who: "both" },
        { l: 1, h: "r0ka5ad", m: "feat: roka 🎉 (both families approved this PR)", who: "both" },
        { l: 1, h: "v1.0.0", m: "release: the wedding · 11–12 Feb 2027", who: "both", tag: true }
      ];
      const X = [30, 60, 90], DY = 54, H = DY * nodes.length + 20;
      const y = (i) => 30 + i * DY;
      const mergeI = nodes.findIndex((n) => n.merge);
      let paths = "";
      // mukul lane (blue) and shruti lane (pink) until merge
      const mi = nodes.map((n, i) => [n, i]).filter(([n]) => n.l === 0).map(([, i]) => i);
      const si = nodes.map((n, i) => [n, i]).filter(([n]) => n.l === 2).map(([, i]) => i);
      paths += `<path class="gp" style="--c:#4fb3e9" d="M${X[0]} ${y(mi[0])} V${y(mi[mi.length - 1])} C${X[0]} ${y(mergeI) - 20} ${X[1]} ${y(mergeI) - 26} ${X[1]} ${y(mergeI)}"/>`;
      paths += `<path class="gp" style="--c:#f472b6" d="M${X[2]} ${y(si[0])} V${y(si[si.length - 1])} C${X[2]} ${y(mergeI) - 20} ${X[1]} ${y(mergeI) - 26} ${X[1]} ${y(mergeI)}"/>`;
      paths += `<path class="gp gp-gold" style="--c:#f6b21b" d="M${X[1]} ${y(mergeI)} V${y(nodes.length - 1)}"/>`;
      const dots = nodes.map((n, i) => {
        const c = n.l === 0 ? "#4fb3e9" : n.l === 2 ? "#f472b6" : "#f6b21b";
        return `<circle class="gd" style="--d:${.25 + i * .18}s" cx="${X[n.l]}" cy="${y(i)}" r="${n.merge || n.tag ? 9 : 6.5}" fill="#1e1e2e" stroke="${c}" stroke-width="3.5"/>` +
          (n.merge ? `<text class="gd" style="--d:${.25 + i * .18}s" x="${X[1]}" y="${y(i) + 4}" text-anchor="middle" font-size="10">❤</text>` : "");
      }).join("");
      const rows = nodes.map((n, i) => `<li class="gl" style="--d:${.25 + i * .18}s;top:${y(i) - 14}px">
          <span class="gh">${esc(n.h)}</span>
          ${n.tag ? `<span class="gtag">tag: v1.0.0</span>` : ""}${n.who === "mukul" ? `<span class="gbr b">mukul</span>` : n.who === "shruti" ? `<span class="gbr p">shruti</span>` : i === nodes.length - 1 ? `<span class="gbr g">HEAD → forever</span>` : ""}
          <span class="gm">${esc(n.m)}</span></li>`).join("");
      return `<div class="git">
        <p class="git-cmd"><span class="t-fn">$</span> git log --graph --oneline --all</p>
        <div class="git-wrap" style="height:${H}px">
          <svg class="git-svg" width="120" height="${H}" aria-hidden="true">${paths}${dots}</svg>
          <ol class="git-list">${rows}</ol>
        </div>
        <p class="git-foot">✔ 0 merge conflicts · 2 families · 1 forever</p>
      </div>`;
    },
    events() {
      const data = { wedding: { couple: [C.groomFull, C.brideFull], venue: C.venueName, timezone: "IST (UTC+05:30)" },
        days: DAYS.map((d) => ({ date: d.day, events: d.items.map((e) => ({ name: e.name, hindi: e.hindi, time: e.time, vibe: e.note })) })) };
      return `<div class="split">
        <div class="editor-code">${lines(hlJson(data))}</div>
        <aside class="ev-preview" aria-label="Events preview">
          <p class="pv-title">PREVIEW</p>
          ${evs.map((e, i) => `<div class="ev-card" style="--a:${e.colors[0]};--b:${e.colors[1]};--d:${i * .08}s">
            <span class="ev-ic" aria-hidden="true">${e.icon}</span><div><b>${esc(e.name)} <span lang="hi">${esc(e.hindi)}</span></b><span>${esc(e.short)} · ${esc(e.time)}</span></div></div>`).join("")}
          <div class="ev-cal"><a class="dv-btn" target="_blank" rel="noopener" href="${FX.calendarLinks(C).google}">+ Google Calendar</a><button class="dv-btn" id="ics">+ Apple / Outlook</button></div>
        </aside>
      </div>`;
    },
    venue() {
      const y = [
        `${T("key", "venue")}:`,
        `  ${T("key", "name")}: ${T("str", C.venueName)}`,
        `  ${T("key", "address")}: ${T("str", C.venueAddress)}`,
        `  ${T("key", "weather")}: ${T("str", "8–24°C in February, bring a warm layer")}`,
        `${T("key", "travel")}:`,
        ...C.travel.map((t) => `  - ${T("key", t.title.toLowerCase().replace(/\s+/g, "_"))}: ${T("str", t.text)}`)
      ].join("\n");
      return `<div class="split">
        <div class="editor-code">${lines(y)}</div>
        <aside class="ev-preview">
          <p class="pv-title">MAP</p>
          <iframe class="dv-map" title="Map of ${esc(C.venueName)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
            src="https://maps.google.com/maps?q=${encodeURIComponent(C.venueName + ", " + C.venueAddress)}&amp;z=12&amp;output=embed"></iframe>
          <a class="dv-btn primary" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(C.venueName + " " + C.venueAddress)}">Get directions →</a>
        </aside>
      </div>`;
    },
    gallery() {
      // Three sub-folders: couple photos, then Shruti's and Mukul's solo portraits.
      const dirs = [["us", "together"], ["shruti", "solo · bride"], ["mukul", "solo · groom"]];
      return dirs.map(([dir, note]) => {
        const items = GALLERY.map((g, i) => [g, i]).filter(([g]) => g.path.startsWith(dir + "/"));
        return `<section class="gal-dir" aria-label="gallery/${dir}/">
          <p class="gal-h"><span class="t-fn">▾</span> gallery/${esc(dir)}/ <span class="t-cm">// ${esc(note)} · ${items.length} files</span></p>
          <div class="gal">${items.map(([g, i], k) => `<button class="gal-i" data-g="${i}" style="--d:${k * .04}s" aria-label="Open ${esc(g.alt)}">
            <img src="photos/${g.id}-sm.jpg" alt="${esc(g.alt)}" loading="lazy"><span>${esc(g.path.split("/")[1])}</span></button>`).join("")}</div>
        </section>`;
      }).join("");
    },
    trips() {
      // Split diff: one hunk per trip. Left = Shruti's photo, right = Mukul's, same place.
      const n = IG.trips.length;
      return `<div class="diff">
        <p class="diff-cmd"><span class="t-fn">$</span> git diff --word-diff shruti/trips mukul/trips</p>
        <p class="diff-stat"><b>${n * 2} files changed</b>, <span class="d-add">${n} insertions(+)</span>, <span class="d-del">${n} deletions(-)</span> · <span class="t-cm">same place, two cameras</span></p>
        ${IG.trips.map((t, i) => {
          const f = slug(t.place);
          return `<section class="hunk" style="--d:${i * .08}s" aria-label="${esc(t.place)}, ${esc(t.region)}">
            <div class="hunk-files"><span class="d-del">--- a/shruti/${esc(f)}.jpg</span><span class="d-add">+++ b/mukul/${esc(f)}.jpg</span></div>
            <p class="hunk-h"><span class="t-kw">@@ -${i + 1},1 +${i + 1},1 @@</span> ${esc(t.place)} <span class="t-cm">// ${esc(t.region)}</span></p>
            <div class="hunk-panes">
              <button class="hunk-p del" data-t="${i * 2}" aria-label="Open Shruti's photo at ${esc(t.place)}">
                <span class="hunk-g" aria-hidden="true">-</span><img src="photos/${t.s}-sm.jpg" alt="${esc(TRIPS[i * 2].alt)}" loading="lazy"><span class="hunk-cap">shruti/${esc(f)}.jpg</span></button>
              <button class="hunk-p add" data-t="${i * 2 + 1}" aria-label="Open Mukul's photo at ${esc(t.place)}">
                <span class="hunk-g" aria-hidden="true">+</span><img src="photos/${t.m}-sm.jpg" alt="${esc(TRIPS[i * 2 + 1].alt)}" loading="lazy"><span class="hunk-cap">mukul/${esc(f)}.jpg</span></button>
            </div>
          </section>`;
        }).join("")}
        <p class="git-foot">✔ ${n} hunks · 0 conflicts · both versions accepted ❤</p>
      </div>`;
    },
    tags() {
      const code = [
        `${T("cm", "// Use these when you post. Tap a tag to copy it.")}`,
        `${T("kw", "export const")} ${T("var", "lovetags")} = [`,
        ...C.lovetags.map((t) => `  { ${T("key", "tag")}: <button class="tag-copy" data-tag="${esc(t.tag)}">${T("str", `"${t.tag}"`)}</button>, ${T("key", "why")}: ${T("str", `"${t.why}"`)} },`),
        `] ${T("kw", "as const")};`,
        ``,
        `${T("kw", "type")} ${T("type", "Couple")} = ${T("str", '"Mukul"')} | ${T("str", '"Shruti"')};`,
        `${T("kw", "const")} ${T("var", "hobbies")}: ${T("type", "string")}[] = [${["painting", "cycling", "gaming", "badminton"].map((h) => T("str", `"${h}"`)).join(", ")}];`,
        `${T("kw", "const")} ${T("var", "home")} = { ${T("key", "work")}: ${T("str", '"Amazon"')}, ${T("key", "city")}: ${T("str", '"Seattle"')}, ${T("key", "since")}: ${T("str", '"day one"')} };`
      ].join("\n");
      return `<div class="editor-code">${lines(code)}</div>`;
    },
    rsvp() {
      return `<div class="pr">
        <div class="pr-head">
          <h2>Add <span class="pr-you">you</span> to the guest list <span class="pr-no">#2027</span></h2>
          <p><span class="pr-open">⇄ Open</span> <b>@you</b> wants to merge 1 commit into <code>mukul-shruti:forever</code> from <code>you:attending</code></p>
        </div>
        <div class="pr-grid">
          <div class="pr-main">
            <div class="pr-comment"><div class="pr-c-head"><b>@mukul</b> &amp; <b>@shruti</b> commented</div>
              <p>Please fill this before <b>${esc(C.rsvpBy)}</b> so we can save you a seat (and a plate). 🙏</p></div>
            <div class="pr-form" id="pr-form"></div>
          </div>
          <aside class="pr-side">
            <p><b>Reviewers</b><br>👩 Shruti's family ✓<br>👨 Mukul's family ✓</p>
            <p><b>Labels</b><br><span class="lbl l1">wedding</span> <span class="lbl l2">dhol-required</span> <span class="lbl l3">good first issue</span></p>
            <p><b>Milestone</b><br>v1.0.0 · ${esc(C.dateText)}</p>
            <div class="pr-checks"><p>✔ All checks have passed</p><span>✔ love/compatibility</span><span>✔ families/approval</span><span>✔ kundli/match</span></div>
          </aside>
        </div>
      </div>`;
    }
  };

  // ---------- Boot sequence ----------
  async function boot() {
    root.innerHTML = `<div class="boot" role="log" aria-live="polite"><pre id="boot-out"></pre><button class="boot-skip">Skip ⏭</button></div>`;
    const out = $("#boot-out"); let skip = false;
    const end = () => { skip = true; };
    $(".boot-skip").addEventListener("click", end);
    addEventListener("keydown", end, { once: true });
    const seq = [
      ["cmd", "git clone git@love.dev:mukul-shruti/forever.git"],
      ["out", "Cloning into 'forever'... done."],
      ["cmd", "cd forever && npm run wedding"],
      ["out", "> forever@1.0.0 wedding"],
      ["out", "> merge --families mukul,shruti"],
      ["ok", `✔ resolved dependencies: ${evs.map((e) => e.name.toLowerCase()).join(", ")}`],
      ["ok", "✔ linked 2 families (0 conflicts)"],
      ["ok", "✔ compiled 4 seasons of love story"],
      ["bar", ""],
      ["ok", "✔ Build succeeded. Deploying to 11–12 Feb 2027…"],
      ["out", "Opening MS Code…"]
    ];
    for (const [k, s] of seq) {
      if (skip) break;
      if (k === "cmd") {
        const l = document.createElement("div"); l.className = "b-cmd"; l.innerHTML = '<span class="b-ps">➜ ~</span> '; out.appendChild(l);
        for (const ch of s) { if (skip) break; l.append(ch); await sleep(18); }
        await sleep(200);
      } else if (k === "bar") {
        const l = document.createElement("div"); l.className = "b-out"; out.appendChild(l);
        for (let p = 0; p <= 30; p++) { if (skip) break; l.textContent = "[" + "█".repeat(p) + "░".repeat(30 - p) + "] " + Math.round(p / 30 * 100) + "%  bundling memories"; await sleep(30); }
      } else {
        const l = document.createElement("div"); l.className = "b-" + k; l.textContent = s; out.appendChild(l); await sleep(220);
      }
    }
    await sleep(skip ? 0 : 350);
    removeEventListener("keydown", end);
    ide();
  }

  // ---------- IDE ----------
  let open = [], active = null;
  function ide() {
    root.innerHTML = `
    <div class="ide">
      <header class="title"><button class="menu-tg" aria-label="Toggle file explorer">☰</button><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="title-t">forever — MS Code</span>
        <button class="run" id="run" title="Run wedding">▶ Run</button></header>
      <nav class="act" aria-label="Activity bar">
        <button class="on" data-panel="files" aria-label="Explorer" title="Explorer">🗂</button>
        <button data-panel="ext" aria-label="Extensions: our hobbies" title="Extensions">🧩</button>
        <button data-go="story" aria-label="Source control: our story" title="Source control">⎇</button>
        <button data-go="rsvp" aria-label="RSVP" title="RSVP">⇄</button>
      </nav>
      <aside class="side" aria-label="Explorer">
        <div class="side-p" data-p="files">
          <p class="side-h">EXPLORER</p>
          <p class="side-sub">▾ FOREVER</p>
          <ul class="tree">${FILES.map((f) => `<li><button data-file="${f.id}"><span class="fi" style="color:${f.color}">${f.icon}</span>${esc(f.name)}</button></li>`).join("")}</ul>
          <p class="side-sub">▾ OUTLINE</p>
          <ul class="tree outline">${evs.map((e) => `<li><button data-file="events">◇ ${esc(e.name)}</button></li>`).join("")}</ul>
        </div>
        <div class="side-p" data-p="ext" hidden>
          <p class="side-h">EXTENSIONS · INSTALLED</p>
          ${[["🎨", "Painting Pro", "Shruti & Mukul · weekend canvases"], ["🚴", "Cycle Tracker", "Seattle trails, every Sunday"], ["🎮", "Gaming Mode", "Co-op only, no rage quits"], ["🏸", "Badminton Smash", "Score disputes: unresolved"], ["🥁", "Dhol Beats", "Required for Baraat"], ["💃", "Bollywood + Bhangra Pack", "Sangeet dependency"]]
            .map(([i, n, d]) => `<div class="ext"><span class="ext-i" aria-hidden="true">${i}</span><div><b>${n}</b><span>${d}</span></div><em>✓</em></div>`).join("")}
        </div>
      </aside>
      <main class="main" id="editor" tabindex="-1">
        <div class="tabs" role="tablist" aria-label="Open files"></div>
        <div class="crumbs" aria-hidden="true"></div>
        <div class="pane" role="tabpanel"></div>
      </main>
      <section class="term" aria-label="Terminal">
        <div class="term-h"><span class="on">TERMINAL</span><span>PROBLEMS <b>0</b></span><span>OUTPUT</span><button class="term-min" aria-label="Toggle terminal">⌄</button></div>
        <div class="term-body" id="term-body"><div id="term-out" role="log" aria-live="polite"></div>
          <label class="term-line"><span class="b-ps">➜ forever</span> <span class="sr-only">Terminal command</span><input id="term-in" autocomplete="off" spellcheck="false" placeholder="type help"></label></div>
      </section>
      <footer class="status"><span>⎇ forever*</span><span>✔ 0 conflicts</span><span class="grow"></span><span id="st-cd">–</span><span>Ln 11, Col 2</span><span>UTF-8</span><span>❤ Prettier</span></footer>
    </div>`;

    $$(".tree button").forEach((b) => b.addEventListener("click", () => openFile(b.dataset.file)));
    $$(".act [data-go]").forEach((b) => b.addEventListener("click", () => openFile(b.dataset.go)));
    $$(".act [data-panel]").forEach((b) => b.addEventListener("click", () => {
      $$(".act [data-panel]").forEach((x) => x.classList.toggle("on", x === b));
      $$(".side-p").forEach((p) => (p.hidden = p.dataset.p !== b.dataset.panel));
      $(".ide").classList.remove("side-closed");
    }));
    $("#run").addEventListener("click", () => { FX.confetti(); openFile("rsvp"); print("ok", "▶ Running wedding… 🥁 dhol started. Opening RSVP."); });
    $(".term-min").addEventListener("click", () => $(".ide").classList.toggle("term-closed"));
    $(".menu-tg").addEventListener("click", () => $(".ide").classList.toggle("side-closed"));
    wireTerminal();
    FX.countdown(C.weddingStart, (t) => {
      const s = `${t.d}d ${t.h}h ${t.m}m ${t.s}s`;
      $("#st-cd").textContent = "⏱ release in " + s;
      const m = $("#md-cd"); if (m) m.textContent = s;
    });
    openFile("readme");
    print("out", "Welcome to MS Code. Type `help` to explore the wedding. ✨");
  }

  function openFile(id) {
    if (!open.includes(id)) open.push(id);
    active = id;
    renderTabs();
    const f = fileById(id), pane = $(".pane");
    pane.className = "pane pane-" + id;
    pane.innerHTML = RENDER[id]();
    $(".crumbs").textContent = "forever › " + f.name;
    $$(".tree button").forEach((b) => b.classList.toggle("cur", b.dataset.file === id && !b.closest(".outline")));
    pane.scrollTop = 0;
    if (id === "readme") { $("#md-logo").innerHTML = window.MSLogo({ labels: true, animate: true }); }
    if (id === "rsvp") window.MSRsvp.mount($("#pr-form"), { source: "devmode", submitLabel: "✔ Merge pull request",
      onSuccess: (yes, name) => { print("ok", `✔ ${name} merged into forever${yes ? " 🎉" : ""}`); if (yes) FX.confetti({ colors: ["#4fb3e9", "#f472b6", "#f6b21b", "#8dc149"] }); } });
    if (id === "events") $("#ics").addEventListener("click", FX.calendarLinks(C).ics);
    if (id === "tags") $$(".tag-copy", pane).forEach((b) => b.addEventListener("click", () => copy(b.dataset.tag)));
    if (id === "gallery") $$(".gal-i", pane).forEach((b) => b.addEventListener("click", () => lightbox(GALLERY, +b.dataset.g, b)));
    if (EXTRA[id] && window.MSExtras) {
      window.MSExtras[EXTRA[id]]($("#xf-mount"), id === "scratch"
        ? { title: false, onReveal: () => print("ok", `✔ save-the-date.lock unlocked: ${C.dateText}`) }
        : { title: false, events: DAYS });
    }
    if (id === "trips") $$(".hunk-p", pane).forEach((b) => b.addEventListener("click", () => lightbox(TRIPS, +b.dataset.t, b)));
    $$("[data-open]", pane).forEach((b) => b.addEventListener("click", () => openFile(b.dataset.open)));
    if (innerWidth < 760) $(".ide").classList.add("side-closed");
  }
  function renderTabs() {
    $(".tabs").innerHTML = open.map((id) => {
      const f = fileById(id);
      return `<div class="tab${id === active ? " on" : ""}" role="presentation"><button role="tab" aria-selected="${id === active}" data-tab="${id}"><span class="fi" style="color:${f.color}">${f.icon}</span>${esc(f.name)}</button>${open.length > 1 ? `<button class="x" data-close="${id}" aria-label="Close ${esc(f.name)}">×</button>` : ""}</div>`;
    }).join("");
    $$("[data-tab]").forEach((b) => b.addEventListener("click", () => openFile(b.dataset.tab)));
    $$("[data-close]").forEach((b) => b.addEventListener("click", (e) => {
      e.stopPropagation(); open = open.filter((x) => x !== b.dataset.close);
      openFile(active === b.dataset.close ? open[open.length - 1] : active);
    }));
  }

  // ---------- Lightbox ----------
  // items: [{id, alt, path}] (GALLERY or TRIPS); from: element to refocus on close.
  function lightbox(items, i, from) {
    const n = items.length; let k = i;
    const box = document.createElement("div"); box.className = "lb"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Photo viewer");
    const show = () => { const it = items[k]; box.innerHTML = `<div class="lb-bar">${esc(it.path)} <button class="lb-x" aria-label="Close">×</button></div>
      <img src="photos/${it.id}.jpg" alt="${esc(it.alt)}"><button class="lb-p" aria-label="Previous">‹</button><button class="lb-n" aria-label="Next">›</button>`;
      $(".lb-x", box).onclick = close; $(".lb-p", box).onclick = () => { k = (k - 1 + n) % n; show(); }; $(".lb-n", box).onclick = () => { k = (k + 1) % n; show(); }; $(".lb-x", box).focus(); };
    const key = (e) => { if (e.key === "Escape") close(); if (e.key === "ArrowLeft") { k = (k - 1 + n) % n; show(); } if (e.key === "ArrowRight") { k = (k + 1) % n; show(); } };
    const close = () => { box.remove(); removeEventListener("keydown", key); if (from) from.focus(); };
    addEventListener("keydown", key); document.body.appendChild(box); show();
  }
  function copy(t) {
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => print("ok", `✔ copied ${t} to clipboard`), () => print("out", t));
  }

  // ---------- Terminal ----------
  function print(kind, text, html) {
    const out = $("#term-out"); if (!out) return;
    const d = document.createElement("div"); d.className = "b-" + kind;
    if (html) d.innerHTML = text; else d.textContent = text;
    out.appendChild(d); $("#term-body").scrollTop = 1e9;
  }
  const HIST = [];
  const CMDS = {
    help: () => print("out", [
      "Available commands:",
      "  ls                 list files          open <file>     open a file",
      "  invite             the invitation      events          wedding events",
      "  story | git log    our story           venue           where & how",
      "  rsvp               RSVP now            photos          gallery",
      "  tags               wedding hashtags    countdown       time left",
      "  scratch            scratch to reveal the date (save-the-date.lock)",
      "  dresscode          what to wear per event (dress-code.css)",
      "  team               pick your side + badge (team.config)",
      "  whoami | date | clear | sudo dance | git status | exit"].join("\n")),
    ls: () => print("out", FILES.map((f) => f.name).join("   ")),
    open: (a) => { const f = FILES.find((x) => x.name.startsWith(a) || x.id === a); f ? openFile(f.id) : print("err", `open: ${a || "?"}: no such file. Try ls`); },
    cat: (a) => CMDS.open(a),
    invite: () => openFile("readme"),
    events: () => { openFile("events"); evs.forEach((e) => print("out", `  ${e.icon} ${e.short.padEnd(12)} ${e.name.padEnd(9)} ${e.time}`)); },
    story: () => openFile("story"),
    venue: () => { openFile("venue"); print("out", `📍 ${C.venueName}, ${C.venueAddress}`); },
    rsvp: () => openFile("rsvp"),
    photos: () => openFile("gallery"),
    scratch: () => { openFile("scratch"); print("out", "🔒 save-the-date.lock opened. Scratch the foil or press Reveal."); },
    dresscode: () => { openFile("dress"); evs.forEach((e) => print("out", `  .${e.id.padEnd(9)} ${e.colors[0]} ${e.colors[1]}  ${e.dress || ""}`)); },
    team: () => { openFile("team"); print("out", "⚙ team.config: bride | groom | both. Pick one and download your badge."); },
    tags: () => { openFile("tags"); C.lovetags.forEach((t) => print("out", `  ${t.tag}`)); },
    countdown: () => { const t = new Date(C.weddingStart) - Date.now(); print("ok", `⏱ ${Math.max(0, Math.floor(t / 864e5))} days until v1.0.0 ships`); },
    whoami: () => print("out", "guest  (permissions: eat, dance, bless 🙏)"),
    date: () => print("out", new Date().toString() + "\nwedding: " + C.dateText),
    clear: () => { $("#term-out").innerHTML = ""; },
    sudo: (a) => { if (/dance|shaadi|bhangra/.test(a)) { FX.confetti(); print("ok", "[sudo] permission granted. 🥁 Dhol started. Balle balle! 💃🕺"); } else print("err", "sudo: only `sudo dance` is allowed at weddings"); },
    git: (a) => { if (/^log/.test(a)) return openFile("story"); if (/^status/.test(a)) return print("out", "On branch forever\nYour heart is up to date with 'origin/shruti'.\nnothing to commit, working tree clean ❤"); print("err", `git: '${a}' is not a wedding command. Try git log`); },
    npm: () => print("ok", "✔ wedding already built. Run `rsvp` to deploy yourself to the guest list."),
    exit: () => print("out", "There is no exit from this relationship 😄"),
    vim: () => print("out", "Even we can't exit vim. Use rsvp instead.")
  };
  function wireTerminal() {
    const inp = $("#term-in"); let hi = 0;
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const raw = inp.value.trim(); inp.value = ""; if (!raw) return;
        HIST.push(raw); hi = HIST.length;
        print("cmd", `<span class="b-ps">➜ forever</span> ${esc(raw)}`, true);
        const [c, ...rest] = raw.split(/\s+/);
        (CMDS[c.toLowerCase()] || (() => print("err", `command not found: ${c}. Type help`)))(rest.join(" "));
      } else if (e.key === "ArrowUp") { hi = Math.max(0, hi - 1); inp.value = HIST[hi] || ""; e.preventDefault(); }
      else if (e.key === "ArrowDown") { hi = Math.min(HIST.length, hi + 1); inp.value = HIST[hi] || ""; e.preventDefault(); }
    });
    $("#term-body").addEventListener("click", () => inp.focus());
  }

  boot();
})();
