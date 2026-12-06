/* Podcast: custom audio player with a live bar visualiser */
(function () {
  var a = document.getElementById('ep'), pp = document.getElementById('pp'), seek = document.getElementById('seek');
  var cur = document.getElementById('cur'), dur = document.getElementById('dur'), cv = document.getElementById('viz');
  var logo = document.getElementById('pod-logo');
  if (!a || !pp) return;
  var ctx = cv.getContext('2d'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ac, an, data, playing = false, dpr = Math.min(devicePixelRatio || 1, 2);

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

  pp.addEventListener('click', function () {
    if (!ac && !reduce) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        var src = ac.createMediaElementSource(a); an = ac.createAnalyser(); an.fftSize = 256;
        src.connect(an); an.connect(ac.destination); data = new Uint8Array(an.frequencyBinCount);
      } catch (e) { ac = null; }
    }
    if (ac && ac.state === 'suspended') ac.resume();
    a.paused ? a.play() : a.pause();
  });

  function draw() {
    var W = cv.width, H = cv.height, n = 64, gap = 3 * dpr, bw = (W - gap * (n - 1)) / n;
    ctx.clearRect(0, 0, W, H);
    var bass = 0;
    if (an && playing) { an.getByteFrequencyData(data); for (var b = 0; b < 6; b++) bass += data[b]; bass = bass / (6 * 255); }
    for (var i = 0; i < n; i++) {
      var v = an && playing ? data[Math.floor(i * data.length / n * .8)] / 255 : .06 + .04 * Math.sin(i * .5);
      var h = Math.max(2 * dpr, v * H);
      ctx.fillStyle = i / n < (a.currentTime / (a.duration || 1)) ? '#FF6B1A' : 'rgba(242,239,233,.28)';
      ctx.fillRect(i * (bw + gap), (H - h) / 2, bw, h);
    }
    if (window.fxBoost) window.fxBoost(1 + bass * 1.6);
    if (logo) logo.style.setProperty('--glow', (bass * 70).toFixed(1) + 'px');
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();
