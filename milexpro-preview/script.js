// ═══════════════════════════════════════════════════════════
// MILEXPRO(TM): "Editorial Material" (Trade Reskin of V3)
// Hash SPA navigation · scroll reveals · count-ups · scrollytelling
// ═══════════════════════════════════════════════════════════

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PAGES = ['home', 'milex', 'science', 'envelope', 'compliance', 'partner', 'plans'];
  // Multi-page (GHL) build sets <html data-static-page="...">; nav links are real URLs there.
  const STATIC_PAGE = document.documentElement.getAttribute('data-static-page');

  // ───── SPA NAVIGATION (hash-based) ─────
  function currentPageFromHash() {
    if (STATIC_PAGE) return STATIC_PAGE;
    const hash = window.location.hash.replace(/^#\/?/, '');
    return PAGES.includes(hash) ? hash : 'home';
  }

  function showPage(page, scrollTop = true) {
    document.querySelectorAll('.page').forEach((p) => {
      p.classList.toggle('active', p.dataset.page === page);
    });
    document.querySelectorAll('.nav-link, .menu-link').forEach((link) => {
      link.classList.toggle('active', link.dataset.page === page);
    });
    closeMenu();
    if (scrollTop) window.scrollTo({ top: 0, behavior: 'instant' });
    restartHeroAnimation(document.querySelector('.page.active'));
    // Re-arm observers for the newly shown page
    setTimeout(() => {
      initReveals();
      initScrolly();
    }, 60);
  }

  if (!STATIC_PAGE) window.addEventListener('hashchange', () => showPage(currentPageFromHash()));

  function restartHeroAnimation(page) {
    if (!page || prefersReducedMotion) return;
    page.querySelectorAll('.hero-stagger').forEach((el) => {
      el.style.animation = 'none';
    });
    const media = page.querySelector('.hero-media img');
    if (media) media.style.animation = 'none';
    void page.offsetHeight; // force reflow
    page.querySelectorAll('.hero-stagger').forEach((el) => {
      el.style.animation = '';
    });
    if (media) media.style.animation = '';
  }

  // ───── MOBILE OVERLAY MENU ─────
  const navToggle = document.getElementById('navToggle');
  const menuOverlay = document.getElementById('menuOverlay');

  function openMenu() {
    menuOverlay.classList.add('open');
    navToggle.classList.add('open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close menu');
    menuOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    menuOverlay.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
    menuOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  navToggle.addEventListener('click', () => {
    menuOverlay.classList.contains('open') ? closeMenu() : openMenu();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOverlay.classList.contains('open')) closeMenu();
  });

  // ───── NAVBAR SCROLL STATE ─────
  const navbar = document.getElementById('navbar');
  function updateNavbar() {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
  }
  window.addEventListener('scroll', updateNavbar, { passive: true });

  // ───── SCROLL REVEALS ─────
  let revealObserver = null;

  function initReveals() {
    if (revealObserver) revealObserver.disconnect();

    const activePage = document.querySelector('.page.active');
    const scopes = [activePage, document.querySelector('.footer')].filter(Boolean);

    if (prefersReducedMotion) {
      scopes.forEach((scope) =>
        scope.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'))
      );
      startCounters(document);
      return;
    }

    // Stagger siblings within each reveal-group
    scopes.forEach((scope) => {
      scope.querySelectorAll('.reveal-group').forEach((group) => {
        group.querySelectorAll(':scope .reveal').forEach((el, i) => {
          el.style.setProperty('--stagger', Math.min(i * 80, 560) + 'ms');
        });
      });
    });

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            startCounters(entry.target);
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -48px 0px' }
    );

    scopes.forEach((scope) => {
      scope.querySelectorAll('.reveal:not(.visible)').forEach((el) => revealObserver.observe(el));
    });
  }

  // ───── COUNT-UP STATS ─────
  function startCounters(root) {
    const counters =
      root.nodeType === 1 && root.matches('.count') ? [root] : root.querySelectorAll('.count');
    counters.forEach((el) => {
      if (el.dataset.done) return;
      el.dataset.done = 'true';
      if (prefersReducedMotion) return; // final value already in markup

      const target = parseFloat(el.dataset.count);
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const useComma = el.dataset.format === 'comma';
      const duration = 1500;

      const format = (v) => {
        let num = v.toFixed(decimals);
        if (useComma) num = Number(num).toLocaleString('en-US');
        return prefix + num + suffix;
      };

      const start = performance.now();
      (function tick(now) {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = format(target * eased);
        if (t < 1) requestAnimationFrame(tick);
        else el.textContent = format(target);
      })(start);
    });
  }

  // ───── SCROLLYTELLING ─────
  let scrollyObserver = null;

  function initScrolly() {
    if (scrollyObserver) scrollyObserver.disconnect();

    const scrolly = document.querySelector('.page.active #scrolly');
    if (!scrolly) return;

    const images = scrolly.querySelectorAll('.scrolly-img');
    const dots = scrolly.querySelectorAll('.scrolly-progress i');
    const steps = scrolly.querySelectorAll('.scrolly-step');

    const trackEl = scrolly.querySelector('.scrolly-track');
    const swipeMode = () => trackEl && trackEl.scrollWidth > trackEl.clientWidth + 40;

    function activate(index) {
      images.forEach((img) => img.classList.toggle('active', img.dataset.step === String(index)));
      if (!swipeMode()) dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
      steps.forEach((s) => s.classList.toggle('active', s.dataset.step === String(index)));
    }

    activate(0);

    scrollyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            activate(parseInt(entry.target.dataset.step, 10));
          }
        });
      },
      { rootMargin: '-42% 0px -42% 0px', threshold: 0 }
    );

    steps.forEach((step) => scrollyObserver.observe(step));

    // Mobile: swipeable image track syncs the progress bars
    const track = scrolly.querySelector('.scrolly-track');
    if (track && !track.dataset.swipeBound) {
      track.dataset.swipeBound = '1';
      let raf;
      track.addEventListener('scroll', () => {
        if (track.scrollWidth <= track.clientWidth + 40) return;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const i = Math.round(track.scrollLeft / track.clientWidth);
          dots.forEach((dot, j) => dot.classList.toggle('active', j === i));
        });
      }, { passive: true });
    }
  }

  // ───── SUBMIT YOUR PLANS (interim) ─────
  // [data-cta] links still point to "#" until the GHL plans form is built.
  // Until then they open a small panel with a working call option.
  let plansDialog = null;
  function getPlansDialog() {
    if (plansDialog) return plansDialog;
    plansDialog = document.createElement('dialog');
    plansDialog.className = 'plans-dialog';
    plansDialog.setAttribute('aria-labelledby', 'plans-dialog-title');
    plansDialog.innerHTML =
      '<button class="plans-close" type="button" aria-label="Close">&times;</button>' +
      '<p class="eyebrow">Get started</p>' +
      '<h2 id="plans-dialog-title" class="display display-sm">Submit your <em>plans.</em></h2>' +
      '<p>Call our estimating team and we will tell you exactly where to send your blueprints. We scope the full envelope and get you a customized spec.</p>' +
      '<a class="btn btn-orange btn-lg" href="tel:+18775564539">Call (877) 55-MILEX<span class="btn-arrow" aria-hidden="true">&rarr;</span></a>' +
      '<p class="plans-note">Serving builders and contractors throughout Texas and Oklahoma.</p>';
    document.body.appendChild(plansDialog);
    plansDialog.querySelector('.plans-close').addEventListener('click', () => plansDialog.close());
    plansDialog.addEventListener('click', (e) => { if (e.target === plansDialog) plansDialog.close(); });
    return plansDialog;
  }
  document.addEventListener('click', (e) => {
    const cta = e.target.closest('[data-cta]');
    if (cta && cta.getAttribute('href') === '#') {
      e.preventDefault();
      const d = getPlansDialog();
      if (typeof d.showModal === 'function') d.showModal();
      else window.location.href = 'tel:+18775564539';
    }
  });

  // ───── ENVELOPE HOTSPOTS ─────
  function setZone(z) {
    document.querySelectorAll('.env-dot, .env-zone').forEach((el) => {
      el.classList.toggle('active', el.dataset.zone === z);
    });
  }
  document.querySelectorAll('.env-dot').forEach((dot) => {
    const z = dot.dataset.zone;
    dot.addEventListener('mouseenter', () => setZone(z));
    dot.addEventListener('focus', () => setZone(z));
    dot.addEventListener('click', () => {
      setZone(z);
      const card = document.querySelector('.env-zone[data-zone="' + z + '"]');
      if (card && window.matchMedia('(max-width: 960px)').matches) card.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
    });
  });
  document.querySelectorAll('.env-zone').forEach((card) => {
    card.addEventListener('mouseenter', () => setZone(card.dataset.zone));
  });
  setZone('1');

  // ───── INIT ─────
  // Runs immediately if the DOM is already parsed (GHL loader swap), else on DOMContentLoaded.
  function init() {
    updateNavbar();
    showPage(currentPageFromHash(), false);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* ============ BEFORE / AFTER CAROUSEL ============ */
document.querySelectorAll('.ba-carousel').forEach(function (root) {
  const track = root.querySelector('.ba-track');
  if (!track) return;
  const slides = Array.from(track.children);
  const dotsWrap = root.querySelector('.ba-dots');
  const prev = root.querySelector('.ba-arrow-prev');
  const next = root.querySelector('.ba-arrow-next');

  slides.forEach((_, i) => {
    const d = document.createElement('button');
    d.className = 'ba-dot' + (i === 0 ? ' active' : '');
    d.type = 'button';
    d.setAttribute('aria-label', 'Go to project ' + (i + 1));
    d.addEventListener('click', () => {
      track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft, behavior: 'smooth' });
    });
    dotsWrap.appendChild(d);
  });
  const dots = Array.from(dotsWrap.children);

  function current() {
    let best = 0, bestDist = Infinity;
    slides.forEach((s, i) => {
      const dist = Math.abs((s.offsetLeft - track.offsetLeft) - track.scrollLeft);
      if (dist < bestDist) { bestDist = dist; best = i; }
    });
    return best;
  }
  function sync() {
    const i = current();
    dots.forEach((d, j) => d.classList.toggle('active', j === i));
    prev.disabled = i === 0;
    next.disabled = i === slides.length - 1;
  }
  let raf;
  track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); }, { passive: true });
  prev.addEventListener('click', () => {
    const i = Math.max(0, current() - 1);
    track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft, behavior: 'smooth' });
  });
  next.addEventListener('click', () => {
    const i = Math.min(slides.length - 1, current() + 1);
    track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft, behavior: 'smooth' });
  });
  sync();
});
