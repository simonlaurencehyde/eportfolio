/* Podcast: custom audio player with a live bar visualiser */
(function () {
  var a = document.getElementById('ep'), pp = document.getElementById('pp'), seek = document.getElementById('seek');
  var cur = document.getElementById('cur'), dur = document.getElementById('dur'), cv = document.getElementById('viz');
  var logo = document.getElementById('pod-logo');
  if (!a || !pp) return;
  var ctx = cv.getContext('2d'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var playing = false, dpr = Math.min(devicePixelRatio || 1, 2);

  function fmt(t) { t = Math.max(0, t | 0); return (t / 60 | 0) + ':' + ('0' + t % 60).slice(-2); }
  function words(t) { t = t | 0; return (t / 60 | 0) + ' minutes ' + (t % 60) + ' seconds'; }
  function size() { cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr; }
  addEventListener('resize', size); size();

  a.addEventListener('loadedmetadata', function () { seek.max = a.duration | 0; dur.textContent = fmt(a.duration); });
  a.addEventListener('timeupdate', function () {
    cur.textContent = fmt(a.currentTime);
    if (!seek.matches(':active')) seek.value = a.currentTime | 0;
    seek.setAttribute('aria-valuetext', words(a.currentTime));
    seek.style.setProperty('--p', (a.currentTime / (a.duration || 1) * 100) + '%');
  });
  seek.addEventListener('input', function () { a.currentTime = +seek.value; });
  a.addEventListener('play', function () { playing = true; pp.classList.add('on'); pp.setAttribute('aria-label', 'Pause episode'); });
  a.addEventListener('pause', function () { playing = false; pp.classList.remove('on'); pp.setAttribute('aria-label', 'Play episode'); });
  a.addEventListener('ended', function () { a.currentTime = 0; });

  /* audio plays straight from the element (no Web Audio routing, so it can never be silenced);
     the bars are animated while it plays */
  pp.addEventListener('click', function () {
    if (a.paused) { var pr = a.play(); if (pr && pr.catch) pr.catch(function () {}); } else a.pause();
  });

  var lv = new Float32Array(64), t0 = performance.now();
  function draw(now) {
    var W = cv.width, H = cv.height, n = 64, gap = 3 * dpr, bw = (W - gap * (n - 1)) / n, s = (now - t0) / 1000;
    ctx.clearRect(0, 0, W, H);
    var bass = 0;
    for (var i = 0; i < n; i++) {
      var target = .06 + .04 * Math.sin(i * .5);
      if (playing && !reduce) {
        var x = i / n;
        target = (.25 + .55 * Math.pow(1 - x, 1.4)) * (.45 + .55 * Math.abs(Math.sin(s * (3.1 + i * .37) + i * 1.7) * Math.sin(s * 1.9 + i * .23)));
      }
      lv[i] += (target - lv[i]) * .25;
      if (i < 6) bass += lv[i];
      var h = Math.max(2 * dpr, lv[i] * H);
      ctx.fillStyle = i / n < (a.currentTime / (a.duration || 1)) ? '#FF6B1A' : 'rgba(242,239,233,.28)';
      ctx.fillRect(i * (bw + gap), (H - h) / 2, bw, h);
    }
    bass = playing ? bass / 6 : 0;
    if (window.fxBoost) window.fxBoost(1 + bass * 1.2);
    if (logo) logo.style.setProperty('--glow', (bass * 60).toFixed(1) + 'px');
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();
