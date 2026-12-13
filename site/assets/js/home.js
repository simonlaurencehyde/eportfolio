/* Home: the name pyramid, with the Kneecap shoe film playing through the letters */
(function () {
  var cv = document.getElementById('name'), v = document.getElementById('film');
  if (!cv || !v) return;
  var ctx = cv.getContext('2d');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ROWS = [.28, .46, .64, .82, 1], TXT = 'SIMON HYDE', LH = .9, GAP = .035;
  var sum = ROWS.reduce(function (a, b) { return a + b; }, 0);
  var fsMax = 100, px = 0, py = 0, tx = 0, ty = 0, dpr = Math.min(devicePixelRatio || 1, 2);
  var poster = new Image(); poster.src = v.getAttribute('poster');

  if (!reduce) {
    /* open on the shoe close-up (0.4s in) and loop back to it, skipping the opening frames */
    var START = .4;
    var toStart = function () { try { v.currentTime = START; } catch (e) {} };
    if (v.readyState >= 1) toStart(); else v.addEventListener('loadedmetadata', toStart, { once: true });
    v.addEventListener('timeupdate', function () { if (v.currentTime > 3.5 || v.currentTime < START - .05) v.currentTime = START; });
    v.play().catch(function () {});
    addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });
  }

  function layout() {
    var wrap = cv.parentElement, cs = getComputedStyle(wrap);
    var w = wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var meta = wrap.querySelector('.meta');
    var availH = Math.max(240, cv.closest('.hero').clientHeight - 200 - (meta ? meta.offsetHeight : 0));
    ctx.font = '400 100px Anton';
    var tw = ctx.measureText(TXT).width / 100;
    fsMax = Math.min(w / tw, availH / (sum * LH + GAP * (ROWS.length - 1)));
    var h = fsMax * (sum * LH + GAP * (ROWS.length - 1));
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    cv.width = w * dpr; cv.height = h * dpr;
  }

  function draw() {
    px += (tx - px) * .05; py += (ty - py) * .05;
    var W = cv.width, H = cv.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#F2EFE9'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    var y = 0;
    ROWS.forEach(function (r) {
      var fs = fsMax * r * dpr; ctx.font = '400 ' + fs + 'px Anton';
      y += fs * LH; ctx.fillText(TXT, W / 2, y - fs * .06); y += fsMax * GAP * dpr;
    });
    var src = v.readyState >= 2 && !reduce ? v : (poster.complete && poster.naturalWidth ? poster : null);
    if (src) {
      var sw = src.videoWidth || src.naturalWidth, shh = src.videoHeight || src.naturalHeight;
      ctx.globalCompositeOperation = 'source-atop';
      var vr = sw / shh, s = 1.12, dw = W * s, dh = dw / vr;
      if (dh < H * s) { dh = H * s; dw = dh * vr; }
      ctx.drawImage(src, (W - dw) / 2 - px * W * .06, (H - dh) / 2 - py * H * .08, dw, dh);
      ctx.fillStyle = 'rgba(242,239,233,.10)'; ctx.fillRect(0, 0, W, H);
    }
    if (!reduce || !src) requestAnimationFrame(draw);
  }

  (document.fonts ? document.fonts.load('400 100px Anton') : Promise.resolve()).then(function () {
    layout(); requestAnimationFrame(draw);
  });
  addEventListener('resize', layout);
})();
