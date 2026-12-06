/* Email campaign: switch the draft between three subscribers (accessible tabs) */
(function () {
  var people = [
    { subj: 'Aoife, your size is in stock',
      hi: 'Hi <mark>Aoife</mark><span class="n" aria-label="personalisation 1">1</span>, the pair you looked at last week is landing Friday.',
      pick: '<b>Picked for you <span class="n" aria-label="personalisation 2">2</span></b>You viewed the <mark>green colourway in a size 6</mark>. Both are in stock for launch day.',
      loc: '<b>Near you <span class="n" aria-label="personalisation 3">3</span></b>Launch pop-up in <mark>Dublin</mark> on Friday from 6pm. Bring this email to skip the queue.' },
    { subj: 'Cian, Friday 10am. Set an alarm.',
      hi: 'Hi <mark>Cian</mark><span class="n" aria-label="personalisation 1">1</span>, the pair you looked at last week is landing Friday.',
      pick: '<b>Picked for you <span class="n" aria-label="personalisation 2">2</span></b>You viewed the <mark>black colourway in a size 10</mark>. Sizes 9 to 11 sell out first.',
      loc: '<b>Near you <span class="n" aria-label="personalisation 3">3</span></b>Launch pop-up in <mark>Belfast</mark> on Saturday from 12pm. Bring this email to skip the queue.' },
    { subj: 'The Estate drops this Friday',
      hi: 'Hi there<span class="n" aria-label="personalisation 1">1</span>, thanks for signing up. This is the first drop.',
      pick: '<b>Most viewed <span class="n" aria-label="personalisation 2">2</span></b>No browsing history yet, so this shows the <mark>best-selling black colourway</mark> in every size.',
      loc: '<b>Delivery <span class="n" aria-label="personalisation 3">3</span></b>No pop-up near you yet. Online orders <mark>ship in 3 to 5 days</mark>.' }
  ];
  var tabs = [].slice.call(document.querySelectorAll('.tab'));
  var mail = document.getElementById('mail');
  if (!tabs.length) return;
  var els = { subj: document.getElementById('subj'), hi: document.getElementById('hi'), pick: document.getElementById('pick'), loc: document.getElementById('loc') };

  function show(i, focus) {
    var p = people[i];
    els.subj.textContent = p.subj; els.hi.innerHTML = p.hi; els.pick.innerHTML = p.pick; els.loc.innerHTML = p.loc;
    tabs.forEach(function (t, j) {
      t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1;
    });
    mail.setAttribute('aria-labelledby', tabs[i].id);
    [els.hi, els.pick, els.loc].forEach(function (e) { e.classList.remove('swap'); void e.offsetWidth; e.classList.add('swap'); });
    if (focus) tabs[i].focus();
  }
  tabs.forEach(function (t, j) {
    t.addEventListener('click', function () { show(j); });
    t.addEventListener('keydown', function (e) {
      var k = e.key, n = tabs.length;
      if (k === 'ArrowRight') { e.preventDefault(); show((j + 1) % n, true); }
      if (k === 'ArrowLeft') { e.preventDefault(); show((j - 1 + n) % n, true); }
      if (k === 'Home') { e.preventDefault(); show(0, true); }
      if (k === 'End') { e.preventDefault(); show(n - 1, true); }
    });
  });
  show(0);
})();
