'use client';
import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { still } from '@/lib/util';
gsap.registerPlugin(ScrollTrigger);

export default function Motion() {
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (still()) return;
    let lenis, tick;
    if (matchMedia('(pointer: fine)').matches) {
      lenis = new Lenis({ lerp: 0.11, anchors: true });
      tick = (t) => lenis.raf(t * 1000);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
      window.__lenis = lenis;
    }
    const ctx = gsap.context(() => {
      // Photos: uncovered by the logo's three slanted stripes, each at its own speed.
      gsap.utils.toArray('[data-lanes]').forEach((el) => {
        const back = el.dataset.lanes === 'right', bars = [0, 1, 2].map((i) => { const b = document.createElement('i'); b.className = 'lane'; b.style.top = `${i * 33.34}%`; el.append(b); return b; });
        const done = () => bars.forEach((b) => b.remove());
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 82%', once: true }, onComplete: done });
        bars.forEach((b, i) => tl.fromTo(b, { xPercent: 0 }, { xPercent: back ? -112 : 112, duration: [0.95, 0.7, 1.15][i], ease: 'power3.inOut' }, 0));
      });
      // Text: pushed up, then settles once.
      gsap.utils.toArray('.sec').forEach((s) => {
        const items = s.querySelectorAll('[data-up]');
        if (items.length) gsap.from(items, { y: 46, opacity: 0, duration: 0.75, ease: 'back.out(1.25)', stagger: 0.07, clearProps: 'transform,opacity', scrollTrigger: { trigger: s, start: 'top 70%', once: true } });
      });
    });
    const load = () => ScrollTrigger.refresh(); window.addEventListener('load', load);
    return () => { window.removeEventListener('load', load); ctx.revert(); document.querySelectorAll('.lane').forEach((n) => n.remove()); if (tick) gsap.ticker.remove(tick); lenis?.destroy(); delete window.__lenis; };
  }, []);
  return null;
}
