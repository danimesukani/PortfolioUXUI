/* ==========================================================================
Things left to fix:
* about me section: add animations- mirror like animation for my photo.
* check links
* animation for the biggest projects section.
* explore section- make the black box sized right for the door in the bg
* add a gamedev portfolio link even if its not ready yet
* mobile- about me header isnt aligned well
   ========================================================================== */
(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


  document.querySelectorAll('a[href="#"]').forEach((link) => {
    link.addEventListener('click', (event) => event.preventDefault());
  });

  const hero = document.querySelector('.hero');

  document.querySelectorAll('[data-split]').forEach((el) => {
    const text = el.textContent.trim();
    el.textContent = '';
    let index = 0;
    for (const char of text) {
      if (char === ' ') {
        const space = document.createElement('span');
        space.className = 'sp';
        el.append(space);
        continue;
      }
      const wrap = document.createElement('span');
      wrap.className = 'ch';
      const inner = document.createElement('i');
      inner.textContent = char;
      inner.style.setProperty('--i', index++);
      wrap.append(inner);
      el.append(wrap);
    }
  });

  if (hero) {
    const start = () => requestAnimationFrame(() => hero.classList.add('is-ready'));
    const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    Promise.race([fontsReady, new Promise((resolve) => setTimeout(resolve, 1800))]).then(start);
  }

  const carousel = document.querySelector('[data-carousel]');

  if (carousel) {
    const viewport = carousel.querySelector('[data-viewport]');
    const track = carousel.querySelector('[data-track]');
    const slides = [...carousel.querySelectorAll('[data-slide]')];
    const dots = [...carousel.querySelectorAll('[data-dot]')];
    const prev = carousel.querySelector('[data-prev]');
    const next = carousel.querySelector('[data-next]');
    let current = 0;

    const goTo = (target, { focusDot = false } = {}) => {
      current = (target + slides.length) % slides.length;
      track.style.transform = `translate3d(${-current * 100}%, 0, 0)`;

      slides.forEach((slide, i) => {
        const active = i === current;
        slide.setAttribute('aria-hidden', String(!active));
        slide.inert = !active; 
      });
      dots.forEach((dot, i) => {
        const active = i === current;
        dot.setAttribute('aria-selected', String(active));
        dot.tabIndex = active ? 0 : -1;
        if (active && focusDot) dot.focus();
      });
    };

    prev.addEventListener('click', () => goTo(current - 1));
    next.addEventListener('click', () => goTo(current + 1));
    dots.forEach((dot, i) => dot.addEventListener('click', () => goTo(i)));

    carousel.querySelector('[role="tablist"]').addEventListener('keydown', (event) => {
      const keys = {
        ArrowRight: current + 1,
        ArrowLeft: current - 1,
        Home: 0,
        End: slides.length - 1,
      };
      if (event.key in keys) {
        event.preventDefault();
        goTo(keys[event.key], { focusDot: true });
      }
    });

    let startX = null;
    let startY = null;
    viewport.addEventListener('pointerdown', (event) => {
      if (event.target.closest('a, button')) return;
      startX = event.clientX;
      startY = event.clientY;
    });
    viewport.addEventListener('pointerup', (event) => {
      if (startX === null) return;
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      startX = startY = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        goTo(dx < 0 ? current + 1 : current - 1);
      }
    });
    viewport.addEventListener('pointercancel', () => { startX = startY = null; });

    goTo(0);
  }

  const revealSections = document.querySelectorAll('[data-reveal-section]');

  if (revealSections.length) {
    if (!('IntersectionObserver' in window) || prefersReducedMotion) {
      revealSections.forEach((section) => section.classList.add('is-visible'));
    } else {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target); 
          }
        });
      }, { threshold: 0.35, rootMargin: '0px 0px -8% 0px' });
      revealSections.forEach((section) => observer.observe(section));
    }
  }

  const marquee = document.querySelector('[data-marquee]');
  const marqueeToggle = document.querySelector('[data-marquee-toggle]');

  if (marquee && marqueeToggle) {
    marqueeToggle.addEventListener('click', () => {
      const paused = marquee.classList.toggle('is-paused');
      marqueeToggle.setAttribute('aria-pressed', String(paused));
      marqueeToggle.setAttribute('aria-label', paused ? 'Play skills animation' : 'Pause skills animation');
    });
  }

  const nav = document.querySelector('[data-nav]');
  if (nav) {
    const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  const navLinks = [...document.querySelectorAll('[data-nav-link]')];
  if (navLinks.length && 'IntersectionObserver' in window) {
    const targets = navLinks
      .map((link) => ({ link, section: document.querySelector(link.getAttribute('href')) }))
      .filter((item) => item.section);
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        targets.forEach(({ link, section }) => {
          const active = section === entry.target;
          link.classList.toggle('is-active', active);
          if (active) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    targets.forEach(({ section }) => spy.observe(section));
  }

  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (canHover && !prefersReducedMotion) {
    document.querySelectorAll('[data-spot]').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        card.style.setProperty('--my', `${event.clientY - rect.top}px`);
      });
    });
  }

  const reveals = document.querySelectorAll('[data-reveal]');
  if (reveals.length) {
    if (!('IntersectionObserver' in window) || prefersReducedMotion) {
      reveals.forEach((el) => el.classList.add('is-in'));
    } else {
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      reveals.forEach((el) => revealObserver.observe(el));
    }
  }

  if (hero && canHover && !prefersReducedMotion) {
    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      hero.style.setProperty('--px', ((event.clientX - rect.left) / rect.width - 0.5).toFixed(3));
      hero.style.setProperty('--py', ((event.clientY - rect.top) / rect.height - 0.5).toFixed(3));
    });
  }
})();
