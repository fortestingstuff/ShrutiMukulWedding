/* SHAADICHAT: a messenger-app style wedding invite.
 * Chat list with stories -> group threads that play a scripted conversation
 * (typing dots, ticks, reactions, voice note, photos, event + venue cards)
 * -> "Are you coming?" poll opens the shared RSVP form in a bottom sheet.
 * Fictional app. Original icons only.
 */
(function () {
  "use strict";
  const C = window.CONFIG, FX = window.MSFx, R = FX.reduce;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Escape, then allow *bold* in script copy.
  const fmt = (s) => esc(s).replace(/\*([^*]+)\*/g, "<b>$1</b>");
  const photo = (id, sm) => `photos/${id}${sm ? "-sm" : ""}.jpg`;
  const altFor = (id) => (C.gallery.find((g) => g.id === id) || {}).alt || `${C.groom} and ${C.bride} together`;
  const app = $("#sc-app");
  const ME = "You";
  const G = C.groom, B = C.bride, COUPLE = `${G} & ${B}`;
  const cal = FX.calendarLinks(C);
  const venueQ = encodeURIComponent(C.venueName + ", " + C.venueAddress);
  const allEvents = C.events.flatMap((d) => d.items.map((e) => Object.assign({ day: d.day, short: d.short }, e)));

  // ---------- Timer groups (each cleared when its view is replaced) ----------
  function Timers() {
    const s = new Set();
    return {
      after(ms, fn) { const id = setTimeout(() => { s.delete(id); fn(); }, ms); s.add(id); return id; },
      clear() { s.forEach(clearTimeout); s.clear(); }
    };
  }
  const tThread = Timers(), tSheet = Timers();
  let cdTimer = 0;

  // ---------- Original icons ----------
  const I = {
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    send: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 16-2.5-6.5z" fill="currentColor"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="currentColor"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6l-1 6 3 3v2h-4v6l-1 1-1-1v-6H7v-2l3-3z" fill="currentColor"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-play" d="M8 5v14l11-7z" fill="currentColor"/><g class="i-pause" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></g></svg>',
    fast: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6l8 6-8 6zM12 6l8 6-8 6z" fill="currentColor"/></svg>',
    cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 10h16M9 3v4M15 3v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6-5.3-6-11a6 6 0 0 1 12 0c0 5.7-6 11-6 11z" fill="currentColor"/><circle cx="12" cy="10" r="2.3" fill="#fff"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="11" width="12" height="9" rx="2" fill="currentColor"/><path d="M9 11V8a3 3 0 0 1 6 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    mega: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 20h6l16-9v26l-16-9h-6a3 3 0 0 1-3-3v-2a3 3 0 0 1 3-3z" fill="#fff"/><path d="M16 29l3 9h5l-3-9z" fill="#ffd38a"/><path d="M37 18c3 3 3 9 0 12" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
    peaks: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 38l12-16 6 8 8-14 14 22z" fill="#fff"/><path d="M27 21l3-5 3 5-3-1z" fill="#cfe9f3"/><circle cx="36" cy="12" r="4" fill="#ffd38a"/></svg>',
    dhol: '<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="14" cy="24" rx="5" ry="11" fill="#ffd38a"/><path d="M14 13h20v22H14z" fill="#fff"/><ellipse cx="34" cy="24" rx="5" ry="11" fill="#ffe7b8"/><path d="M16 15l4 18 4-18 4 18 4-18" stroke="#c2185b" stroke-width="2" fill="none" stroke-linejoin="round"/><path d="M8 8l8 6M40 8l-6 6" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>',
    laddoo: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 32h32l-4 8H12z" fill="#fff"/><circle cx="17" cy="26" r="7" fill="#ffd38a"/><circle cx="31" cy="26" r="7" fill="#ffc15a"/><circle cx="24" cy="18" r="7" fill="#ffe7b8"/><g fill="#c2185b"><circle cx="15" cy="24" r="1"/><circle cx="30" cy="28" r="1"/><circle cx="25" cy="16" r="1"/></g></svg>'
  };
  const ticks = '<svg class="sc-tk" viewBox="0 0 18 12" aria-hidden="true"><path class="t1" d="M1 6.5l3 3L9.5 2.5"/><path class="t2" d="M6.8 9.2l.3.3L15.5 2.5"/></svg>';

  const PAL = ["#b0124a", "#1f7a6d", "#7a3fb0", "#c25b00", "#2364aa", "#8a5a00", "#a12a7a", "#2e7d32"];
  function colorOf(name, th) {
    const i = th.members.indexOf(name);
    return PAL[(i < 0 ? name.length : i) % PAL.length];
  }

  // ---------- Scripts ----------
  function mainScript() {
    const quips = [
      "And you still owe me that biryani from the first week 😤",
      "Best doubles partner, on court and off it 🏸🚴",
      "Even the Seattle rain could not dampen this ☔❤️",
      "Mummy-Papa were happier than us 😂🙏"
    ];
    const s = [
      { type: "sys", text: "🔒 Messages here are sealed with love. Only family and friends can read them." },
      { type: "sys", text: `${G} created the group “${COUPLE}” and added you` },
      { type: "day", text: "Today" },
      { from: G, text: "Namaste ji 🙏 Welcome to our little corner of ShaadiChat!" },
      { from: B, text: "We have some news… 🙈" },
      { from: G, text: `We're getting married! 💍 *${C.dateText}*`, burst: "💍", react: ["❤️", 9] },
      { from: ME, text: "Congratulations!! 🎉🎉 Finally!" },
      { from: B, text: "Thank you! 🥹 Let us tell you how it all started…", react: ["🥹", 4] }
    ];
    C.story.forEach((st, i) => {
      const a = i % 2 ? B : G, o = i % 2 ? G : B;
      s.push({ type: "day", text: `${st.season} · ${st.place}` });
      s.push({ from: a, type: "photo", id: st.photo, caption: st.title });
      s.push({ from: a, text: st.text });
      s.push({ from: o, text: quips[i % quips.length], react: i % 2 ? ["😂", 6] : ["❤️", 3] });
    });
    s.push({ type: "day", text: "Save the dates" });
    s.push({ from: G, text: `Now the important part 👇 ${C.events.length} days, ${allEvents.length} celebrations:` });
    allEvents.forEach((ev, i) => s.push({ from: i % 2 ? B : G, type: "event", ev, fast: true }));
    s.push({ from: B, text: "📍 And here's where the magic happens:" });
    s.push({ from: B, type: "venue" });
    s.push({ from: G, type: "voice", dur: "0:18", transcript: `Hello ji! ${B} and I would love to see you at ${C.venueName}. Come hungry, come ready to dance! 💃🕺` });
    s.push({ from: B, text: `Kindly reply by *${C.rsvpBy}* 🙏`, react: ["🙏", 7] });
    s.push({ from: G, type: "poll" });
    s.push({ from: B, text: "Tap an answer above to RSVP 👆 It takes 30 seconds.", burst: "💌" });
    return s;
  }

  function groomFamScript() {
    return [
      { type: "day", text: "Today" },
      { from: "Chachu ji", text: "Sat Sri Akal ji sabnu 🙏" },
      { from: "Bua ji", text: `Mukul de viah di tareek pakki ho gayi! *${C.dateText}* 🥳`, burst: "🥳", react: ["❤️", 14] },
      { from: "Dadi ji", type: "voice", dur: "0:09", transcript: "Jeonde raho puttar. Rabb tuhanu hamesha khush rakhe 🙏" },
      { from: "Pinky didi", text: "Sangeet ch Bhangra di lead main hi karungi 💃 koi shak?", react: ["🔥", 6] },
      { from: "Chachu ji", text: "Dhol wala book ho gaya. Baraat ch saare nachange, no excuses 🥁", burst: "🥁" },
      { from: "Bua ji", type: "photo", id: "6845", caption: "Roka di yaad ❤️" },
      { from: "Dadi ji", text: `${B} nu mera bahut saara pyaar 🌸` },
      { from: G, text: "Thank you sabnu ❤️ Bas aap sab time te pahunch jaana!", react: ["😂", 5] },
      { from: "Chachu ji", text: "Patiala shahi swagat ready hai ji 😄👑" }
    ];
  }

  function brideFamScript() {
    return [
      { type: "day", text: "Today" },
      { from: "Taau ji", text: "Ram Ram sabne 🙏" },
      { from: "Mausi", text: "Mhari Shruti ka byah! Ghani khushi hori se 🥹💐", burst: "💐", react: ["❤️", 12] },
      { from: "Chhoti", text: "Mehndi mein sabse lambi mehndi meri hogi 🌿 bata diya" },
      { from: "Mummy", text: "Laddoo kitne banne? 500? 1000? 😅" },
      { from: "Taau ji", text: "Thode jyada bana liyo, baraat Punjab te aari se 😂", react: ["😂", 9] },
      { from: B, text: "Mummy relax 😂 sab ho jaayega" },
      { from: "Mausi", type: "photo", id: "6884", caption: "Roka mein kitni sundar laagi 😍" },
      { from: "Chhoti", text: "Jija ji ko badminton mein harana hai pehle 🏸😎", react: ["🏸", 4] },
      { from: "Mummy", text: `Sab log ${C.events[0] ? C.events[0].short : ""} subah tak pahunch jaana 🙏` }
    ];
  }

  function seattleScript() {
    const dress = allEvents.map((e) => `${e.name}: ${e.dress}`).join(" · ");
    const tr = C.travel;
    return [
      { type: "day", text: "Yesterday" },
      { from: "Priya", text: "PTO request submitted ✅ February is BLOCKED" },
      { from: "Kevin", text: "My first Indian wedding!! What do I wear?? 👀" },
      { from: G, text: `Each event has a colour 🎨 ${dress}` , react: ["🙌", 3] },
      { from: "Arjun", text: tr[0] ? `Flying SEA → DEL. ${tr[0].text}` : "Flights booked ✈️" },
      { from: "Priya", text: tr[2] ? `PSA 📣 ${tr[2].text}` : "Check your visa early!" },
      { from: "Kevin", text: "Learning bhangra from videos every night 🕺 the neighbours are concerned", burst: "🕺", react: ["😂", 5] },
      { from: ME, text: "Count me in for the sangeet dance practice 💃" },
      { from: "Arjun", text: `Gaming night after the wedding? ${G} still owes us a rematch 🎮` },
      { from: G, text: "Deal. Winner gets the last gulab jamun 😄" }
    ];
  }

  function updatesScript() {
    const s = [
      { type: "sys", text: `📢 Broadcast channel. Only ${COUPLE} can post here.` },
      { type: "day", text: "This week" },
      { from: COUPLE, text: `🗓 Save the date: *${C.dateText}* at *${C.venueName}*` },
      { from: COUPLE, text: `✉️ Please RSVP by *${C.rsvpBy}* in our group poll` }
    ];
    C.travel.forEach((t) => s.push({ from: COUPLE, text: `${t.icon} *${t.title}*: ${t.text}` }));
    s.push({ from: COUPLE, type: "venue" });
    s.push({ from: COUPLE, type: "tags" });
    return s;
  }

  const THREADS = [
    { id: "main", name: COUPLE, av: "logo", members: [G, B, ME], unread: 14, time: "7:45 PM", pinned: true,
      items: mainScript(), countdown: true, replyFrom: [G, B],
      replies: ["Aww thank you ji! 🥹", "Can't wait to see you there! 💃", "Dhanyavaad! Bas aap aa jaana 🙏", "Sending you so much love ❤️"] },
    { id: "groomfam", name: "Mukul's Family", av: "dhol", members: ["Chachu ji", "Bua ji", "Dadi ji", "Pinky didi", G, ME], unread: 38, time: "7:31 PM",
      items: groomFamScript(), replyFrom: ["Bua ji", "Chachu ji", "Pinky didi"],
      replies: ["Balle balle! 🕺", "Jeonde raho ji 🙏", "Bilkul sahi gall 😄"] },
    { id: "bridefam", name: "Shruti's Family", av: "laddoo", members: ["Taau ji", "Mausi", "Chhoti", "Mummy", B, ME], unread: 54, time: "7:18 PM",
      items: brideFamScript(), replyFrom: ["Mausi", "Chhoti", "Taau ji"],
      replies: ["Ghana badhiya! 😄", "Ram Ram ji 🙏", "Aaja fer, laddoo tayaar se 😋"] },
    { id: "seattle", name: "Seattle Squad", av: "peaks", members: ["Priya", "Kevin", "Arjun", G, ME], unread: 7, time: "Yesterday",
      items: seattleScript(), replyFrom: ["Priya", "Kevin", "Arjun"],
      replies: ["💯", "Haha yesss 🙌", "Adding this to the trip doc ✈️"] },
    { id: "updates", name: "Wedding Updates", av: "mega", members: [COUPLE], unread: 3, time: "Mon", broadcast: true,
      items: updatesScript() }
  ];
  THREADS.forEach((t) => { t.done = 0; t.played = false; t.lastFrom = null; t.min = 0; });

  const STORIES = [
    { name: "Us", photos: ["6979", "6987", "6965"], cap: ["Moonlight promises 🌙", "Smiles on repeat", "Haath mein haath 🤝"] },
    { name: "Roka", photos: ["6820", "6845", "6884", "6955"], cap: ["The roka 🙏", "Tilak and blessings", "Red chunni moment ❤️", "Roses for the occasion 🌹"] },
    { name: "Moon", photos: ["6977", "6989", "6962"], cap: ["Under a giant moon", "Full-length filmy pose 🎬", "Hands together"] },
    { name: "Garden", photos: ["6993", "6995", "6971", "6972"], cap: ["Garden archway", "Evening stroll 🌿", "That look 🥹", "Friends to forever"] },
    { name: "Family", photos: ["6944", "6969", "6983", "6986"], cap: ["Our little VIP guest 🧒", "Balloons and blessings 🎈", "Ready for the shaadi", "See you in February!"] }
  ];
  STORIES.forEach((s) => { s.seen = false; });

  function preview(it) {
    if (!it) return "";
    const who = it.from === COUPLE ? "" : it.from && it.from !== ME ? it.from.split(" ")[0] + ": " : it.from === ME ? "You: " : "";
    const body = { photo: "📷 " + (it.caption || "Photo"), voice: "🎤 Voice message (" + it.dur + ")", event: "🗓 " + (it.ev && it.ev.name), venue: "📍 " + C.venueName, poll: "📊 Are you coming?", tags: "📌 Our lovetags" }[it.type] || (it.text || "").replace(/\*/g, "");
    return who + body;
  }

  // ---------- Avatars ----------
  function avatar(kind, cls) {
    if (kind === "logo") return `<span class="sc-av sc-av-logo ${cls || ""}" aria-hidden="true">${window.MSLogo({ labels: false, animate: false })}</span>`;
    return `<span class="sc-av sc-av-${kind} ${cls || ""}" aria-hidden="true">${I[kind] || ""}</span>`;
  }

  // ---------- Desktop side panel ----------
  function renderSide() {
    $("#sc-side").innerHTML = `
      <p class="sc-brand"><span class="sc-brand-ic" aria-hidden="true">${I.heart}</span>ShaadiChat</p>
      <h1><span>${esc(G)}</span> <i>&amp;</i> <span>${esc(B)}</span><small>added you to a group</small></h1>
      <p class="sc-side-sub">${esc(C.dateText)} · ${esc(C.venueName)}</p>
      <ul class="sc-tips">
        <li><b>Tap a chat</b> and watch the family type in real time.</li>
        <li><b>Stories</b> at the top hold our photos. Hold to pause.</li>
        <li><b>Vote in the poll</b> to RSVP. In a hurry? Press <b>Show all</b>.</li>
      </ul>
      <p class="sc-side-tags">${C.lovetags.map((t) => `<span>${esc(t.tag)}</span>`).join("")}</p>`;
  }

  // ---------- Shell ----------
  function renderShell() {
    app.innerHTML = `
      <section class="sc-screen sc-list" id="sc-list" aria-labelledby="sc-list-h">
        <div class="sc-appbar">
          <h2 id="sc-list-h" class="sc-wordmark"><span class="sc-brand-ic" aria-hidden="true">${I.heart}</span>ShaadiChat</h2>
          <span class="sc-online" aria-hidden="true">● 247 rishtedaar online</span>
        </div>
        <div class="sc-search">${I.search}<label class="sr-only" for="sc-q">Search chats</label>
          <input id="sc-q" type="search" placeholder="Search chats" autocomplete="off"></div>
        <div class="sc-scroll">
          <h3 class="sr-only">Stories</h3>
          <ul class="sc-stories">${STORIES.map((s, i) => `<li><button class="sc-story-btn" data-story="${i}" aria-label="View story: ${esc(s.name)}, ${s.photos.length} photos">
            <span class="sc-ring"><img src="${photo(s.photos[0], true)}" alt=""></span><span class="sc-story-n">${esc(s.name)}</span></button></li>`).join("")}</ul>
          <h3 class="sr-only">Chats</h3>
          <ul class="sc-chats" id="sc-chats"></ul>
          <p class="sc-empty" id="sc-empty" hidden>No chats match. Try “family”.</p>
          <footer class="sc-foot">
            <p>${I.lock}Sealed with love by ${esc(G)} &amp; ${esc(B)} · ${esc(C.lovetags[0] ? C.lovetags[0].tag : "")}</p>
            <p class="sc-small">A fan-made parody for our wedding. Not affiliated with any brand.</p>
          </footer>
        </div>
      </section>
      <section class="sc-screen sc-thread" id="sc-thread" aria-labelledby="sc-th-name" inert></section>
      <div class="sc-dlg-wrap" id="sc-dlg"></div>
      <p class="sr-only" aria-live="polite" id="sc-announce"></p>`;
    renderList();
    $("#sc-q").addEventListener("input", renderList);
    $$(".sc-story-btn").forEach((b) => b.addEventListener("click", () => openStory(+b.dataset.story, b)));
  }

  function renderList() {
    const q = ($("#sc-q").value || "").trim().toLowerCase();
    const list = THREADS.filter((t) => !q || t.name.toLowerCase().includes(q) || (q === "family" && /parivaar|family/i.test(t.name)));
    $("#sc-chats").innerHTML = list.map((t) => {
      const last = t.items[t.items.length - 1];
      return `<li><button class="sc-chat" data-thread="${t.id}">
        ${avatar(t.av)}
        <span class="sc-chat-main">
          <span class="sc-chat-top"><b class="sc-chat-n">${esc(t.name)}</b><span class="sc-chat-t ${t.unread ? "hot" : ""}">${esc(t.time)}</span></span>
          <span class="sc-chat-bot"><span class="sc-chat-p">${esc(preview(last))}</span>
          ${t.pinned ? `<span class="sc-pin" title="Pinned">${I.pin}<span class="sr-only">Pinned.</span></span>` : ""}
          ${t.unread ? `<span class="sc-badge">${t.unread}<span class="sr-only"> unread messages</span></span>` : ""}</span>
        </span></button></li>`;
    }).join("");
    $("#sc-empty").hidden = list.length > 0;
    $$(".sc-chat").forEach((b) => b.addEventListener("click", () => openThread(b.dataset.thread)));
  }

  // ---------- Thread ----------
  let cur = null;

  function openThread(id, opts) {
    const th = THREADS.find((t) => t.id === id);
    if (!th) return;
    closeThreadTimers();
    cur = th; th.unread = 0;
    const el = $("#sc-thread");
    const members = th.members.map((m) => (m === ME ? "You" : m)).join(", ");
    el.innerHTML = `
      <header class="sc-th-head">
        <button class="sc-ib sc-back" aria-label="Back to chats">${I.back}</button>
        ${avatar(th.av, "sm")}
        <div class="sc-th-info"><h2 id="sc-th-name" tabindex="-1">${esc(th.name)}</h2>
          <p class="sc-th-sub" id="sc-th-sub">${esc(th.broadcast ? "Broadcast · " + members : members)}</p></div>
        <button class="sc-showall" id="sc-showall">${I.fast}<span>Show all</span></button>
      </header>
      ${th.id === "main" ? `<button class="sc-pinned" id="sc-pinned" aria-describedby="sc-pin-why">
        <span class="sc-pin-ic">${I.pin}</span><span class="sc-pin-txt"><b id="sc-pin-tag"></b><span id="sc-pin-why" aria-live="polite"></span></span>
        <span class="sc-pin-dots" aria-hidden="true">${C.lovetags.map(() => "<i></i>").join("")}</span></button>` : ""}
      <div class="sc-wall">
        <div class="sc-log" id="sc-log" role="log" aria-live="polite" aria-relevant="additions" aria-label="Messages in ${esc(th.name)}" tabindex="0"></div>
        <div class="sc-bursts" id="sc-bursts" aria-hidden="true"></div>
      </div>
      ${th.broadcast ? `<p class="sc-ro">${I.lock} Only ${esc(COUPLE)} can send messages</p>` : `
      <form class="sc-compose" id="sc-compose">
        <button type="button" class="sc-ib sc-love" id="sc-love" aria-label="Send a burst of hearts">${I.heart}</button>
        <label class="sr-only" for="sc-msg">Type a message</label>
        <input id="sc-msg" maxlength="200" autocomplete="off" placeholder="Message (stays on your phone)">
        <button class="sc-ib sc-send" aria-label="Send message">${I.send}</button>
      </form>`}`;
    $("#sc-list").setAttribute("inert", "");
    el.removeAttribute("inert");
    app.classList.add("in-thread");
    el.querySelector(".sc-back").addEventListener("click", closeThread);
    $("#sc-showall").addEventListener("click", () => { showAll(); $("#sc-log").focus(); });
    const log = $("#sc-log");
    log.addEventListener("click", onLogClick);
    if (!th.broadcast) {
      $("#sc-compose").addEventListener("submit", onCompose);
      $("#sc-love").addEventListener("click", () => burst("❤️", 14));
    }
    if (th.id === "main") setupPinned();
    if (th.countdown) {
      cdTimer = FX.countdown(C.weddingStart, (t) => {
        th.cd = `⏳ ${t.d}d ${String(t.h).padStart(2, "0")}h ${String(t.m).padStart(2, "0")}m ${String(t.s).padStart(2, "0")}s to the phere`;
        if (!th.typing) setSub(th.cd);
      });
    }
    // Render what was already seen, then continue the script.
    th.lastFrom = null;
    const instant = th.played || R || (opts && opts.all);
    const upto = instant ? th.items.length : th.done;
    for (let i = 0; i < upto; i++) render(th, th.items[i], true);
    th.done = upto;
    if (th.done >= th.items.length) finish(th); else tThread.after(500, () => step(th));
    scrollDown(true);
    $("#sc-th-name").focus();
  }

  function closeThreadTimers() { tThread.clear(); clearInterval(cdTimer); cdTimer = 0; if (cur) cur.typing = null; }

  function closeThread() {
    if (!cur) return;
    const id = cur.id;
    closeThreadTimers();
    cur = null;
    app.classList.remove("in-thread");
    $("#sc-thread").setAttribute("inert", "");
    $("#sc-list").removeAttribute("inert");
    renderList();
    const b = $(`.sc-chat[data-thread="${id}"]`);
    if (b) b.focus();
  }

  function setSub(text) { const s = $("#sc-th-sub"); if (s) s.textContent = text; }
  function defaultSub(th) { return th.cd || th.members.map((m) => (m === ME ? "You" : m)).join(", "); }

  function step(th) {
    if (th !== cur) return;
    if (th.done >= th.items.length) return finish(th);
    const it = th.items[th.done];
    const typed = it.from && it.from !== ME && !th.broadcast;
    if (!typed) {
      render(th, it, false); th.done++; scrollDown();
      return tThread.after(it.type === "day" || it.type === "sys" ? 450 : 900, () => step(th));
    }
    const len = it.text ? it.text.length : 40;
    const wait = it.fast ? 650 : Math.min(2000, 700 + len * 16);
    showTyping(th, it.from);
    tThread.after(wait, () => {
      hideTyping(th);
      render(th, it, false); th.done++; scrollDown();
      tThread.after(it.fast ? 250 : 550, () => step(th));
    });
  }

  function finish(th) {
    th.played = true;
    const b = $("#sc-showall"); if (b) b.hidden = true;
  }

  function showAll() {
    const th = cur; if (!th) return;
    tThread.clear(); hideTyping(th);
    $$(".sc-tk-wrap", $("#sc-log")).forEach((w) => { w.dataset.s = "read"; w.setAttribute("aria-label", "Read"); });
    $$(".sc-react[data-pending]", $("#sc-log")).forEach((r) => { r.removeAttribute("data-pending"); r.hidden = false; });
    const frag = [];
    while (th.done < th.items.length) { frag.push(th.items[th.done]); th.done++; }
    frag.forEach((it) => render(th, it, true));
    finish(th);
    announce("All messages shown.");
    scrollDown(true);
  }

  function showTyping(th, who) {
    th.typing = who;
    setSub(`${who} is typing…`);
    const log = $("#sc-log");
    const row = document.createElement("div");
    row.className = "sc-row in sc-typing-row";
    row.setAttribute("aria-hidden", "true");
    row.innerHTML = `<div class="sc-msg sc-typing"><span class="sc-from" style="color:${colorOf(who, th)}">${esc(who)}</span><span class="sc-dots"><i></i><i></i><i></i></span></div>`;
    log.appendChild(row);
    scrollDown();
  }
  function hideTyping(th) {
    th.typing = null;
    $$(".sc-typing-row").forEach((r) => r.remove());
    setSub(defaultSub(th));
  }

  function stamp(th) {
    th.min = (th.min || 0) + 1;
    const base = { main: 19 * 60 + 2, groomfam: 18 * 60 + 40, bridefam: 18 * 60 + 30, seattle: 21 * 60 + 5, updates: 10 * 60 }[th.id] || 600;
    const m = base + th.min;
    const h = Math.floor(m / 60) % 24, mm = m % 60;
    return `${(h % 12) || 12}:${String(mm).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
  }

  function bodyFor(it, th) {
    switch (it.type) {
      case "photo":
        return `<button class="sc-photo" data-photo="${esc(it.id)}" data-cap="${esc(it.caption || "")}" aria-label="Open photo: ${esc(altFor(it.id))}">
          <img src="${photo(it.id, true)}" alt="${esc(altFor(it.id))}" loading="lazy"></button>
          ${it.caption ? `<p class="sc-cap">${fmt(it.caption)}</p>` : ""}`;
      case "voice": {
        const bars = Array.from({ length: 28 }, (_, i) => 5 + Math.round(Math.abs(Math.sin(i * 1.7 + it.dur.length) * 15) + (i % 3) * 3));
        return `<div class="sc-voice" style="--dur:${parseInt(it.dur.split(":")[1], 10) || 10}s">
          <button class="sc-play" aria-pressed="false" aria-label="Play voice note animation (no sound, transcript below)">${I.play}</button>
          <span class="sc-wave" aria-hidden="true">${bars.map((h, i) => `<i style="--h:${h}px;--i:${i}"></i>`).join("")}<span class="sc-wave-fill"></span></span>
          <span class="sc-vdur">${esc(it.dur)}</span></div>
          <p class="sc-transcript"><span class="sr-only">Transcript: </span>“${esc(it.transcript)}”</p>`;
      }
      case "event": {
        const e = it.ev;
        return `<article class="sc-ev" style="--a:${esc(e.colors[0])};--b:${esc(e.colors[1])}" aria-label="${esc(e.name)} invitation">
          <div class="sc-ev-top"><span class="sc-ev-ic" aria-hidden="true">${esc(e.icon)}</span>
            <div><h3>${esc(e.name)}</h3><span lang="hi">${esc(e.hindi)}</span></div></div>
          <dl class="sc-ev-dl"><div><dt>When</dt><dd>${esc(e.day)}<br>${esc(e.time)}</dd></div><div><dt>Dress</dt><dd>${esc(e.dress)}</dd></div></dl>
          <p class="sc-ev-note">${esc(e.note)}</p>
          <div class="sc-ev-act">${I.cal}<span class="sr-only">Add to calendar:</span>
            <a class="sc-chip" href="${esc(cal.google)}" target="_blank" rel="noopener">Google Calendar</a>
            <button class="sc-chip" data-ics>Apple / Outlook</button></div></article>`;
      }
      case "venue":
        return `<a class="sc-venue" href="https://www.google.com/maps/search/?api=1&amp;query=${venueQ}" target="_blank" rel="noopener" aria-label="Open ${esc(C.venueName)} in Google Maps">
          <svg class="sc-map" viewBox="0 0 300 120" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
            <rect width="300" height="120" fill="#efe6d8"/><path d="M0 92 C60 80 120 96 300 60" stroke="#fff" stroke-width="14" fill="none"/>
            <path d="M0 92 C60 80 120 96 300 60" stroke="#f3c56b" stroke-width="3" fill="none" stroke-dasharray="10 8"/>
            <path d="M40 0 L90 120 M210 0 L180 120" stroke="#fff" stroke-width="6"/><rect x="100" y="12" width="60" height="34" rx="6" fill="#cfe3c4"/>
            <rect x="222" y="78" width="54" height="30" rx="6" fill="#cfe3c4"/><circle cx="20" cy="30" r="14" fill="#bcd9ef"/>
            <g class="sc-mpin"><path d="M150 72 s-16-14-16-27 a16 16 0 0 1 32 0 c0 13-16 27-16 27z" fill="#b0124a"/><circle cx="150" cy="45" r="6" fill="#fff"/></g>
            <text x="248" y="70" font-size="9" fill="#7a6a5a" font-family="sans-serif">NH-48</text></svg>
          <span class="sc-venue-t"><b>${esc(C.venueName)}</b><span>${esc(C.venueAddress)}</span><em>${I.map} Open in Google Maps</em></span></a>
          <a class="sc-chip sc-dir" href="https://www.google.com/maps/dir/?api=1&amp;destination=${venueQ}" target="_blank" rel="noopener">Get directions →</a>`;
      case "poll": {
        const opts = [["Haan ji, pakka aa rahe hain! 🎉", 71], ["Koshish karenge 🤞", 18], ["Sending blessings from afar 🙏", 11]];
        const voted = state.vote;
        return `<div class="sc-poll" role="group" aria-labelledby="sc-poll-q">
          <p class="sc-poll-q" id="sc-poll-q"><b>📊 Are you coming?</b></p><p class="sc-poll-hint">${voted != null ? "You voted. Thank you!" : "Select one to RSVP"}</p>
          ${opts.map((o, i) => `<button class="sc-opt ${voted === i ? "on" : ""}" data-opt="${i}" aria-pressed="${voted === i}">
            <span class="sc-opt-c" aria-hidden="true"></span><span class="sc-opt-l">${esc(o[0])}</span><span class="sc-opt-n">${o[1]}%</span>
            <span class="sc-opt-bar" style="--p:${o[1]}%" aria-hidden="true"></span></button>`).join("")}
          <p class="sc-poll-foot">142 votes from both families</p></div>`;
      }
      case "tags":
        return `<p><b>📌 Our lovetags</b> (use them on every photo!)</p><ul class="sc-tags">${C.lovetags.map((t) => `<li><b>${esc(t.tag)}</b><span>${esc(t.why)}</span></li>`).join("")}</ul>`;
      default:
        return `<p class="sc-txt">${fmt(it.text)}</p>`;
    }
  }

  function render(th, it, instant) {
    const log = $("#sc-log");
    if (!log) return;
    const row = document.createElement("div");
    if (it.type === "day" || it.type === "sys") {
      row.className = "sc-row sc-" + it.type;
      row.innerHTML = `<span>${fmt(it.text)}</span>`;
      th.lastFrom = null;
    } else {
      const out = it.from === ME;
      const cont = th.lastFrom === it.from;
      th.lastFrom = it.from;
      const wide = /event|venue|poll|photo|tags/.test(it.type || "") ? " wide" : "";
      row.className = `sc-row ${out ? "out" : "in"}${cont ? " cont" : ""}${wide}`;
      const t = it.t || (it.t = stamp(th));
      const showName = !out && !cont && th.members.length > 2 && !th.broadcast;
      row.innerHTML = `<div class="sc-msg sc-k-${it.type || "text"}">
        ${showName ? `<span class="sc-from" style="color:${colorOf(it.from, th)}">${esc(it.from)}</span>` : `<span class="sr-only">${esc(out ? "You" : it.from)}:</span>`}
        ${bodyFor(it, th)}
        <span class="sc-meta"><time>${esc(t)}</time>${out ? `<span class="sc-tk-wrap" data-s="${instant ? "read" : "sent"}" role="img" aria-label="${instant ? "Read" : "Sent"}">${ticks}</span>` : ""}</span>
      </div>${it.react ? `<span class="sc-react" role="img" aria-label="Reactions: ${esc(it.react[0])} ${it.react[1]}" ${instant ? "" : "hidden data-pending"}>${esc(it.react[0])} <b>${it.react[1]}</b></span>` : ""}`;
    }
    if (!instant && !R) row.classList.add("pop");
    log.appendChild(row);
    if (instant) return;
    const tk = row.querySelector(".sc-tk-wrap");
    if (tk) {
      tThread.after(600, () => { tk.dataset.s = "delivered"; tk.setAttribute("aria-label", "Delivered"); });
      tThread.after(1600, () => { tk.dataset.s = "read"; tk.setAttribute("aria-label", "Read"); });
    }
    const rc = row.querySelector(".sc-react[data-pending]");
    if (rc) tThread.after(900, () => { rc.hidden = false; rc.removeAttribute("data-pending"); rc.classList.add("pop"); });
    if (it.burst) burst(it.burst, 10);
  }

  function scrollDown(instant) {
    const log = $("#sc-log");
    if (!log) return;
    log.scrollTo({ top: log.scrollHeight, behavior: instant || R ? "auto" : "smooth" });
  }

  function burst(emoji, n) {
    if (R) return;
    const box = $("#sc-bursts");
    if (!box) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      s.textContent = emoji;
      s.style.cssText = `left:${10 + Math.random() * 80}%;--dx:${(Math.random() - .5) * 120}px;--r:${(Math.random() - .5) * 80}deg;animation-delay:${Math.random() * .35}s;font-size:${18 + Math.random() * 18}px`;
      s.addEventListener("animationend", () => s.remove());
      box.appendChild(s);
    }
  }

  function announce(t) { const a = $("#sc-announce"); if (a) { a.textContent = ""; a.textContent = t; } }

  // ---------- Pinned lovetags ----------
  let pinIdx = 0;
  function setupPinned() {
    const show = () => {
      const t = C.lovetags[pinIdx];
      if (!t) return;
      $("#sc-pin-tag").textContent = t.tag;
      $("#sc-pin-why").textContent = t.why;
      $$("#sc-pinned .sc-pin-dots i").forEach((d, i) => d.classList.toggle("on", i === pinIdx));
      $("#sc-pinned").setAttribute("aria-label", `Pinned lovetag ${pinIdx + 1} of ${C.lovetags.length}: ${t.tag}. Press for the next one.`);
    };
    show();
    $("#sc-pinned").addEventListener("click", () => {
      pinIdx = (pinIdx + 1) % C.lovetags.length; show();
      const p = $("#sc-pinned"); p.classList.remove("flip"); void p.offsetWidth; p.classList.add("flip");
    });
  }

  // ---------- Log interactions ----------
  function onLogClick(e) {
    const ph = e.target.closest("[data-photo]");
    if (ph) return openLightbox(ph.dataset.photo, ph.dataset.cap, ph);
    if (e.target.closest("[data-ics]")) return cal.ics();
    const opt = e.target.closest(".sc-opt");
    if (opt) return openRsvp(+opt.dataset.opt, opt);
    const pl = e.target.closest(".sc-play");
    if (pl) {
      const v = pl.closest(".sc-voice");
      const on = !v.classList.contains("playing");
      v.classList.toggle("playing", on);
      pl.setAttribute("aria-pressed", String(on));
      if (on) {
        const f = v.querySelector(".sc-wave-fill");
        f.style.animation = "none"; void f.offsetWidth; f.style.animation = "";
        f.onanimationend = null;
        f.addEventListener("animationend", () => { v.classList.remove("playing"); pl.setAttribute("aria-pressed", "false"); }, { once: true });
      }
    }
  }

  const state = { vote: null, rsvpName: "" };

  function onCompose(e) {
    e.preventDefault();
    const th = cur, inp = $("#sc-msg");
    const text = inp.value.trim().slice(0, 200);
    if (!th || !text) return;
    inp.value = "";
    if (!th.played) showAll();
    pushMsg(th, { from: ME, text });
    const who = th.replyFrom[(Math.random() * th.replyFrom.length) | 0];
    const reply = th.replies[(Math.random() * th.replies.length) | 0];
    tThread.after(1200, () => {
      if (cur !== th) return;
      showTyping(th, who);
      tThread.after(1400, () => { hideTyping(th); pushMsg(th, { from: who, text: reply }); });
    });
  }

  // Append a new message to a thread and show it if the thread is open.
  function pushMsg(th, it) {
    th.items.push(it);
    if (cur === th) { render(th, it, false); th.done = th.items.length; scrollDown(); }
    th.time = it.t || "now";
  }

  // ---------- Dialog helpers ----------
  let dlg = null;
  function openDialog(html, cls, label, returnTo, onClose) {
    closeDialog(true);
    const wrap = $("#sc-dlg");
    wrap.innerHTML = `<div class="sc-backdrop" data-close></div><div class="sc-dialog ${cls}" role="dialog" aria-modal="true" aria-label="${esc(label)}" tabindex="-1">${html}</div>`;
    wrap.classList.add("open");
    const d = wrap.querySelector(".sc-dialog");
    $("#sc-list").setAttribute("inert", ""); $("#sc-thread").setAttribute("inert", "");
    dlg = { d, returnTo, onClose, key: (e) => {
      if (e.key === "Escape") { e.preventDefault(); closeDialog(); }
      else if (e.key === "Tab") {
        const f = $$('button:not([disabled]), a[href], input:not([tabindex="-1"]), textarea, [tabindex="0"]', d).filter((x) => x.offsetParent !== null);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    } };
    document.addEventListener("keydown", dlg.key);
    wrap.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => closeDialog()));
    return d;
  }
  function closeDialog(silent) {
    if (!dlg) return;
    const { returnTo, onClose, key } = dlg;
    document.removeEventListener("keydown", key);
    dlg = null;
    if (onClose) onClose();
    const wrap = $("#sc-dlg");
    wrap.classList.remove("open"); wrap.innerHTML = "";
    if (cur) $("#sc-thread").removeAttribute("inert"); else $("#sc-list").removeAttribute("inert");
    if (!silent && returnTo && document.contains(returnTo)) returnTo.focus();
  }

  // ---------- Lightbox ----------
  function openLightbox(id, cap, from) {
    const d = openDialog(`<button class="sc-x" data-close aria-label="Close photo">${I.close}</button>
      <figure><img src="${photo(id)}" alt="${esc(altFor(id))}"><figcaption>${esc(cap || altFor(id))}</figcaption></figure>`, "sc-lightbox", "Photo", from);
    d.querySelector(".sc-x").focus();
  }

  // ---------- RSVP bottom sheet ----------
  function openRsvp(opt, from) {
    const d = openDialog(`<span class="sc-grab" aria-hidden="true"></span>
      <div class="sc-sheet-h"><div><h2 id="sc-sheet-t">RSVP · ${esc(COUPLE)}</h2><p>Kindly reply by ${esc(C.rsvpBy)}</p></div>
      <button class="sc-x" data-close aria-label="Close RSVP">${I.close}</button></div>
      <div class="sc-sheet-body" id="sc-rsvp"></div>`, "sc-sheet", "RSVP form", from, () => tSheet.clear());
    const box = d.querySelector("#sc-rsvp");
    window.MSRsvp.mount(box, {
      source: "chat",
      submitLabel: "Send my RSVP ✓✓",
      onSuccess: (yes, name) => {
        state.vote = yes ? (opt === 2 ? 0 : opt) : 2;
        state.rsvpName = name;
        tSheet.after(1400, () => { closeDialog(); afterRsvp(yes, name); });
      }
    });
    const radio = box.querySelector(`input[name="attending"][value="${opt === 2 ? "No" : "Yes"}"]`);
    if (radio) { radio.checked = true; radio.dispatchEvent(new Event("change", { bubbles: true })); }
    const nm = box.querySelector('input[name="name"]');
    if (nm) nm.focus();
  }

  function afterRsvp(yes, name) {
    const th = THREADS[0];
    if (cur !== th) openThread(th.id, { all: true });
    else if (!th.played) showAll();
    // Refresh poll state in place.
    $$(".sc-opt").forEach((o) => { const on = +o.dataset.opt === state.vote; o.classList.toggle("on", on); o.setAttribute("aria-pressed", String(on)); });
    $$(".sc-poll-hint").forEach((h) => { h.textContent = "You voted. Thank you!"; });
    th.items.forEach((it) => { if (it.type === "poll") it.voted = true; });
    pushMsg(th, { from: ME, text: yes ? `✅ RSVP sent: *${name}* is coming! 🎉 See you at the mandap` : `🙏 RSVP sent: *${name}* can't make it, but sends lots of blessings` });
    if (yes) { FX.confetti({ colors: ["#b0124a", "#e2457a", "#f3b33d", "#ffd7e4", "#1f7a6d", "#fff"] }); burst("🎉", 14); }
    tThread.after(1800, () => {
      if (cur !== th) return;
      showTyping(th, B);
      tThread.after(1500, () => {
        hideTyping(th);
        pushMsg(th, { from: B, text: yes ? `Yayyy ${name}! 🥳 ${G}, add one more plate!` : `We'll miss you, ${name} ❤️ Thank you for the blessings.`, react: yes ? ["🥳", 2] : ["❤️", 2], burst: yes ? "🥳" : "" });
      });
    });
    announce(yes ? `RSVP sent. See you there, ${name}!` : `RSVP sent. Thank you, ${name}.`);
  }

  // ---------- Stories ----------
  function openStory(si, from) {
    let s = si, p = 0, paused = false, downAt = 0;
    const d = openDialog(`<div class="sc-sv">
        <div class="sc-sv-bars" id="sc-sv-bars"></div>
        <div class="sc-sv-head">${avatar("logo", "xs")}<p><b id="sc-sv-name"></b><span id="sc-sv-cnt"></span></p>
          <button class="sc-ib sc-sv-pause" id="sc-sv-pause" aria-pressed="false" aria-label="Pause story">${I.play}</button>
          <button class="sc-ib" data-close aria-label="Close stories">${I.close}</button></div>
        <figure class="sc-sv-fig"><img id="sc-sv-img" alt=""><figcaption id="sc-sv-cap" aria-live="polite"></figcaption></figure>
        <button class="sc-sv-zone prev" id="sc-sv-prev" aria-label="Previous photo"></button>
        <button class="sc-sv-zone next" id="sc-sv-next" aria-label="Next photo"></button>
        <p class="sc-sv-hint" aria-hidden="true">Tap sides · ← → keys · hold to pause</p>
      </div>`, "sc-story", "Stories", from, () => { renderStoryRings(); });
    const bars = $("#sc-sv-bars", d), img = $("#sc-sv-img", d);
    function show() {
      const st = STORIES[s];
      st.seen = true;
      bars.innerHTML = st.photos.map((_, i) => `<span class="${i < p ? "done" : ""}"><i class="${i === p ? (R ? "full" : "run") : ""}"></i></span>`).join("");
      img.src = photo(st.photos[p]); img.alt = altFor(st.photos[p]);
      img.classList.remove("kb"); void img.offsetWidth; if (!R) img.classList.add("kb");
      $("#sc-sv-name", d).textContent = `${COUPLE} · ${st.name}`;
      $("#sc-sv-cnt", d).textContent = ` ${p + 1}/${st.photos.length}`;
      $("#sc-sv-cap", d).textContent = st.cap[p] || "";
      const run = bars.querySelector("i.run");
      if (run) { run.style.animationPlayState = paused ? "paused" : "running"; run.addEventListener("animationend", next, { once: true }); }
    }
    function next() { const st = STORIES[s]; if (p < st.photos.length - 1) p++; else if (s < STORIES.length - 1) { s++; p = 0; } else return closeDialog(); show(); }
    function prev() { if (p > 0) p--; else if (s > 0) { s--; p = STORIES[s].photos.length - 1; } show(); }
    function setPause(v) {
      paused = v;
      const run = bars.querySelector("i.run"); if (run) run.style.animationPlayState = v ? "paused" : "running";
      img.style.animationPlayState = v ? "paused" : "running";
      const b = $("#sc-sv-pause", d); b.setAttribute("aria-pressed", String(v)); b.setAttribute("aria-label", v ? "Play story" : "Pause story");
      d.classList.toggle("paused", v);
    }
    const guard = (fn) => () => { if (Date.now() - downAt > 350 && downAt) { downAt = 0; return; } downAt = 0; fn(); };
    $("#sc-sv-next", d).addEventListener("click", guard(next));
    $("#sc-sv-prev", d).addEventListener("click", guard(prev));
    $$(".sc-sv-zone", d).forEach((z) => {
      z.addEventListener("pointerdown", () => { downAt = Date.now(); setPause(true); });
      ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => z.addEventListener(ev, () => { if (paused && downAt) setPause(false); }));
    });
    $("#sc-sv-pause", d).addEventListener("click", () => setPause(!paused));
    d.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); next(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
      else if (e.key === " " && e.target.tagName !== "BUTTON") { e.preventDefault(); setPause(!paused); }
    });
    show();
    d.focus();
  }

  function renderStoryRings() {
    $$(".sc-story-btn").forEach((b) => b.classList.toggle("seen", STORIES[+b.dataset.story].seen));
  }

  // ---------- Boot ----------
  renderSide();
  renderShell();
  const now = new Date();
  $("#sc-clock").textContent = `${(now.getHours() % 12) || 12}:${String(now.getMinutes()).padStart(2, "0")}`;
  if (!R && innerWidth > 900) FX.petals({ count: 22, z: -1, colors: ["#f4a6b5", "#e2457a", "#f3b33d", "#fbd3da"] });
  const qs = new URLSearchParams(location.search);
  if (qs.get("chat")) openThread(qs.get("chat"), { all: qs.has("all") });
})();
