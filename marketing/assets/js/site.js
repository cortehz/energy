// Shared nav, footer and small behaviours. Each page sets on <body>:
//   data-page     which nav item is current
//   data-division the word shown after "Energy" in the logo (optional)
//   data-accent   olive | clay (default ochre)
(function () {
  document.documentElement.classList.add('js');
  var body = document.body;
  var page = body.getAttribute('data-page') || '';
  var division = body.getAttribute('data-division') || '';

  var SUN = { '': '#d4a24a', olive: '#9a9a5a', clay: '#b06a3a' }[body.getAttribute('data-accent') || ''] || '#d4a24a';
  function mark(fill) {
    return '<svg aria-hidden="true" viewBox="0 0 64 64" fill="none"><path d="M14 38 A18 18 0 0 1 50 38 Z" fill="' + fill + '"/>' +
      '<line x1="9" y1="46" x2="55" y2="46" stroke="#8a7a4a" stroke-width="3" stroke-linecap="round"/>' +
      '<line x1="20" y1="53" x2="44" y2="53" stroke="#5c5232" stroke-width="3" stroke-linecap="round"/></svg>';
  }

  var links = [
    ['real-estate', 'real-estate.html', 'Real Estate', 'Division 01'],
    ['farms', 'farms.html', 'Farms', 'Division 02'],
    ['sports', 'sports.html', 'Sports', 'Division 03'],
    ['projects', 'index.html#projects', 'Projects', 'Abuja'],
    ['about', 'about.html', 'About', 'Since 1968'],
  ];

  var nav = document.getElementById('site-nav');
  if (nav) {
    var desk = links.map(function (l) {
      return '<a class="nav-link" href="' + l[1] + '"' + (l[0] === page ? ' aria-current="page"' : '') + '>' + l[2] + '</a>';
    }).join('');
    var mob = links.map(function (l) {
      return '<a href="' + l[1] + '"' + (l[0] === page ? ' aria-current="page"' : '') + '>' + l[2] + '<small>' + l[3] + '</small></a>';
    }).join('');
    nav.outerHTML =
      '<nav class="nav" aria-label="Main"><div class="wrap nav-in">' +
      '<a class="brand" href="index.html">' + mark(SUN) + '<span class="brand-name">Energy' + (division ? ' <span>' + division + '</span>' : '') + '</span></a>' +
      '<div class="nav-links">' + desk +
      '<a class="btn btn-accent nav-cta" href="partner.html">Partner with us</a>' +
      '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu">Menu</button></div></div>' +
      '<div class="menu" id="menu">' + mob + '<a href="partner.html">Partner with us<small>Project pack and contact</small></a></div></nav>';
    var btn = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
    btn.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Close' : 'Menu';
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) { menu.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.textContent = 'Menu'; } });
  }

  var foot = document.getElementById('site-footer');
  if (foot) {
    var a = function (href, text, key) { return '<li><a href="' + href + '"' + (key === page ? ' class="here"' : '') + '>' + text + '</a></li>'; };
    foot.outerHTML =
      '<footer class="footer"><div class="wrap"><div class="footer-grid">' +
      '<div><a class="brand" href="index.html">' + mark('#d4a24a') + '<span class="brand-name">Energy</span></a>' +
      '<p class="footer-about">A diversified Nigerian company since 1968 — rooted in the land, built for generations.</p></div>' +
      '<div><h4>Divisions</h4><ul>' + a('real-estate.html', 'Energy Real Estate', 'real-estate') + a('farms.html', 'Energy Farms', 'farms') + a('sports.html', 'Energy Sports', 'sports') + '</ul></div>' +
      '<div><h4>Projects</h4><ul>' + a('hoop-village.html', 'Hoop Village', 'hoop') + a('energy-center.html', 'Energy Center', 'center') + a('high-level.html', 'High Level', 'high') + '</ul></div>' +
      '<div><h4>Company</h4><ul>' + a('about.html', 'About', 'about') + a('partner.html', 'Partner with us', 'partner') + a('partner.html#contact', 'Contact', '') + '</ul></div>' +
      '</div><div class="footer-base"><span>© ' + new Date().getFullYear() + ' Energy Nigeria Limited · Abuja</span>' +
      '<span>Renders and models show planned projects</span></div></div></footer>';
  }

  // Rising suns: lift into place when scrolled into view.
  var suns = document.querySelectorAll('.suns');
  if ('IntersectionObserver' in window && suns.length) {
    var sunObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); sunObs.unobserve(e.target); } });
    }, { threshold: 0.35 });
    suns.forEach(function (s) { sunObs.observe(s); });
  } else {
    suns.forEach(function (s) { s.classList.add('in'); });
  }

  // Film hero: pause / play, and respect reduced motion.
  document.querySelectorAll('[data-film]').forEach(function (box) {
    var v = box.querySelector('video'), t = box.querySelector('.film-toggle');
    if (!v) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { v.removeAttribute('autoplay'); v.pause(); if (t) t.textContent = 'Play film'; }
    if (t) t.addEventListener('click', function () {
      if (v.paused) { v.play(); t.textContent = 'Pause film'; } else { v.pause(); t.textContent = 'Play film'; }
    });
  });

  // Expandable lines: exactly one open; quick links and #hash open a line.
  var lines = Array.prototype.slice.call(document.querySelectorAll('.line'));
  if (lines.length) {
    var pics = Array.prototype.slice.call(document.querySelectorAll('.lines-pic img'));
    var cap = document.querySelector('.lines-pic figcaption span');
    var openLine = function (n) {
      lines.forEach(function (row, i) {
        var on = i === n, b = row.querySelector('button');
        row.classList.toggle('on', on);
        b.setAttribute('aria-expanded', String(on));
        b.querySelector('.pm').textContent = on ? '\u2212' : '+';
        if (pics[i]) { pics[i].classList.toggle('on', on); pics[i].setAttribute('aria-hidden', String(!on)); }
      });
      if (cap && pics[n]) cap.textContent = pics[n].getAttribute('data-credit') || '';
    };
    document.querySelectorAll('[data-line]').forEach(function (el) {
      el.addEventListener('click', function () { openLine(+el.getAttribute('data-line')); });
    });
    var fromHash = function () {
      var i = lines.findIndex(function (row) { return '#' + row.id === location.hash; });
      if (i >= 0) openLine(i);
    };
    window.addEventListener('hashchange', fromHash);
    openLine(0);
    fromHash();
  }

  // Partner form: no backend yet, so compose an email the visitor can send.
  var form = document.getElementById('pack-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      var text = 'Name: ' + f.name.value + '\nEmail: ' + f.email.value + '\nOrganisation: ' + f.org.value + '\nInterested in: ' + f.interest.value + '\n\n' + f.message.value;
      window.location.href = 'mailto:hello@energynigeria.com?subject=' + encodeURIComponent('Project pack request: ' + f.interest.value) + '&body=' + encodeURIComponent(text);
      var done = document.getElementById('form-done');
      if (done) done.hidden = false;
    });
  }
})();
