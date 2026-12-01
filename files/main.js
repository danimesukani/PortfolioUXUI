/* ==========================================================================
   Daniella Mohnachev — portfolio homepage (vanilla JS, no dependencies)
   1. Placeholder links     2. Hero intro animation
   3. Projects carousel     4. "Want to see more" scroll reveal
   5. Skills marquee pause
   ========================================================================== */
(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Placeholder links ----------
     Links that still point to "#" don't jump the page to the top while you
     are building. Once you paste a real URL they work normally. */
  document.querySelectorAll('a[href="#"]').forEach((link) => {
    link.addEventListener('click', (event) => event.preventDefault());
  });

  /* ---------- 2. Hero intro animation ---------- */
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
    // Wait for the web fonts so the letters don't jump, but never wait more than 1.8s.
    const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    Promise.race([fontsReady, new Promise((resolve) => setTimeout(resolve, 1800))]).then(start);
  }

  /* ---------- 3. Projects carousel ---------- */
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
        slide.inert = !active; // keeps hidden slides' links out of the tab order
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

    // Arrow keys / Home / End on the dot tablist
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

    // Swipe on touch / drag with a pointer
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

  /* ---------- 4. Scroll reveal ("Want to see more?") ---------- */
  const revealSections = document.querySelectorAll('[data-reveal-section]');

  if (revealSections.length) {
    if (!('IntersectionObserver' in window) || prefersReducedMotion) {
      revealSections.forEach((section) => section.classList.add('is-visible'));
    } else {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target); // reveal once
          }
        });
      }, { threshold: 0.35, rootMargin: '0px 0px -8% 0px' });
      revealSections.forEach((section) => observer.observe(section));
    }
  }

  /* ---------- 5. Skills marquee: pause / play ---------- */
  const marquee = document.querySelector('[data-marquee]');
  const marqueeToggle = document.querySelector('[data-marquee-toggle]');

  if (marquee && marqueeToggle) {
    marqueeToggle.addEventListener('click', () => {
      const paused = marquee.classList.toggle('is-paused');
      marqueeToggle.setAttribute('aria-pressed', String(paused));
      marqueeToggle.setAttribute('aria-label', paused ? 'Play skills animation' : 'Pause skills animation');
    });
  }
})();
