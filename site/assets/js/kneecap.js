/* Kneecap: hero film controls (autoplay muted, sound toggle, pause) */
(function () {
  var v = document.getElementById('promo'), snd = document.getElementById('sound'), pz = document.getElementById('pause');
  if (!v) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce) v.play().catch(function () {});
  function sync() {
    pz.querySelector('span').textContent = v.paused ? 'Play film' : 'Pause film';
    pz.setAttribute('aria-pressed', String(v.paused));
    snd.querySelector('span').textContent = v.muted ? 'Play with sound' : 'Mute';
    snd.setAttribute('aria-pressed', String(!v.muted));
  }
  snd.addEventListener('click', function () { v.muted = !v.muted; if (v.paused) v.play().catch(function () {}); sync(); });
  pz.addEventListener('click', function () { v.paused ? v.play() : v.pause(); sync(); });
  v.addEventListener('play', sync); v.addEventListener('pause', sync);
  sync();
})();
