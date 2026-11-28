(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Reveal on scroll ---------- */
  function reveal(el) {
    if (el.classList.contains('in')) return;
    el.classList.add('in');
    // after the entrance finishes, give hover effects a quicker transition
    setTimeout(function () { el.classList.add('done'); }, 1700);
  }

  if (reduce || !('IntersectionObserver' in window)) {
    $('[data-a], .hero-title .mask').forEach(function (el) { el.classList.add('in', 'done'); });
    $('.line').forEach(function (el) { el.classList.add('in'); });
    $('.cnt').forEach(function (el) { el.textContent = el.textContent; });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          reveal(e.target);
          if (e.target.classList.contains('cnt')) countUp(e.target);
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });

    $('[data-a]').forEach(function (el) { io.observe(el); });
    $('.cnt').forEach(function (el) { io.observe(el); });

    // headline lines (hero loads immediately, others when the section is seen)
    var lineIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); lineIO.unobserve(e.target); }
      });
    }, { threshold: 0.2 });
    $('.hero-title').forEach(function (el) { lineIO.observe(el); });
  }

  /* ---------- Count-up numbers ---------- */
  function countUp(el) {
    if (reduce) return;
    var to = parseFloat(el.getAttribute('data-to'));
    var dec = parseInt(el.getAttribute('data-dec') || '0', 10);
    var suf = el.getAttribute('data-suf') || '';
    if (isNaN(to)) return;
    var dur = 1600, t0 = null;
    function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (to * eased).toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(step); else el.textContent = to.toFixed(dec) + suf;
    }
    el.textContent = (0).toFixed(dec) + suf;
    requestAnimationFrame(step);
  }

  /* ---------- Scroll progress + active section rail ---------- */
  var bar = document.querySelector('.progress span');
  var railLinks = $('.rail a');
  var sections = $('main section[id]');
  var ticking = false;

  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(h.scrollTop / max, 1) : 0) + ')';
    var mid = window.innerHeight * 0.4, current = sections[0] && sections[0].id;
    sections.forEach(function (s) {
      var r = s.getBoundingClientRect();
      if (r.top <= mid) current = s.id;
    });
    railLinks.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + current); });
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Mobile menu ---------- */
  var burger = document.querySelector('.burger');
  var drawer = document.getElementById('drawer');
  function setMenu(open) {
    if (!burger || !drawer) return;
    drawer.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(!drawer.classList.contains('open')); });
    $('a', drawer).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- Hover tilt (laptop / mouse only) ---------- */
  if (fine && !reduce) {
    $('[data-tilt]').forEach(function (el) {
      var max = 7;
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(1000px) rotateY(' + (x * max).toFixed(2) + 'deg) rotateX(' + (-y * max).toFixed(2) + 'deg) translateZ(0)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });

    /* gentle parallax on the hero */
    var hero = document.querySelector('.hero');
    if (hero) {
      hero.addEventListener('mousemove', function (e) {
        var r = hero.getBoundingClientRect();
        hero.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        hero.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
      hero.addEventListener('mouseleave', function () {
        hero.style.setProperty('--mx', 0); hero.style.setProperty('--my', 0);
      });
    }
  }
})();
