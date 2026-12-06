/* Kneecap: only one film plays at a time */
(function () {
  var vids = [].slice.call(document.querySelectorAll('main video'));
  vids.forEach(function (v) {
    v.addEventListener('play', function () { vids.forEach(function (o) { if (o !== v) o.pause(); }); });
  });
})();
