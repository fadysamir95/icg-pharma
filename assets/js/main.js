/* ICG Pharma – site behaviour (vanilla JS, no dependencies). */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- Local preview (file://): folders do not resolve to index.html, so add it ---------- */
  if (location.protocol === 'file:') {
    $$('a[href]').forEach((a) => {
      const h = a.getAttribute('href');
      if (/^(https?:|mailto:|tel:|#)/.test(h)) return;
      const m = h.match(/^([^#?]*)(.*)$/);
      if (m[1] === '' || m[1].endsWith('/')) a.setAttribute('href', (m[1] || './') + 'index.html' + m[2]);
    });
  }

  /* ---------- Navigation ---------- */
  const toggle = $('.nav-toggle');
  const nav = $('#primary-nav');
  const desktop = window.matchMedia('(min-width: 992px)');

  const setNav = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  };
  const closeSubs = (except) =>
    $$('.sub-toggle').forEach((b) => {
      if (b === except) return;
      b.setAttribute('aria-expanded', 'false');
      document.getElementById(b.getAttribute('aria-controls')).hidden = true;
    });

  toggle?.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
  $$('.sub-toggle').forEach((b) =>
    b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') !== 'true';
      closeSubs(b);
      b.setAttribute('aria-expanded', String(open));
      document.getElementById(b.getAttribute('aria-controls')).hidden = !open;
    })
  );
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const openSub = $('.sub-toggle[aria-expanded="true"]');
    if (openSub) { closeSubs(); openSub.focus(); return; }
    if (toggle && toggle.getAttribute('aria-expanded') === 'true' && !desktop.matches) { setNav(false); toggle.focus(); }
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.has-sub')) closeSubs();
  });
  desktop.addEventListener('change', () => { setNav(false); closeSubs(); });

  /* ---------- Forms ---------- */
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const MAX_FILE = 5 * 1024 * 1024;

  const validate = (el) => {
    const label = $(`label[for="${el.id}"]`)?.firstChild?.textContent.trim() || 'This field';
    let msg = '';
    if (el.type === 'file') {
      const f = el.files[0];
      if (el.required && !f) msg = 'Please attach your CV.';
      else if (f && !/\.(pdf|docx?)$/i.test(f.name)) msg = 'Please upload a PDF or Word document.';
      else if (f && f.size > MAX_FILE) msg = 'The file is larger than 5 MB.';
    } else if (el.required && !el.value.trim()) msg = `${label} is required.`;
    else if (el.type === 'email' && el.value && !EMAIL.test(el.value.trim())) msg = 'Enter a valid email address, for example name@example.com.';
    else if (el.type === 'tel' && el.value && !/^[+\d][\d\s()-]{6,}$/.test(el.value.trim())) msg = 'Enter a valid phone number.';
    const err = document.getElementById(`${el.id}-err`);
    err.textContent = msg;
    err.hidden = !msg;
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  };

  $$('form[data-form]').forEach((form) => {
    const fields = $$('input, textarea', form);
    const status = $('.form-status', form);
    const show = (state, text) => {
      status.hidden = false;
      status.dataset.state = state;
      status.textContent = text;
      status.focus();
    };
    fields.forEach((f) => f.addEventListener('blur', () => f.value || f.files?.length || f.getAttribute('aria-invalid') ? validate(f) : null));
    fields.forEach((f) => f.addEventListener('input', () => f.getAttribute('aria-invalid') === 'true' && validate(f)));

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      status.hidden = true;
      const invalid = fields.filter((f) => !validate(f));
      if (invalid.length) {
        invalid[0].focus();
        show('error', `Please correct ${invalid.length} ${invalid.length === 1 ? 'field' : 'fields'} and try again.`);
        invalid[0].focus();
        return;
      }
      const endpoint = form.dataset.endpoint;
      if (!endpoint) {
        show('error', 'This form is not connected to a mail service yet, so your message was not sent. Please try again later or use the contact details on this page.');
        return;
      }
      const btn = $('button[type="submit"]', form);
      btn.disabled = true;
      try {
        const res = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        show('success', 'Thank you. Your message has been sent and we will get back to you soon.');
      } catch {
        show('error', 'Sorry, something went wrong and your message was not sent. Please try again later.');
      } finally {
        btn.disabled = false;
      }
    });
  });
})();
