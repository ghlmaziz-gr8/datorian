// Contact form: three guided steps, a review step, then sends to the Datorian contact Worker.
(function () {
  var form = document.getElementById('contact-form');
  if (!form) { return; }

  var ENDPOINT = window.CONTACT_ENDPOINT;
  var MAX = 1200;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var status = document.getElementById('form-status');
  var alertBox = document.getElementById('form-alert');
  var steps = [].slice.call(form.querySelectorAll('.fieldset'));
  var sendBtn = form.querySelector('.btn-send');
  var label = sendBtn.querySelector('.btn-label');
  var consent = form.querySelector('.consent');
  var msg = document.getElementById('message');
  var count = document.getElementById('msg-count');
  var interests = document.getElementById('interests');
  var validated = form.querySelectorAll('input[required], input[type=email], input[type=tel]');
  var current = 0;
  var LAST = steps.length; // index of the review step

  var stepNames = ['About you', 'Your need', 'Review'];

  // Progress header
  var wrapper = document.createElement('div');
  wrapper.className = 'progress';
  wrapper.innerHTML = '<div class="progress-track"><div class="progress-fill"></div></div><ol class="progress-steps"></ol>';
  form.parentNode.insertBefore(wrapper, form);
  var ol = wrapper.querySelector('.progress-steps');
  var fill = wrapper.querySelector('.progress-fill');
  stepNames.forEach(function (name, i) {
    var li = document.createElement('li');
    li.innerHTML = '<span class="dot">' + (i + 1) + '</span><span class="txt">' + name + '</span>';
    ol.appendChild(li);
  });

  // Review panel
  var review = document.createElement('div');
  review.className = 'review';
  review.hidden = true;
  review.innerHTML = '<h3 class="review-title">Check your request</h3><p class="review-sub">Make sure everything looks right. You can go back and change anything.</p><dl class="review-list"></dl>';
  steps[steps.length - 1].after(review);
  var reviewList = review.querySelector('.review-list');

  // Navigation
  var nav = document.createElement('div');
  nav.className = 'step-nav';
  nav.innerHTML = '<button type="button" class="btn-back">&larr; Back</button><button type="button" class="btn-next">Next &rarr;</button>';
  sendBtn.parentNode.insertBefore(nav, sendBtn);
  var backBtn = nav.querySelector('.btn-back');
  var nextBtn = nav.querySelector('.btn-next');

  function fieldOf(el) { return el.closest('.field'); }

  function setError(el, text) {
    var f = fieldOf(el);
    var e = f && f.querySelector('.err-msg');
    if (text) {
      f.classList.add('is-invalid');
      el.setAttribute('aria-invalid', 'true');
    } else {
      f.classList.remove('is-invalid');
      el.removeAttribute('aria-invalid');
    }
    if (e) { e.textContent = text || ''; }
  }

  function validate(el) {
    var v = el.value.trim();
    if (el.required && !v) { return 'Please fill in this field.'; }
    if (el.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { return 'Enter an email like name@company.com.'; }
    if (el.type === 'tel' && v && !/^[0-9+()\-.\s]{7,}$/.test(v)) { return 'Enter a phone number, for example (732) 470-0033.'; }
    return '';
  }

  validated.forEach(function (el) {
    el.addEventListener('blur', function () { setError(el, validate(el)); });
    el.addEventListener('input', function () {
      if (fieldOf(el).classList.contains('is-invalid')) { setError(el, validate(el)); }
    });
  });

  msg.addEventListener('input', function () {
    var n = msg.value.length;
    count.textContent = n + ' / ' + MAX;
    count.classList.toggle('over', n > MAX);
    var err = fieldOf(msg).querySelector('.err-msg');
    err.textContent = n > MAX ? 'Please keep your message under ' + MAX + ' characters.' : '';
  });

  function syncInterests() {
    var picked = [].map.call(form.querySelectorAll('input[name=interest_choice]:checked'), function (c) { return c.value; });
    interests.value = picked.length ? picked.join(', ') : 'Not specified';
  }
  form.querySelectorAll('input[name=interest_choice]').forEach(function (c) {
    c.addEventListener('change', function () {
      syncInterests();
      var chips = c.closest('.chips');
      if (chips) { chips.classList.add('bump'); setTimeout(function () { chips.classList.remove('bump'); }, 250); }
    });
  });

  function showAlert(text) { alertBox.textContent = text; alertBox.classList.add('show'); }
  function hideAlert() { alertBox.textContent = ''; alertBox.classList.remove('show'); }

  function validateStep(i) {
    var bad = null;
    [].forEach.call(steps[i].querySelectorAll('input[required], input[type=email], input[type=tel]'), function (el) {
      var t = validate(el);
      setError(el, t);
      if (t && !bad) { bad = el; }
    });
    if (i === 1 && msg.value.length > MAX) { bad = bad || msg; }
    if (bad) { bad.focus(); }
    return !bad;
  }

  function val(id) {
    var el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  function collect() {
    syncInterests();
    var i = interests.value === 'Not specified' ? '' : interests.value;
    return {
      name: val('name'), email: val('email'), company: val('company'), phone: val('phone'),
      role: val('role'), service: val('service'), storage: val('storage'),
      application: val('application'), message: val('message'), interests: i
    };
  }

  function buildReview() {
    var d = collect();
    var rows = [
      ['Name', d.name], ['Work email', d.email], ['Company', d.company], ['Phone', d.phone],
      ['Role', d.role], ['Need', d.service], ['Data stored', d.storage], ['Application', d.application],
      ['Looking for', d.interests], ['Message', d.message]
    ];
    reviewList.innerHTML = '';
    rows.forEach(function (r) {
      if (!r[1]) { return; }
      var dt = document.createElement('dt');
      dt.textContent = r[0];
      var dd = document.createElement('dd');
      dd.textContent = r[1];
      reviewList.appendChild(dt);
      reviewList.appendChild(dd);
    });
  }

  function show(i, noScroll) {
    current = i;
    steps.forEach(function (fs, idx) { fs.hidden = idx !== i; });
    review.hidden = i !== LAST;
    consent.hidden = i !== LAST;
    sendBtn.hidden = i !== LAST;
    backBtn.hidden = i === 0;
    nextBtn.hidden = i === LAST;
    [].forEach.call(ol.children, function (li, idx) {
      li.classList.toggle('done', idx < i);
      li.classList.toggle('current', idx === i);
    });
    fill.style.width = (i / LAST * 100) + '%';
    if (i === LAST) { buildReview(); }
    if (!noScroll) {
      var top = wrapper.getBoundingClientRect().top + window.pageYOffset - 120;
      window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
    }
  }

  nextBtn.addEventListener('click', function () {
    hideAlert();
    if (validateStep(current)) { show(current + 1); }
  });
  backBtn.addEventListener('click', function () {
    hideAlert();
    show(current - 1);
  });

  function showSuccess(name, email) {
    document.getElementById('success-name').textContent = name ? ', ' + name.split(/\s+/)[0] : '';
    var who = document.getElementById('success-email');
    if (who) { who.textContent = email || 'the email you gave us'; }
    wrapper.hidden = true;
    form.hidden = true;
    status.hidden = false;
    var h = status.querySelector('h2');
    if (h) { h.focus({ preventScroll: true }); }
    status.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  }

  function resetForm() {
    form.reset();
    count.textContent = '0 / ' + MAX;
    syncInterests();
    status.hidden = true;
    form.hidden = false;
    wrapper.hidden = false;
    show(0, true);
    form.querySelector('input').focus();
  }

  status.querySelector('[data-again]').addEventListener('click', resetForm);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    hideAlert();

    // Enter key on an earlier step moves forward instead of sending
    if (current < LAST) {
      if (validateStep(current)) { show(current + 1); }
      return;
    }

    // Spam trap: quietly show success, send nothing
    var trap = form.querySelector('input[name=botcheck]');
    if (trap && trap.checked) { showSuccess('', ''); return; }

    var d = collect();
    var payload = {
      name: d.name, email: d.email, company: d.company, phone: d.phone, role: d.role,
      service: d.service, storage: d.storage, interests: d.interests, application: d.application,
      message: d.message
    };

    sendBtn.disabled = true;
    form.classList.add('is-loading');
    label.textContent = 'Sending';

    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          if (!res.ok) { throw new Error(data.error || 'failed'); }
          return data;
        });
      })
      .then(function () { showSuccess(d.name, d.email); })
      .catch(function (err) {
        var msgText = err && err.message && err.message !== 'failed'
          ? err.message
          : 'Your request did not send. Check your connection and try again, or call (732) 470-0033.';
        showAlert(msgText);
      })
      .then(function () {
        sendBtn.disabled = false;
        form.classList.remove('is-loading');
        label.textContent = 'Send request';
      });
  });

  syncInterests();
  show(0, true);
})();
