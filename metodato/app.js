// metoDATO marketing site: menu, scroll reveal, count-up numbers and a spotlight on capability cards.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile menu
  var btn = document.querySelector('.menu-btn');
  var menu = document.getElementById('mobile-nav');
  if (btn && menu) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      btn.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
      menu.hidden = open;
    });
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { btn.setAttribute('aria-expanded', 'false'); menu.hidden = true; }
    });
  }

  // Count-up numbers, shown once when they scroll into view
  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    var decimals = (String(target).split('.')[1] || '').length;
    if (reduce) { return; }
    var start = null, dur = 1400;
    function frame(t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          if (en.target.hasAttribute('data-count') && !en.target.dataset.done) {
            en.target.dataset.done = '1';
            countUp(en.target);
          }
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal, [data-count]').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // Stagger siblings so cards arrive one after another
  document.querySelectorAll('.caps, .results, .timeline, .delivery, .faq').forEach(function (group) {
    Array.prototype.forEach.call(group.children, function (child, i) {
      child.style.setProperty('--d', (i * 90) + 'ms');
    });
  });

  // Spotlight that follows the cursor across capability cards
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.cap').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  // Watch the overview: opens the video in a dialog framed with the metoDATO logo
  var dlg = document.getElementById('video-dialog');
  if (dlg && typeof dlg.showModal === 'function') {
    var frame = dlg.querySelector('iframe');
    var videoSrc = 'https://www.youtube-nocookie.com/embed/64aTsIswuO8?rel=0';
    document.querySelectorAll('[data-video-open]').forEach(function (b) {
      b.addEventListener('click', function () {
        frame.src = videoSrc + '&autoplay=1';
        dlg.showModal();
      });
    });
    dlg.querySelector('.video-close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) { dlg.close(); } });
    dlg.addEventListener('close', function () { frame.src = ''; });
  }

  // Contact page: after Web3Forms redirects back with ?sent=1, show the thank-you note
  var form = document.getElementById('contact-form');
  var status = document.getElementById('form-status');
  if (form && status && /[?&]sent=1/.test(location.search)) {
    form.hidden = true;
    status.hidden = false;
  }
})();
