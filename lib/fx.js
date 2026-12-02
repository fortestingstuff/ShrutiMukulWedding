/* Shared effects: confetti burst, falling petals, scroll reveal, countdown. */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function canvasLayer(z) {
    const c = document.createElement("canvas");
    c.setAttribute("aria-hidden", "true");
    c.style.cssText = `position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:${z}`;
    document.body.appendChild(c);
    const ctx = c.getContext("2d");
    const fit = () => { c.width = innerWidth * devicePixelRatio; c.height = innerHeight * devicePixelRatio; ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); };
    fit(); addEventListener("resize", fit);
    return { c, ctx };
  }

  // One-shot confetti burst
  function confetti(opts) {
    if (reduce) return;
    opts = opts || {};
    const { c, ctx } = canvasLayer(9999);
    const colors = opts.colors || ["#e50914", "#f6b21b", "#ef7d0c", "#e2445c", "#5dbb63", "#4fb3e9", "#fff"];
    const N = opts.count || 160;
    const ox = opts.x != null ? opts.x : innerWidth / 2, oy = opts.y != null ? opts.y : innerHeight / 3;
    const parts = Array.from({ length: N }, () => ({
      x: ox, y: oy, vx: (Math.random() - .5) * 14, vy: Math.random() * -13 - 3,
      r: Math.random() * 6 + 3, a: Math.random() * 6, va: (Math.random() - .5) * .3,
      col: colors[(Math.random() * colors.length) | 0], life: 0
    }));
    let f = 0;
    (function tick() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      parts.forEach((p) => {
        p.vy += .32; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.col;
        ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore();
      });
      if (++f < 220) requestAnimationFrame(tick); else c.remove();
    })();
  }

  // Continuous falling rose / marigold petals
  function petals(opts) {
    if (reduce) return { stop() {} };
    opts = opts || {};
    const { c, ctx } = canvasLayer(opts.z || 1);
    const colors = opts.colors || ["#f4a6b5", "#e2445c", "#f6b21b", "#ef7d0c", "#fbd3da"];
    const N = opts.count || 36;
    const mk = (top) => ({
      x: Math.random() * innerWidth, y: top ? -20 : Math.random() * innerHeight,
      s: Math.random() * 7 + 6, vy: Math.random() * .8 + .5, sw: Math.random() * 2 + .5,
      ph: Math.random() * 6.28, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .04,
      col: colors[(Math.random() * colors.length) | 0]
    });
    const P = Array.from({ length: N }, () => mk(false));
    let on = true, t = 0;
    (function tick() {
      if (!on) return;
      t += .016;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      P.forEach((p, i) => {
        p.y += p.vy; p.x += Math.sin(t * p.sw + p.ph) * .6; p.rot += p.vr;
        if (p.y > innerHeight + 20) P[i] = mk(true);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.globalAlpha = .85; ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.ellipse(0, 0, p.s * .55, p.s, 0, 0, 6.28); ctx.fill();
        ctx.restore();
      });
      requestAnimationFrame(tick);
    })();
    return { stop() { on = false; c.remove(); }, el: c };
  }

  // Add .in to elements when they scroll into view
  function reveal(sel, root) {
    const els = (root || document).querySelectorAll(sel);
    if (!("IntersectionObserver" in window) || reduce) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((en) => en.forEach((x) => {
      if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); }
    // Fire once the element's top passes 12% up from the bottom of the screen.
    // (A ratio threshold like .15 never fires for sections taller than ~6 screens.)
    }), { threshold: 0, rootMargin: "0px 0px -12% 0px" });
    els.forEach((e) => io.observe(e));
  }

  // Countdown: calls fn({d,h,m,s}) every second
  function countdown(iso, fn) {
    const target = new Date(iso).getTime();
    const run = () => {
      let d = Math.max(0, target - Date.now());
      const days = Math.floor(d / 864e5); d -= days * 864e5;
      const h = Math.floor(d / 36e5); d -= h * 36e5;
      const m = Math.floor(d / 6e4); d -= m * 6e4;
      fn({ d: days, h, m, s: Math.floor(d / 1e3) });
    };
    run(); return setInterval(run, 1000);
  }

  // Google Calendar link + .ics download for the whole wedding
  function calendarLinks(C) {
    const loc = C.venueName + ", " + C.venueAddress;
    const g = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(C.calendar.title) +
      "&dates=" + C.calendar.startDate + "/" + C.calendar.endDate + "&location=" + encodeURIComponent(loc) +
      "&details=" + encodeURIComponent(location.href.split("#")[0]);
    const ics = () => {
      const body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//MS Wedding//EN", "BEGIN:VEVENT",
        "UID:" + C.calendar.startDate + "-ms-wedding@invite", "DTSTAMP:20261110T000000Z",
        "DTSTART;VALUE=DATE:" + C.calendar.startDate, "DTEND;VALUE=DATE:" + C.calendar.endDate,
        "SUMMARY:" + C.calendar.title, "LOCATION:" + loc.replace(/([,;])/g, "\\$1"),
        "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([body], { type: "text/calendar" }));
      a.download = "mukul-shruti-wedding.ics"; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    return { google: g, ics };
  }

  window.MSFx = { confetti, petals, reveal, countdown, calendarLinks, reduce };
})();
