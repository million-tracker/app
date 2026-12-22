(function () {
  var d = document.documentElement,
    c,
    x,
    run = 0,
    last = 0,
    W,
    H,
    raf = 0,
    cols = [],
    L = [],
    dust = [];
  var GL = 'ｦｱｳｴｵｶｷｹｺｻｼｽｾｿﾀﾂﾃﾅﾆﾇﾈﾊﾋﾎﾏﾐﾑﾒﾓﾔﾕﾗﾘﾜ0123456789012345Z:."=*+-<>¦|╌ç日';
  var FONT = 'ui-monospace,"SF Mono","Hiragino Kaku Gothic ProN","Noto Sans CJK JP","Noto Sans JP",Menlo,Consolas,monospace';
  // depth layers: far (small, dim, dense), mid, near (big, soft, bright, sparse)
  var LAY = [
    { fs: 12, a: 0.6, sp: [0.22, 0.5], den: 1.0, len: [18, 44], blur: 0, glow: 3 },
    { fs: 18, a: 1, sp: [0.3, 0.65], den: 0.8, len: [14, 32], blur: 0, glow: 7 },
    { fs: 36, a: 0.85, sp: [0.4, 0.75], den: 0.3, len: [6, 14], blur: 1.4, glow: 16 },
  ];
  function atlas(fs, col, glow, blur, head) {
    var cw = Math.ceil(fs * 0.8),
      ch = Math.ceil(fs * 1.15),
      pad = Math.ceil(glow + blur * 2 + 2),
      cv = document.createElement("canvas");
    cv.width = (cw + pad * 2) * GL.length;
    cv.height = ch + pad * 2;
    var g = cv.getContext("2d");
    g.font = "600 " + fs + "px " + FONT;
    g.textAlign = "center";
    g.textBaseline = "middle";
    try {
      if (blur) g.filter = "blur(" + blur + "px)";
    } catch (e) {}
    g.shadowColor = head ? "#9CFFB0" : "#00FF55";
    g.shadowBlur = glow;
    g.fillStyle = col;
    for (var i = 0; i < GL.length; i++) {
      var cx = i * (cw + pad * 2) + pad + cw / 2,
        cy = pad + ch / 2;
      g.save();
      if (i < 35) {
        g.translate(cx, cy);
        g.scale(-1, 1);
        g.fillText(GL[i], 0, 0);
      } else g.fillText(GL[i], cx, cy);
      g.restore();
    }
    return { cv: cv, w: cw + pad * 2, h: ch + pad * 2, pad: pad, cw: cw, ch: ch };
  }
  function rnd(a) {
    return a[0] + Math.random() * (a[1] - a[0]);
  }
  function mkcol(l, xp, init) {
    var o = LAY[l],
      rows = Math.ceil(H / L[l].t.ch) + 2,
      g = new Uint8Array(rows);
    for (var i = 0; i < rows; i++) g[i] = (Math.random() * GL.length) | 0;
    return {
      l: l,
      x: xp,
      y: init ? Math.random() * rows * 1.2 : -Math.random() * rows * 0.3,
      s: rnd(o.sp),
      n: rnd(o.len) | 0,
      g: g,
      rows: rows,
    };
  }
  function setup() {
    if (!c) {
      c = document.createElement("canvas");
      c.id = "mxrain";
      c.setAttribute("aria-hidden", "true");
      document.body.prepend(c);
      x = c.getContext("2d");
    }
    var r = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth;
    H = innerHeight;
    c.width = W * r;
    c.height = H * r;
    x.setTransform(r, 0, 0, r, 0, 0);
    L = LAY.map(function (o) {
      return { t: atlas(o.fs, "#19E35A", o.glow, o.blur, 0), h: atlas(o.fs, "#E9FFEC", o.glow * 1.6, o.blur, 1) };
    });
    cols = [];
    LAY.forEach(function (o, l) {
      var step = L[l].t.cw * 1.05,
        n = Math.ceil(W / step);
      for (var i = 0; i < n; i++) if (Math.random() < o.den) cols.push(mkcol(l, i * step + (l == 2 ? Math.random() * step : 0), 1));
    });
    cols.sort(function (a, b) {
      return a.l - b.l;
    });
    dust = [];
    for (var k = 0; k < Math.ceil(W / 9); k++)
      dust.push({ x: Math.random() * W, y: Math.random() * H, s: 2 + Math.random() * 5, n: (6 + Math.random() * 30) | 0 });
  }
  function draw() {
    x.globalAlpha = 1;
    x.fillStyle = "#000";
    x.fillRect(0, 0, W, H);
    // fine dotted streaks (far depth)
    x.fillStyle = "#1BFF5E";
    for (var k = 0; k < dust.length; k++) {
      var q = dust[k];
      for (var j = 0; j < q.n; j++) {
        x.globalAlpha = 0.32 * (1 - j / q.n);
        x.fillRect(q.x, q.y - j * 4, 1, 1.4);
      }
      q.y += q.s;
      if (q.y - q.n * 4 > H) {
        q.y = -Math.random() * 80;
        q.x = Math.random() * W;
      }
    }
    for (var i = 0; i < cols.length; i++) {
      var o = cols[i],
        lo = LAY[o.l],
        A = L[o.l],
        t = A.t,
        ch = t.ch,
        h = Math.floor(o.y);
      for (var j = 0; j < o.n; j++) {
        var row = h - j;
        if (row < 0 || row >= o.rows) continue;
        if (Math.random() < 0.025) o.g[row] = (Math.random() * GL.length) | 0;
        var at = j < 1 ? A.h : t,
          al = j < 1 ? 1 : Math.pow(1 - j / o.n, 1.6) * (j < 3 ? 1.15 : 1);
        x.globalAlpha = Math.min(1, al * lo.a);
        x.drawImage(at.cv, o.g[row] * at.w, 0, at.w, at.h, o.x - at.pad, row * ch - at.pad, at.w, at.h);
      }
      o.y += o.s;
      if (h - o.n > o.rows) {
        var nc = mkcol(o.l, o.x, 0);
        cols[i] = nc;
      }
    }
    // vignette
    x.globalAlpha = 1;
    var v = x.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.25, W / 2, H * 0.45, Math.max(W, H) * 0.75);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(0,0,0,.45)");
    x.fillStyle = v;
    x.fillRect(0, 0, W, H);
  }
  function frame(t) {
    raf = 0;
    if (!run) return;
    raf = requestAnimationFrame(frame);
    if (t - last < 50) return;
    last = t;
    draw();
  }
  function sync() {
    var on = d.getAttribute("data-brand") === "matrix" && !document.hidden;
    if (on && !run) {
      setup();
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        for (var k = 0; k < 40; k++) draw();
        return;
      }
      run = 1;
      last = 0;
      raf || (raf = requestAnimationFrame(frame));
    } else if (!on && run) {
      run = 0;
    }
  }
  function init() {
    new MutationObserver(sync).observe(d, { attributes: true, attributeFilter: ["data-brand"] });
    document.addEventListener("visibilitychange", sync);
    var rt;
    addEventListener("resize", function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        d.getAttribute("data-brand") === "matrix" && setup();
      }, 150);
    });
    sync();
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
