import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// House motion settings. Deliberately small: an 8–14px rise and a short fade,
// nothing that moves the layout or changes the design's character.
export const EASE = 'power2.out';
export const RISE = 12;
export const DURATION = 0.55;

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Fades a page in on mount. Used once per route so navigation feels settled
// rather than snapped.
export function usePageEnter(ref, deps = []) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (prefersReducedMotion()) {
      gsap.set(el, { clearProps: 'all' });
      return undefined;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(el, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: EASE });
    }, el);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

// Staggers immediate children (or `selector` matches) in on mount.
export function useEnterStagger(ref, selector, deps = []) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (prefersReducedMotion()) return undefined;
    const targets = selector ? el.querySelectorAll(selector) : el.children;
    if (!targets || !targets.length) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        { autoAlpha: 0, y: RISE },
        { autoAlpha: 1, y: 0, duration: DURATION, ease: EASE, stagger: 0.07, clearProps: 'transform' },
      );
    }, el);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

// Reveals elements matching `selector` as they scroll into view, once each.
export function useScrollReveal(ref, selector = '[data-reveal]', deps = []) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      const targets = gsap.utils.toArray(selector);
      targets.forEach((target) => {
        gsap.fromTo(
          target,
          { autoAlpha: 0, y: RISE },
          {
            autoAlpha: 1,
            y: 0,
            duration: DURATION,
            ease: EASE,
            clearProps: 'transform',
            scrollTrigger: { trigger: target, start: 'top 88%', once: true },
          },
        );
      });
      ScrollTrigger.refresh();
    }, el);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

// Reveals a grid of cards in a light stagger as the grid scrolls into view.
export function useScrollStagger(ref, selector, deps = []) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      const allTargets = gsap.utils.toArray(selector);
      if (!allTargets.length) return;
      const targets = allTargets.slice(0, 16);
      gsap.fromTo(
        targets,
        { autoAlpha: 0, y: RISE },
        {
          autoAlpha: 1,
          y: 0,
          duration: DURATION,
          ease: EASE,
          stagger: 0.05,
          clearProps: 'transform',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        },
      );
      ScrollTrigger.refresh();
    }, el);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

// Grows/collapses an overlay panel. Used by the cart drawer-style sheets and
// the product modal so they arrive rather than pop.
export function useOverlayEnter(ref, open) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !open) return undefined;
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.22, ease: EASE });
      const panel = el.firstElementChild;
      if (panel) {
        gsap.fromTo(panel, { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.3, ease: EASE });
      }
    }, el);
    return () => ctx.revert();
  }, [ref, open]);
}

// Counts a numeric label up to its value. Used only on the admin dashboard tiles.
export function useCountUp(ref, value) {
  const previous = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const target = Number(value);
    if (!Number.isFinite(target)) {
      el.textContent = String(value);
      return undefined;
    }
    if (prefersReducedMotion()) {
      el.textContent = String(value);
      return undefined;
    }
    const from = previous.current ?? 0;
    previous.current = target;
    const decimals = String(value).includes('.') ? String(value).split('.')[1].length : 0;
    const counter = { n: from };
    const tween = gsap.to(counter, {
      n: target,
      duration: 0.7,
      ease: EASE,
      onUpdate: () => {
        el.textContent = counter.n.toFixed(decimals);
      },
    });
    return () => tween.kill();
  }, [ref, value]);
}

export { gsap, ScrollTrigger };
