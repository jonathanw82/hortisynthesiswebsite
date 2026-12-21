/* Hortisynthesis — page interactions. No dependencies. */
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ── Nav: solid on scroll, mobile menu, current-section highlight ───── */
  const nav = $('#nav');
  const toggle = $('#nav-toggle');
  const hero = $('.hero');

  const setSolid = () => nav.classList.toggle('nav--solid', window.scrollY > hero.offsetHeight - 90);
  setSolid();
  window.addEventListener('scroll', setSolid, { passive: true });

  const closeMenu = () => {
    nav.classList.remove('nav--open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  };
  toggle.addEventListener('click', () => {
    const open = !nav.classList.contains('nav--open');
    nav.classList.toggle('nav--open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  $$('#nav-links a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  const navLinks = $$('#nav-links a:not(.btn)');
  const sectionObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      navLinks.forEach(a => a.classList.toggle('is-current', a.getAttribute('href') === '#' + entry.target.id));
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['mission', 'synthesis', 'lichen', 'story', 'founder', 'contact'].forEach(id => {
    const el = document.getElementById(id);
    if (el) sectionObserver.observe(el);
  });

  /* ── Scroll reveal ─────────────────────────────────────────────────── */
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('[data-reveal], #synth').forEach(el => revealObserver.observe(el));

  /* ── Hero rotating word ────────────────────────────────────────────── */
  const words = $$('.rotator__word');
  if (words.length > 1 && !reduced) {
    let i = 0;
    setInterval(() => {
      if (document.hidden) return;
      const prev = words[i];
      i = (i + 1) % words.length;
      prev.classList.remove('is-active');
      prev.classList.add('is-leaving');
      words[i].classList.add('is-active');
      setTimeout(() => prev.classList.remove('is-leaving'), 650);
    }, 2600);
  }

  /* ── Counters ──────────────────────────────────────────────────────── */
  const counterObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      counterObserver.unobserve(entry.target);
      const el = entry.target;
      const end = Number(el.dataset.count);
      if (reduced || end === 0) { el.textContent = String(end); continue; }
      const dur = 1600, t0 = performance.now();
      const tick = now => {
        const t = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = String(Math.round(end * eased));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(el => counterObserver.observe(el));

  /* ── Lichen tabs: ARIA tabs + autoplay with progress bar ───────────── */
  const tabRoot = $('#lichen-tabs');
  if (tabRoot) {
    const tabs = $$('[role="tab"]', tabRoot);
    const panels = $$('[role="tabpanel"]', tabRoot);
    const DURATION = 7000;
    let current = 0, elapsed = 0, last = 0, paused = false, userTook = false, inView = false;

    const select = (idx, focus) => {
      current = (idx + tabs.length) % tabs.length;
      elapsed = 0;
      tabs.forEach((t, n) => {
        const on = n === current;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        t.style.setProperty('--p', on && !userTook && !reduced ? 0 : 1);
      });
      panels.forEach((p, n) => {
        const on = n === current;
        p.hidden = !on;
        p.classList.toggle('is-active', on);
      });
      if (focus) tabs[current].focus();
    };

    tabs.forEach((t, n) => {
      t.addEventListener('click', () => { userTook = true; select(n); });
      t.addEventListener('keydown', e => {
        const map = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
        if (e.key in map) { e.preventDefault(); userTook = true; select(current + map[e.key], true); }
        else if (e.key === 'Home') { e.preventDefault(); userTook = true; select(0, true); }
        else if (e.key === 'End') { e.preventDefault(); userTook = true; select(tabs.length - 1, true); }
      });
    });

    tabRoot.addEventListener('pointerenter', () => { paused = true; });
    tabRoot.addEventListener('pointerleave', () => { paused = false; });
    tabRoot.addEventListener('focusin', () => { paused = true; });
    tabRoot.addEventListener('focusout', () => { paused = false; });
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; }, { threshold: 0.35 }).observe(tabRoot);

    if (!reduced) {
      const step = now => {
        const dt = last ? now - last : 0;
        last = now;
        if (!userTook && !paused && inView && !document.hidden) {
          elapsed += dt;
          tabs[current].style.setProperty('--p', Math.min(1, elapsed / DURATION).toFixed(4));
          if (elapsed >= DURATION) select(current + 1);
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
    select(0);
  }

  /* ── Story timeline: line draws with scroll ────────────────────────── */
  const timeline = $('#timeline');
  if (timeline) {
    let ticking = false;
    const update = () => {
      ticking = false;
      const r = timeline.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = (vh * 0.6 - r.top) / r.height;
      timeline.style.setProperty('--progress', Math.max(0, Math.min(1, p)).toFixed(3));
    };
    if (reduced) timeline.style.setProperty('--progress', 1);
    else {
      window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
      update();
    }
  }

  /* ── Pointer effects (desktop only) ────────────────────────────────── */
  if (finePointer && !reduced) {
    // Spotlight that follows the cursor across cards.
    $$('.card').forEach(card => card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--x', `${e.clientX - r.left}px`);
      card.style.setProperty('--y', `${e.clientY - r.top}px`);
    }));

    // 3D tilt on the founder photo.
    $$('[data-tilt]').forEach(el => {
      const frame = $('.founder__frame', el);
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        frame.style.setProperty('--ry', `${px * 10}deg`);
        frame.style.setProperty('--rx', `${-py * 10}deg`);
      });
      el.addEventListener('pointerleave', () => {
        frame.style.setProperty('--ry', '0deg');
        frame.style.setProperty('--rx', '0deg');
      });
    });

    // Magnetic primary buttons.
    $$('.btn--sun').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty('--bx', `${(e.clientX - r.left - r.width / 2) * 0.18}px`);
        btn.style.setProperty('--by', `${(e.clientY - r.top - r.height / 2) * 0.25}px`);
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.setProperty('--bx', '0px');
        btn.style.setProperty('--by', '0px');
      });
    });
  }

  /* ── Contact form ──────────────────────────────────────────────────── */
  // Fill these in from the EmailJS dashboard to send directly from the page (see CLAUDE.md).
  // While they're empty, submitting opens the visitor's email app with the message pre-filled.
  const EMAILJS = { publicKey: 'UbzXQkbpbHmzuTMvv', serviceId: 'service_mzpzoun', templateId: 'template_bkc5nzs' };
  const CONTACT_EMAIL = 'hortisynthesis@gmail.com';
  const EMAILJS_SRC = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4.4.1/dist/email.min.js';
  const EMAILJS_SRI = 'sha384-SALc35EccAf6RzGw4iNsyj7kTPr33K7RoGzYu+7heZhT8s0GZouafRiCg1qy44AS';

  const form = $('#contact-form');
  const status = $('#form-status');
  const useEmailJS = Boolean(EMAILJS.publicKey && EMAILJS.serviceId && EMAILJS.templateId);
  let emailjsReady = null;

  const loadEmailJS = () => emailjsReady ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = EMAILJS_SRC;
    s.integrity = EMAILJS_SRI;
    s.crossOrigin = 'anonymous';
    s.onload = () => { window.emailjs.init({ publicKey: EMAILJS.publicKey }); resolve(window.emailjs); };
    s.onerror = () => { emailjsReady = null; reject(new Error('EmailJS failed to load')); };
    document.head.appendChild(s);
  });
  if (useEmailJS) form.addEventListener('focusin', () => loadEmailJS().catch(() => {}), { once: true });

  const setStatus = (msg, kind) => {
    status.textContent = msg;
    status.className = 'form__status' + (kind ? ` is-${kind}` : '');
  };

  const validate = () => {
    let ok = true;
    for (const input of $$('input[required], textarea[required]', form)) {
      const field = input.closest('.field');
      const valid = input.value.trim() !== '' && input.checkValidity();
      field.classList.toggle('is-invalid', !valid);
      if (!valid && ok) { input.focus(); ok = false; }
    }
    return ok;
  };
  $$('input, textarea', form).forEach(el => el.addEventListener('input', () => el.closest('.field')?.classList.remove('is-invalid')));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (form.website.value) return; // honeypot: bots fill hidden fields
    if (!validate()) { setStatus('Please fill in your name, a valid email and a message.', 'err'); return; }

    const data = {
      from_name: form.from_name.value.trim(),
      from_email: form.from_email.value.trim(),
      company: form.company.value.trim(),
      message: form.message.value.trim(),
    };

    // The EmailJS template (docs/emailjs-template.html) always shows Company, so never send it blank.
    const emailData = { ...data, company: data.company || 'Not given' };

    if (!useEmailJS) {
      const body = `${data.message}\n\n— ${data.from_name}${data.company ? `, ${data.company}` : ''}\n${data.from_email}`;
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Website enquiry from ${data.from_name}`)}&body=${encodeURIComponent(body)}`;
      setStatus('Opening your email app. If nothing happens, email us directly at ' + CONTACT_EMAIL + '.', 'ok');
      return;
    }

    const button = $('button[type="submit"]', form);
    button.disabled = true;
    setStatus('Sending…');
    try {
      const emailjs = await loadEmailJS();
      await emailjs.send(EMAILJS.serviceId, EMAILJS.templateId, emailData);
      form.reset();
      setStatus("Thanks, your message is on its way. We'll be in touch soon.", 'ok');
    } catch {
      setStatus(`Sorry, that didn't send. Please email us at ${CONTACT_EMAIL}.`, 'err');
    } finally {
      button.disabled = false;
    }
  });

  /* ── Footer year ───────────────────────────────────────────────────── */
  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
