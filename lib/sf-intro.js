/*
 * SHAADIFLIX intro, modelled on the Netflix "ta-dum" ident:
 *  1. a red ribbon-shaded "S ♥ M" lands on black (on the "ta" and the "dum"),
 *  2. the camera dives into the S's stroke,
 *  3. the stroke splits into a spectrum of thin light ribbons that rush past,
 *  4. everything fades back to black.
 * SFIntro.play(canvas, { onDone }) draws it on a full-screen canvas.
 * Times are in seconds and line up with music/intro.mp3 started at its "ta" (SFIntro.SOUND_START).
 */
(function () {
  // The scenes below are timed on a 3.4 s clock. The first HOLD seconds (letters landing
  // on the ta-dum) play at real speed; the dive and light stripes after that are sped up
  // so the whole intro lasts DUR seconds.
  const DUR = 2.2, FULL = 3.4, HOLD = .9;
  const sceneTime = (t) => (t < HOLD ? t : HOLD + (t - HOLD) * (FULL - HOLD) / (DUR - HOLD));
  const PALETTE = ["#e50914", "#b20710", "#ff1f3d", "#ff3d7f", "#f0386b", "#c2185b", "#8e24aa", "#5e35b1",
    "#3949ab", "#1e88e5", "#00acc1", "#26c6da", "#ff6f00", "#ffa000", "#ffd54f", "#e53935", "#d81b60", "#7b1fa2"];
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  const easeIn = (x) => x * x * x;

  // seeded random so every play looks the same
  function rng(seed) { let a = seed >>> 0; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }

  function makeRibbons(n) {
    const r = rng(7), out = [];
    for (let i = 0; i < n; i++) {
      const u = (i + r() * .8) / n;                 // spread across the screen, a little jitter
      const near = Math.abs(u - .5) < .18;          // the middle starts red, like the inside of the N
      out.push({
        x: u, w: .004 + r() * .022,
        c: near && r() < .65 ? PALETTE[(r() * 3) | 0] : PALETTE[(r() * PALETTE.length) | 0],
        speed: .6 + r() * 1.4, glow: .4 + r() * .6, ph: r() * 6.28, bend: (r() - .5) * .08
      });
    }
    return out;
  }

  function play(cv, opts) {
    opts = opts || {};
    const ctx = cv.getContext("2d");
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let W = 0, H = 0;
    const size = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); window.addEventListener("resize", size);
    const ribbons = makeRibbons(90);
    const t0 = performance.now();
    let raf = 0, done = false;

    // "S ♥ M" is drawn on its own layer, so its shading and light sweep stay inside the shapes.
    const L = document.createElement("canvas"), lx = L.getContext("2d");
    // shaded like a folded ribbon: dark edges, bright centre
    function ribbonFill(cx, half) {
      const g = lx.createLinearGradient(cx - half, 0, cx + half, 0);
      g.addColorStop(0, "#8a0008"); g.addColorStop(.3, "#e50914"); g.addColorStop(.5, "#ff2a35");
      g.addColorStop(.7, "#e50914"); g.addColorStop(1, "#7a0007");
      return g;
    }
    // Full, round classic heart: two round lobes and a soft point.
    function heartPath(x, y, w) {
      const r = w * .27, top = y - w * .18;
      lx.beginPath();
      lx.moveTo(x, y + w * .46);
      lx.bezierCurveTo(x - w * .2, y + w * .3, x - w * .5, y + w * .08, x - w * .5, top);
      lx.arc(x - r * .9, top, r * .99, Math.PI, 0, false);
      lx.arc(x + r * .9, top, r * .99, Math.PI, 0, false);
      lx.bezierCurveTo(x + w * .5, y + w * .08, x + w * .2, y + w * .3, x, y + w * .46);
      lx.closePath();
    }
    function letterLayer(sw) {
      const s = Math.min(H * .62, W * .34);           // font size
      L.width = W * dpr; L.height = H * dpr; lx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lx.font = `${s}px "Bebas Neue", Impact, sans-serif`;
      lx.textAlign = "center"; lx.textBaseline = "middle";
      const wS = lx.measureText("S").width, wM = lx.measureText("M").width;
      const hw = s * .58, gap = s * .09, cy = H / 2 + s * .04;
      const x0 = W / 2 - (wS + gap + hw + gap + wM) / 2;
      const xS = x0 + wS / 2, xH = x0 + wS + gap + hw / 2, xM = x0 + wS + gap + hw + gap + wM / 2;
      lx.fillStyle = ribbonFill(xS, wS * .6); lx.fillText("S", xS, cy);
      lx.fillStyle = ribbonFill(xM, wM * .6); lx.fillText("M", xM, cy);
      heartPath(xH, cy - s * .02, hw); lx.fillStyle = ribbonFill(xH, hw * .55); lx.fill();
      lx.globalCompositeOperation = "source-atop";
      // fold shadow across the middle, like the N's diagonal
      const f = lx.createLinearGradient(0, H / 2 - s * .3, 0, H / 2 + s * .3);
      f.addColorStop(0, "rgba(0,0,0,0)"); f.addColorStop(.44, "rgba(0,0,0,.4)"); f.addColorStop(.56, "rgba(0,0,0,.4)"); f.addColorStop(1, "rgba(0,0,0,0)");
      lx.fillStyle = f; lx.fillRect(0, 0, W, H);
      if (sw > 0 && sw < 1) { // light sweep on the "ta", across all three shapes
        const x = x0 - s * .1 + sw * (W - 2 * x0 + s * .2);
        const l = lx.createLinearGradient(x - s * .07, 0, x + s * .07, 0);
        l.addColorStop(0, "rgba(255,255,255,0)"); l.addColorStop(.5, "rgba(255,225,225,.55)"); l.addColorStop(1, "rgba(255,255,255,0)");
        lx.fillStyle = l; lx.fillRect(0, 0, W, H);
      }
      lx.globalCompositeOperation = "source-over";
      return { fx: xH, fy: cy - s * .02 };              // dive into the heart
    }
    function letter(t) {
      const land = easeOut(seg(t, 0, .35));
      const dive = easeIn(seg(t, .95, 1.6));        // camera push into the stroke
      const alpha = land * (1 - seg(t, 1.35, 1.6));
      if (alpha <= 0) return;
      const { fx, fy } = letterLayer(seg(t, .05, .6));
      const scale = (.9 + .1 * land) * (1 + dive * 38);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.shadowColor = "rgba(229,9,20,.6)"; ctx.shadowBlur = 50 * (1 - dive);
      ctx.translate(fx, fy); ctx.scale(scale, scale); ctx.translate(-fx, -fy);
      ctx.drawImage(L, 0, 0, W, H);
      ctx.restore();
    }

    function ribbonsAt(t) {
      const a = seg(t, 1.2, 1.55) * (1 - seg(t, 2.75, 3.3));
      if (a <= 0) return;
      // fly-through: ribbons spread from the centre and rush off the sides
      const fly = easeIn(seg(t, 1.25, 3.3));
      const Z = 1 + fly * 7;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const r of ribbons) {
        const cx = W / 2 + (r.x - .5) * W * Z * (1 + r.speed * fly * .35);
        const w = Math.max(1, r.w * W * Z * .9);
        if (cx + w < -40 || cx - w > W + 40) continue;
        const flick = .75 + .25 * Math.sin(t * 9 * r.speed + r.ph);
        const g = ctx.createLinearGradient(cx - w, 0, cx + w, 0);
        g.addColorStop(0, "rgba(0,0,0,0)");
        g.addColorStop(.5, r.c);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.globalAlpha = a * r.glow * flick;
        ctx.fillStyle = g;
        // slightly bent ribbon: a thin quad leaning with the fly-through
        const lean = r.bend * W * fly;
        ctx.beginPath();
        ctx.moveTo(cx - w + lean, 0); ctx.lineTo(cx + w + lean, 0);
        ctx.lineTo(cx + w - lean, H); ctx.lineTo(cx - w - lean, H); ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      // dark vignette top and bottom so the ribbons read as light in a dark room
      const v = ctx.createLinearGradient(0, 0, 0, H);
      v.addColorStop(0, "rgba(0,0,0,.75)"); v.addColorStop(.3, "rgba(0,0,0,0)"); v.addColorStop(.7, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.75)");
      ctx.globalAlpha = 1; ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    }

    function frame(now) {
      const real = (now - t0) / 1000, t = sceneTime(real);
      ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
      ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
      letter(t);
      ribbonsAt(t);
      if (real < DUR) raf = requestAnimationFrame(frame);
      else finish();
    }
    function finish() {
      if (done) return; done = true; cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
      opts.onDone && opts.onDone();
    }
    raf = requestAnimationFrame(frame);
    return { stop: finish };
  }

  // The intro sound has 0.38 s of silence before the "ta"; start there.
  window.SFIntro = { play, DUR, SOUND_START: .36 };
})();
