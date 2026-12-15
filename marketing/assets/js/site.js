// Shared header and footer for every page. Each page sets <body data-page="...">.
(function () {
  var page = document.body.getAttribute('data-page') || '';
  var links = [
    ['about', 'about.html', 'About'],
    ['real-estate', 'real-estate.html', 'Real Estate'],
    ['sports', 'sports.html', 'Sports'],
    ['farms', 'farms.html', 'Farms'],
    ['projects', 'index.html#projects', 'Projects'],
  ];
  function navLinks() {
    return links
      .map(function (l) {
        var cur = l[0] === page ? ' aria-current="page"' : '';
        return '<a href="' + l[1] + '"' + cur + '>' + l[2] + '</a>';
      })
      .join('');
  }

  var header = document.getElementById('site-header');
  if (header) {
    header.outerHTML =
      '<header class="site-header">' +
      '<div class="wrap">' +
      '<a class="brand" href="index.html" aria-label="Energy Nigeria Limited, home">' +
      '<img src="assets/brand/energy-mark.svg" alt="" width="36" height="36">' +
      '<span><span class="brand-name">Energy</span><span class="brand-sub">NIGERIA LIMITED · EST. 1968</span></span>' +
      '</a>' +
      '<nav class="nav" aria-label="Main">' + navLinks() +
      '<a class="btn btn-primary" href="partner.html" style="padding:10px 18px;color:#fff">Partner with us</a></nav>' +
      '<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="mobile-nav">Menu</button>' +
      '</div>' +
      '<nav class="mobile-nav" id="mobile-nav" aria-label="Mobile">' + navLinks() +
      '<a href="partner.html">Partner with us</a></nav>' +
      '</header>';
    var toggle = document.querySelector('.nav-toggle');
    var mobile = document.getElementById('mobile-nav');
    toggle.addEventListener('click', function () {
      var open = mobile.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? 'Close' : 'Menu';
    });
  }

  var footer = document.getElementById('site-footer');
  if (footer) {
    footer.outerHTML =
      '<footer class="site-footer">' +
      '<div class="wrap">' +
      '<div class="footer-grid">' +
      '<div><div class="footer-brand"><img src="assets/brand/energy-mark.svg" alt="" width="40" height="40">' +
      '<b style="font-size:20px;letter-spacing:-.02em">Energy Nigeria Limited</b></div>' +
      '<p>A Nigerian company since 1968. Building homes, sport and culture in Abuja, and farming the land that started it all.</p></div>' +
      '<div><h4>Pillars</h4><ul><li><a href="real-estate.html">Energy Real Estate</a></li><li><a href="sports.html">Energy Sports</a></li><li><a href="farms.html">Energy Farms</a></li></ul></div>' +
      '<div><h4>Projects</h4><ul><li><a href="hoop-village.html">Hoop Village</a></li><li><a href="energy-center.html">Energy Center</a></li><li><a href="high-level.html">High Level</a></li></ul></div>' +
      '<div><h4>Company</h4><ul><li><a href="about.html">About and heritage</a></li><li><a href="partner.html">Partner with us</a></li><li><a href="partner.html#contact">Contact</a></li></ul></div>' +
      '</div>' +
      '<div class="footer-base"><span>© ' + new Date().getFullYear() + ' Energy Nigeria Limited · Abuja, Nigeria</span>' +
      '<span>Images marked "concept" are design studies for planned projects, not completed buildings.</span></div>' +
      '</div></footer>';
  }
})();
