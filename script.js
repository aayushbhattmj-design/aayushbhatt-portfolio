/* V40 — lightweight interactions only. Native scrolling stays in charge. */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarsePointer = window.matchMedia('(hover: none), (pointer: coarse)');

  const qs = (selector, root = document) => root.querySelector(selector);
  const qsa = (selector, root = document) => [...root.querySelectorAll(selector)];

  /* ---------- Active navigation ---------- */
  const navLinks = qsa('#nav-menu a[href^="#"]');
  const sections = navLinks
    .map(link => qs(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && navLinks.length) {
    const linkMap = new Map(navLinks.map(link => [link.getAttribute('href'), link]));
    const observer = new IntersectionObserver(entries => {
      const visible = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visible) return;
      navLinks.forEach(link => {
        link.removeAttribute('aria-current');
        link.classList.remove('is-active');
      });
      const activeLink = linkMap.get(`#${visible.target.id}`);
      activeLink?.setAttribute('aria-current', 'page');
      activeLink?.classList.add('is-active');
    }, {
      rootMargin: '-25% 0px -60% 0px',
      threshold: [0, .25, .5, .75]
    });
    sections.forEach(section => observer.observe(section));
  }

  /* ---------- Header state ---------- */
  const header = qs('header');
  let ticking = false;
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 32);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateHeader);
    }
  }, { passive: true });
  updateHeader();

  /* ---------- Image fallback ---------- */
  qsa('img').forEach(img => {
    img.addEventListener('error', () => {
      const wrap = img.closest('.project-media, .hero-photo-wrap');
      if (wrap) {
        wrap.classList.add('image-missing');
        img.hidden = true;
      }
    }, { once: true });
  });

  /* ---------- Desktop-only cursor + spotlight ---------- */
  const cursor = qs('#custom-cursor');
  const dot = qs('#custom-cursor-dot');
  const spotlight = qs('#spotlight');

  if (!coarsePointer.matches && !reduceMotion.matches && cursor && dot) {
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let cx = x;
    let cy = y;
    let raf = 0;

    const move = event => {
      x = event.clientX;
      y = event.clientY;
      if (spotlight) {
        document.documentElement.style.setProperty('--mouse-x', `${x}px`);
        document.documentElement.style.setProperty('--mouse-y', `${y}px`);
      }
      if (!raf) raf = requestAnimationFrame(render);
    };

    const render = () => {
      cx += (x - cx) * 0.18;
      cy += (y - cy) * 0.18;
      cursor.style.left = `${cx}px`;
      cursor.style.top = `${cy}px`;
      dot.style.left = `${x}px`;
      dot.style.top = `${y}px`;
      raf = 0;
      if (Math.abs(x - cx) > .2 || Math.abs(y - cy) > .2) {
        raf = requestAnimationFrame(render);
      }
    };

    window.addEventListener('mousemove', move, { passive: true });

    qsa('a, button, .skill-card, .project-media').forEach(element => {
      element.addEventListener('mouseenter', () => cursor.classList.add('hovered'));
      element.addEventListener('mouseleave', () => cursor.classList.remove('hovered'));
    });
  }

  /* ---------- Lightweight hover spotlight on cards ---------- */
  if (!coarsePointer.matches) {
    qsa('.skill-card, .service-card').forEach(card => {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
        card.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
      }, { passive: true });
    });
  }

  /* ---------- Small entrance polish, no hidden content ---------- */
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const revealTargets = qsa('.project-item, .skill-card, .service-card, .exp-item');
    revealTargets.forEach((element, index) => {
      element.style.setProperty('--reveal-delay', `${Math.min(index * 45, 180)}ms`);
      element.classList.add('reveal-ready');
    });

    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .05 });

    revealTargets.forEach(element => revealObserver.observe(element));
  }

  /* ---------- Pause decorative work when the tab is hidden ---------- */
  document.addEventListener('visibilitychange', () => {
    document.documentElement.classList.toggle('page-hidden', document.hidden);
  });
})();
