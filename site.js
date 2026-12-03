// Shared behaviour for Kande VendTech inner pages (templates)
  // Mobile menu (kept from the original: #mobile-menu-btn toggles #mobile-menu)
  document.getElementById('mobile-menu-btn').addEventListener('click', function() {
    const menu = document.getElementById('mobile-menu');
    menu.classList.toggle('hidden');
    this.setAttribute('aria-expanded', String(!menu.classList.contains('hidden')));
  });

  // Anchor links close the mobile menu (kept); smooth scrolling now comes from CSS
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function () {
      document.getElementById('mobile-menu').classList.add('hidden');
    });
  });

  // One open dropdown at a time; Escape and outside clicks close it
  const menus = document.querySelectorAll('[data-menu]');
  menus.forEach((d) => d.addEventListener('toggle', () => { if (d.open) menus.forEach((o) => { if (o !== d) o.open = false; }); }));
  document.addEventListener('click', (e) => menus.forEach((d) => { if (!d.contains(e.target)) d.open = false; }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') menus.forEach((d) => { if (d.open) { d.open = false; d.querySelector('summary').focus(); } }); });

  // Retracting bar: hides on scroll down, returns on scroll up
  (() => {
    const head = document.querySelector('[data-head]');
    let last = window.scrollY, ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const menuOpen = !document.getElementById('mobile-menu').classList.contains('hidden') || [...menus].some((d) => d.open);
        head.classList.toggle('is-retracted', y > last && y > 240 && !menuOpen && !head.contains(document.activeElement));
        last = y; ticking = false;
      });
    }, { passive: true });
  })();

  // Mobile sticky bar: shows once the page hero is passed, hides at the closing call to action
  (() => {
    const bar = document.querySelector('[data-sticky-cta]');
    const hero = document.querySelector('.page-hero'), close = document.querySelector('[data-close]');
    if (!bar || !hero || !('IntersectionObserver' in window)) return;
    const seen = { hero: true, close: false };
    const sync = () => { bar.hidden = seen.hero || seen.close; };
    new IntersectionObserver(([e]) => { seen.hero = e.isIntersecting; sync(); }).observe(hero);
    if (close) new IntersectionObserver(([e]) => { seen.close = e.isIntersecting; sync(); }, { rootMargin: '0px 0px -20% 0px' }).observe(close);
  })();


// Form: inline errors and a sending state (the web3forms POST and redirect are unchanged)
(() => {
  const form = document.querySelector('form.form[action*="web3forms"]');
  if (!form) return;
  const btn = form.querySelector('button[type="submit"]');
  const status = form.querySelector('.form__status');
  const messages = { name: 'Please add your name.', email: 'Please add an email address, like name@company.com.', phone: 'Please add a phone number so we can reach you.', site_city: 'Please add the city your site is in.' };
  form.setAttribute('novalidate', '');
  const check = (input) => {
    const ok = input.checkValidity();
    if (ok) input.removeAttribute('aria-invalid'); else input.setAttribute('aria-invalid', 'true');
    let help = document.getElementById(input.id + '-err');
    if (!ok) {
      if (!help) { help = document.createElement('p'); help.id = input.id + '-err'; help.className = 'field__error'; input.insertAdjacentElement('afterend', help); }
      help.textContent = messages[input.name] || 'Please check this field.';
      input.setAttribute('aria-describedby', help.id);
    } else if (help) { help.textContent = ''; input.removeAttribute('aria-describedby'); }  // keep the line so the button does not move under the pointer
    return ok;
  };
  form.querySelectorAll('[required]').forEach((i) => i.addEventListener('blur', () => { if (i.hasAttribute('aria-invalid') || i.value) check(i); }));
  form.addEventListener('submit', (e) => {
    const bad = [...form.querySelectorAll('[required]')].filter((i) => !check(i));
    if (bad.length) { e.preventDefault(); if (status) status.textContent = 'Please fix the highlighted fields.'; bad[0].focus(); return; }
    btn.setAttribute('aria-busy', 'true'); btn.textContent = 'Sending…';
    if (status) status.textContent = 'Sending your request…';
    setTimeout(() => { if (btn.getAttribute('aria-busy') === 'true') { btn.removeAttribute('aria-busy'); btn.textContent = btn.dataset.label; if (status) status.textContent = 'This is taking longer than usual. Try again, or call (725) 228-8822.'; } }, 15000);
  });
})();
