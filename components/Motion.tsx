'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Page-wide motion: Lenis smooth scroll, word-by-word heading reveals,
// rise-in on scroll, and magnetic buttons. Everything is skipped when the
// visitor asks for reduced motion, and content is visible without JS.
export default function Motion() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    gsap.registerPlugin(ScrollTrigger);
    document.documentElement.classList.add('motion');

    const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -80 } });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Arriving on a link like /#contact: the browser's own jump to the section
    // runs as a CSS smooth scroll, which starting Lenis cuts short near the top.
    // Redo the jump once Lenis is in charge (Lenis applies the page's scroll-padding-top itself).
    const jumpToHash = () => {
      const raw = window.location.hash.slice(1);
      let id = raw;
      try { id = decodeURIComponent(raw); } catch { /* malformed escape like #50%off: use it as typed */ }
      const target = id ? document.getElementById(id) : null;
      if (target) lenis.scrollTo(target, { immediate: true });
    };
    jumpToHash();

    // Split headings into words (wrapped so each word slides up from a mask).
    document.querySelectorAll<HTMLElement>('[data-words]').forEach((el) => {
      if (el.dataset.split) return;
      el.dataset.split = '1';
      const walk = (node: Node) => {
        Array.from(node.childNodes).forEach((child) => {
          if (child.nodeType === Node.TEXT_NODE) {
            const parts = (child.textContent || '').split(/(\s+)/);
            const frag = document.createDocumentFragment();
            parts.forEach((p) => {
              if (!p) return;
              if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
              const w = document.createElement('span');
              w.className = 'w';
              const inner = document.createElement('span');
              inner.textContent = p;
              w.appendChild(inner);
              frag.appendChild(w);
            });
            child.parentNode?.replaceChild(frag, child);
          } else if (child.nodeType === Node.ELEMENT_NODE && (child as HTMLElement).tagName !== 'BR') {
            walk(child);
          }
        });
      };
      walk(el);
    });

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-words]').forEach((el) => {
        gsap.to(el.querySelectorAll('.w > span'), {
          y: 0, duration: 1, ease: 'expo.out', stagger: 0.045,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        });
      });
      gsap.utils.toArray<HTMLElement>('[data-rise]').forEach((el) => {
        gsap.to(el, {
          opacity: 1, y: 0, duration: 1, ease: 'expo.out',
          delay: Number(el.dataset.rise) || 0,
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        });
      });
    });

    // Magnetic buttons: drift a few pixels toward the pointer.
    const magnets = Array.from(document.querySelectorAll<HTMLElement>('[data-magnet]'));
    const cleanups = magnets.map((el) => {
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.18, y: (e.clientY - r.top - r.height / 2) * 0.28, duration: 0.4, ease: 'power3.out' });
      };
      const leave = () => gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' });
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
    });

    // Fonts arriving can move the section; follow it unless the visitor has scrolled since.
    const arrivedAt = lenis.scroll;
    const refresh = () => {
      ScrollTrigger.refresh();
      if (Math.abs(lenis.scroll - arrivedAt) < 2) jumpToHash();
    };
    document.fonts?.ready.then(refresh);

    return () => {
      cleanups.forEach((c) => c());
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
      document.documentElement.classList.remove('motion');
    };
  }, []);

  return null;
}
