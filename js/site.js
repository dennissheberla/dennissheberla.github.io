/* sheberla.com: menu behaviour only. Reproduces what the 2016 site did with jQuery and Bootstrap.
   It reads the scroll position and nothing else: no cookies, no storage, no network requests. */
(function () {
  'use strict';

  var nav = document.querySelector('.navbar');
  var menu = document.querySelector('.navbar-collapse');
  var toggle = document.querySelector('.navbar-toggle');
  var items = Array.prototype.slice.call(document.querySelectorAll('.navbar-nav > li'));
  var targets = items.map(function (li) {
    return document.getElementById(li.querySelector('a').getAttribute('href').slice(1));
  });
  var SPY_OFFSET = 151;   // same as the original data-offset
  var SCROLL_GAP = 50;    // height of the collapsed menu bar
  var animating = 0;

  function pageTop(el) { return el.getBoundingClientRect().top + window.pageYOffset; }

  function update() {
    var y = window.pageYOffset;

    // Transparent bar over the photo, solid once the page has scrolled.
    nav.classList.toggle('top-nav-collapse', y > 50);

    // Highlight the section currently in view.
    var active = -1;
    var atBottom = y + window.innerHeight >= document.documentElement.scrollHeight - 1;
    if (atBottom) {
      active = targets.length - 1;
    } else {
      for (var i = 0; i < targets.length; i++) {
        if (targets[i] && pageTop(targets[i]) <= y + SPY_OFFSET) { active = i; }
      }
    }
    items.forEach(function (li, i) { li.classList.toggle('active', i === active); });
  }

  function easeInOutExpo(t) {
    if (t === 0 || t === 1) { return t; }
    return t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2;
  }

  function scrollToTarget(el, link) {
    var from = window.pageYOffset;
    var to = Math.max(0, pageTop(el) - SCROLL_GAP);
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { window.scrollTo(0, to); return; }
    var start = null;
    var id = ++animating;
    function step(now) {
      if (id !== animating) { return; }
      if (start === null) { start = now; }
      var t = Math.min(1, (now - start) / 1500);
      window.scrollTo(0, from + (to - from) * easeInOutExpo(t));
      if (t < 1) { window.requestAnimationFrame(step); } else { link.blur(); }
    }
    window.requestAnimationFrame(step);
  }

  Array.prototype.forEach.call(document.querySelectorAll('a.page-scroll'), function (link) {
    link.addEventListener('click', function (event) {
      var el = document.getElementById(link.getAttribute('href').slice(1));
      if (!el) { return; }
      event.preventDefault();
      menu.classList.remove('in');
      toggle.setAttribute('aria-expanded', 'false');
      scrollToTarget(el, link);
    });
  });

  // A wheel or touch during the animated scroll hands control back to the reader.
  ['wheel', 'touchstart'].forEach(function (type) {
    window.addEventListener(type, function () { animating++; }, { passive: true });
  });

  toggle.addEventListener('click', function () {
    var open = menu.classList.toggle('in');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
