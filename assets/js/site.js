/* mulamomma.org: static-site behaviour (menu, inquiry form). No tracking IDs here. */
(function () {

  /* Inquiry form: validates, then opens a pre-addressed email (no server needed). */
  function wireMailtoForm(form, opts) {
    if (!form) return;
    var status = document.createElement('p');
    status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
    status.className = opts.statusClass || '';
    status.style.marginTop = '1rem';
    var submit = form.querySelector('[type=submit]');
    (submit && submit.parentNode === form ? submit : form.lastElementChild).insertAdjacentElement('afterend', status);
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      form.querySelectorAll('[required]').forEach(function (f) {
        var v = (f.value || '').trim();
        var ok = v !== '' && (f.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
        f.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok && !bad) bad = f;
      });
      if (bad) { status.textContent = 'Please complete the required fields.'; bad.focus(); return; }
      var lines = [];
      form.querySelectorAll('input, select, textarea').forEach(function (f) {
        if (!f.name || f.type === 'hidden' || f.name === 'website') return;
        var v = (f.value || '').trim(); if (!v) return;
        var lab = f.id && form.querySelector('label[for="' + f.id + '"]');
        lines.push(((lab && lab.textContent.trim()) || f.name) + ': ' + v);
      });
      var subject = opts.subject(form);
      var body = (opts.intro || 'Hello,') + '\n\n' + lines.join('\n') + '\n\nSent from the inquiry form at ' + location.hostname;
      var href = 'mailto:' + opts.to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      if (window.dataLayer) window.dataLayer.push({ event: opts.event || 'inquiry_submit' });
      window.location.href = href;
      status.textContent = 'Your email app should now be open with your inquiry ready to send. If it did not open, email ' + opts.to + ' or copy your details: ';
      var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Copy details';
      b.style.textDecoration = 'underline'; b.style.marginLeft = '.3rem';
      b.addEventListener('click', function () {
        var t = 'To: ' + opts.to + '\nSubject: ' + subject + '\n\n' + body;
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(function () { b.textContent = 'Copied'; });
        else window.prompt('Copy this:', t);
      });
      status.appendChild(b);
    });
  }

  /* Mobile menu: rebuilt from the desktop navigation links */
  document.querySelectorAll('header button[aria-label="Open menu"]').forEach(function (btn) {
    var header = btn.closest('header');
    var links = Array.prototype.slice.call(header.querySelectorAll('nav a'));
    if (!links.length) return;
    var panel = document.createElement('div');
    panel.className = 'md:hidden border-t border-sage/20'; panel.style.backgroundColor = '#f8f8f8'; panel.hidden = true; panel.id = 'mobile-menu';
    var nav = document.createElement('nav'); nav.className = 'max-w-6xl mx-auto px-6 py-4 flex flex-col gap-3'; nav.setAttribute('aria-label', 'Mobile');
    var cta = null;
    links.forEach(function (a) {
      var isBook = /book/i.test(a.textContent) && /#speaking|#inquiry/.test(a.getAttribute('href'));
      var n = document.createElement('a'); n.href = a.getAttribute('href');
      if (isBook) { cta = n; n.textContent = 'Book Rehana'; n.className = 'inline-flex items-center justify-center min-h-[44px] px-5 rounded-sm bg-taupe text-charcoal text-sm hover:opacity-90 transition-opacity mt-2'; n.style.fontWeight = '600'; }
      else { n.textContent = a.textContent.trim(); n.className = 'text-sm text-charcoal hover:text-sage transition-colors py-2'; nav.appendChild(n); }
      n.style.fontFamily = 'var(--font-display)';
    });
    if (cta) nav.appendChild(cta);
    panel.appendChild(nav); header.appendChild(panel);
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'mobile-menu');
    var openIcon = btn.innerHTML;
    var closeIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>';
    function set(open) { panel.hidden = !open; btn.setAttribute('aria-expanded', String(open)); btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); btn.innerHTML = open ? closeIcon : openIcon; }
    btn.addEventListener('click', function () { set(panel.hidden); });
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') set(false); });
  });

  wireMailtoForm(document.querySelector('#inquiry form'), {
    to: 'rehana@mulamomma.org', event: 'speaking_inquiry_submit', statusClass: 'text-sm text-charcoal/80',
    intro: 'Hello Rehana,\n\nI would like to ask about a speaking engagement.',
    subject: function (f) { var v = function (n) { var el = f.querySelector('[name=' + n + ']'); return el ? el.value.trim() : ''; };
      return 'Speaking inquiry: ' + (v('eventName') || v('organization') || v('name')); }
  });
})();
