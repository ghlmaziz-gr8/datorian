// Contact page: validation, live character count, interest chips, and an
// in-page submit to Web3Forms with success and error states.
(function () {
  var form = document.getElementById('contact-form');
  if (!form) { return; }

  var status = document.getElementById('form-status');
  var alertBox = document.getElementById('form-alert');
  var submitBtn = form.querySelector('.btn-send');
  var label = submitBtn.querySelector('.btn-label');
  var msg = document.getElementById('message');
  var count = document.getElementById('msg-count');
  var interests = document.getElementById('interests');
  var MAX = 1000;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var validated = form.querySelectorAll('input[required], input[type=email], input[type=tel]');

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
    var f = fieldOf(msg);
    f.querySelector('.err-msg').textContent = n > MAX ? 'Please keep your message under ' + MAX + ' characters.' : '';
  });

  function syncInterests() {
    var picked = [].map.call(form.querySelectorAll('input[name=interest_choice]:checked'), function (c) { return c.value; });
    interests.value = picked.length ? picked.join(', ') : 'Not specified';
  }
  form.querySelectorAll('input[name=interest_choice]').forEach(function (c) { c.addEventListener('change', syncInterests); });

  function showAlert(text) { alertBox.textContent = text; alertBox.classList.add('show'); }
  function hideAlert() { alertBox.textContent = ''; alertBox.classList.remove('show'); }

  function showSuccess(name) {
    document.getElementById('success-name').textContent = name ? ', ' + name : '';
    form.hidden = true;
    status.hidden = false;
    form.reset();
    count.textContent = '0 / ' + MAX;
    syncInterests();
    var h = status.querySelector('h2');
    h.focus({ preventScroll: true });
    status.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  }

  status.querySelector('[data-again]').addEventListener('click', function () {
    status.hidden = true;
    form.hidden = false;
    form.querySelector('input').focus();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    hideAlert();

    var firstBad = null;
    validated.forEach(function (el) {
      var t = validate(el);
      setError(el, t);
      if (t && !firstBad) { firstBad = el; }
    });
    if (msg.value.length > MAX) { firstBad = firstBad || msg; }
    if (firstBad) {
      firstBad.focus();
      return;
    }

    syncInterests();
    var name = document.getElementById('name').value.trim().split(/\s+/)[0];
    submitBtn.disabled = true;
    form.classList.add('is-loading');
    label.textContent = 'Sending';

    fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok || j.success === false) { throw new Error(j.message || 'Send failed'); }
          return j;
        });
      })
      .then(function () { showSuccess(name); })
      .catch(function () {
        showAlert('Your request did not send. Check your connection and try again, or call (732) 470-0033 and we will take it from there.');
      })
      .then(function () {
        submitBtn.disabled = false;
        form.classList.remove('is-loading');
        label.textContent = 'Send request';
      });
  });
})();
