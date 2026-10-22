/* Call-back form: no server needed. Checks the required fields, then opens
   the visitor's email app with the request written out. */
(function () {
  'use strict';
  var form = document.querySelector('[data-callback]');
  if (!form) return;
  var TO = 'dhananjay.s@subhasripigments.com';
  var note = form.querySelector('[data-callback-note]');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var missing = [];
    ['name', 'phone'].forEach(function (key) {
      var input = form.elements[key];
      var bad = !input.value.trim();
      input.closest('.field').classList.toggle('is-invalid', bad);
      input.setAttribute('aria-invalid', String(bad));
      if (bad) missing.push(input);
    });
    if (missing.length) {
      note.textContent = 'Please add your name and phone number so we can call you.';
      missing[0].focus();
      return;
    }
    var products = Array.prototype.slice.call(form.querySelectorAll('input[name="product"]:checked'))
      .map(function (c) { return c.value; });
    var v = function (k) { return form.elements[k].value.trim(); };
    var body = [
      'Please call me back.',
      '',
      'Name: ' + v('name'),
      'Company: ' + (v('company') || '-'),
      'Phone: ' + v('phone'),
      'Interested in: ' + (products.join(', ') || '-'),
      '',
      v('message')
    ].join('\n');
    var subject = 'Call back request' + (v('company') ? ' – ' + v('company') : '');
    window.location.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    note.textContent = 'Your email app should open with the request ready to send.';
  });
})();
