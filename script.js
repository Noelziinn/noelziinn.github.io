/* =========================================================
   NOELZINM SCOTT — PORTFÓLIO (interações)
   ========================================================= */
(function () {
  'use strict';

  const body = document.body;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- LOADER / ABERTURA ---------- */
  const loader = document.getElementById('loader');
  const duration = reduceMotion ? 400 : 2600;

  function finishLoading() {
    if (!loader || loader.classList.contains('hidden')) return;
    // estilo Netflix/Disney+: a abertura apenas desvanece
    loader.classList.add('hidden');
    body.classList.remove('is-loading');
    body.classList.add('loaded');
    setTimeout(() => { if (loader) loader.style.display = 'none'; }, 1500);
  }

  setTimeout(finishLoading, duration);

  /* ---------- HEADER ---------- */
  const header = document.getElementById('header');
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('menuToggle');

  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 30);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- NAV ACTIVE ---------- */
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = [...nav.querySelectorAll('.nav-link')];

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = '#' + entry.target.id;
      navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === id));
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  sections.forEach(section => navObserver.observe(section));

  /* ---------- REVEAL ON SCROLL ---------- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  [...document.querySelectorAll('.reveal')].filter(el => !el.closest('.hero')).forEach(el => revealObserver.observe(el));

  /* ---------- TILT 3D ---------- */
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.tilt').forEach(card => {
      const initialRX = getComputedStyle(card).getPropertyValue('--rx').trim() || '0deg';
      const initialRY = getComputedStyle(card).getPropertyValue('--ry').trim() || '0deg';

      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--rx', (-y * 12).toFixed(2) + 'deg');
        card.style.setProperty('--ry', (x * 14).toFixed(2) + 'deg');
        card.style.setProperty('--tz', '18px');
      });

      card.addEventListener('mouseleave', () => {
        card.style.setProperty('--rx', initialRX);
        card.style.setProperty('--ry', initialRY);
        card.style.setProperty('--tz', '0px');
      });
    });

    /* parallax suave no visual do hero */
    const heroVisual = document.getElementById('heroVisual');
    if (heroVisual) {
      heroVisual.addEventListener('mousemove', (e) => {
        const r = heroVisual.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        heroVisual.querySelectorAll('[data-depth]').forEach(el => {
          const d = parseFloat(el.dataset.depth) || 12;
          el.style.setProperty('--mx', (x * d).toFixed(1) + 'px');
          el.style.setProperty('--my', (y * d).toFixed(1) + 'px');
        });
      });
      heroVisual.addEventListener('mouseleave', () => {
        heroVisual.querySelectorAll('[data-depth]').forEach(el => {
          el.style.setProperty('--mx', '0px');
          el.style.setProperty('--my', '0px');
        });
      });
    }

    /* cursor glow */
    const glow = document.getElementById('cursorGlow');
    let gx = 0, gy = 0, cx = 0, cy = 0;
    window.addEventListener('mousemove', (e) => { gx = e.clientX; gy = e.clientY; }, { passive: true });
    (function followCursor() {
      cx += (gx - cx) * 0.12;
      cy += (gy - cy) * 0.12;
      if (glow) glow.style.transform = `translate(${cx - 210}px, ${cy - 210}px)`;
      requestAnimationFrame(followCursor);
    })();
  }

  /* ---------- ANO ---------- */
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- CONTADOR DE VISITAS ---------- */
  function initVisitCounter() {
    const box = document.querySelector('[data-visit-counter]');
    if (!box) return;
    const api = (box.dataset.api || '').trim().replace(/\/+$/, '');
    const countEl = document.getElementById('visitCount');
    const onlineEl = document.getElementById('onlineCount');
    if (!api || !countEl) return;

    function getVisitorId() {
      const key = 'nv_visitor_id';
      try {
        let id = localStorage.getItem(key);
        if (!id || !/^[a-zA-Z0-9_-]{8,64}$/.test(id)) {
          const random = window.crypto && window.crypto.randomUUID
            ? window.crypto.randomUUID()
            : 'v' + Date.now() + Math.random().toString(36).slice(2);
          id = random.replace(/-/g, '');
          localStorage.setItem(key, id);
        }
        return id;
      } catch (_) {
        return 'anon-' + Math.random().toString(36).slice(2);
      }
    }

    fetch(api + '/api/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitorId: getVisitorId() }),
      keepalive: true,
    })
      .then(res => (res.ok ? res.json() : Promise.reject()))
      .then(data => {
        const total = typeof data.total === 'number' ? data.total : null;
        const online = typeof data.online === 'number' ? data.online : null;
        if (total !== null) countEl.textContent = total.toLocaleString('pt-BR');
        if (onlineEl && online !== null) onlineEl.textContent = String(online);
        if (total !== null) {
          box.title = total.toLocaleString('pt-BR') + ' visita(s)'
            + (online !== null ? ' · ' + online + ' online agora' : '');
        }
      })
      .catch(() => {
        /* API indisponível: mantém o contador em "—" sem afetar o site */
      });
  }
  initVisitCounter();
})();
