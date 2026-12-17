'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import data from '@/lib/data.json';
import { ask, onTouch, still } from '@/lib/util';
import Sheet from './Sheet';
const LEN = Object.keys(data.plans), rp = (n) => `Rp ${n.toLocaleString('de-DE')}`;
const INFO = {
  gold: ['Gold', ['Gym and 50+ classes a week', 'Sauna, ice bath and pools'], 'The facilities are spotless and the atmosphere is comfortable and beautiful.', '@amiinbali', 'amiin'],
  silver: ['Silver', ['Full gym floor', '50+ classes a week'], 'The only gym in the area that had everything I was looking for.', '@kelsvaughne', 'kels'],
  bronze: ['Bronze', ['Sauna, ice bath and pools', 'Daybeds and towels'], 'Immediately struck by how friendly and welcoming the staff were.', '@amandansaxon', 'amanda'],
};
const PL = [['gym', 'Gym and classes', 244, 40], ['recovery', 'Recovery', 190, 32]];
export default function Passes() {
  const [on, setOn] = useState({ gym: true, recovery: false }), [len, setLen] = useState('7 days'), [sheet, setSheet] = useState(false), svg = useRef(null), st = useRef({ b: 10, gym: 1, recovery: 0 }), first = useRef(true), drag = useRef(null);
  const tier = on.gym && on.recovery ? 'gold' : on.recovery ? 'bronze' : 'silver', [name, perks, quote, who, face] = INFO[tier], [net, total] = data.plans[len][tier];
  const draw = () => {
    const s = st.current, g = svg.current; if (!g) return; const y = (x) => 130 + s.b * Math.pow((x - 600) / 480, 2);
    let d = ''; for (let x = 60; x <= 1140; x += 30) d += `${d ? 'L' : 'M'}${x} ${y(x).toFixed(1)}`;
    g.querySelectorAll('.bar').forEach((p) => p.setAttribute('d', d));
    const inner = s.gym > 0.5 ? 52 : 0;
    [['gym', 0], ['recovery', inner]].forEach(([k, off]) => [-1, 1].forEach((sd) => { const t = s[k], x = 600 + sd * (392 + off + (1 - t) * 260), n = g.querySelector(`.${k}${sd > 0 ? 'R' : 'L'}`); n.setAttribute('transform', `translate(${x.toFixed(1)} ${y(Math.max(60, Math.min(1140, x))).toFixed(1)}) rotate(${(sd * s.b * 0.09).toFixed(2)})`); n.style.opacity = t < 0.02 ? 0 : Math.min(1, t * 3); }));
  };
  const set = (k, v) => setOn((o) => { const n = { ...o, [k]: v ?? !o[k] }; return n.gym || n.recovery ? n : { ...n, [k === 'gym' ? 'recovery' : 'gym']: true }; });
  useEffect(() => {
    const b = (on.gym ? 15 : 0) + (on.recovery ? 11 : 0), to = { gym: +on.gym, recovery: +on.recovery };
    if (first.current || still()) { first.current = false; Object.assign(st.current, { b, ...to }); draw(); return; }
    const tl = gsap.timeline({ onUpdate: draw }); tl.to(st.current, { ...to, duration: 0.5, ease: 'power2.in' }).to(st.current, { b, duration: 1.1, ease: 'elastic.out(1.3,.32)' }, 0.42); return () => tl.kill();
  }, [on]);
  useEffect(() => { const f = (e) => setOn({ gym: false, recovery: e.detail === 'recovery' }); addEventListener('bfb:bar', f); return () => removeEventListener('bfb:bar', f); }, []);
  const down = (e, k) => { if (e.button) return; drag.current = { k, x: e.clientX, y: e.clientY, el: e.currentTarget, far: false }; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e) => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.hypot(dx, dy) > 8) d.far = true; if (d.far) gsap.set(d.el, { x: dx, y: dy }); };
  const up = (e) => { const d = drag.current; if (!d) return; drag.current = null; if (d.far) { const r = svg.current.getBoundingClientRect(); if (e.clientY < r.bottom && e.clientY > r.top - 40) set(d.k, true); gsap.to(d.el, { x: 0, y: 0, duration: 0.45, ease: 'power3.out', clearProps: 'transform' }); d.el.dataset.skip = '1'; setTimeout(() => delete d.el.dataset.skip, 50); } };
  return (
    <section className="sec passes" id="passes">
      <div className="pass-top"><h2 data-up>Load your bar</h2><p data-up>Add what you want, choose how long, and see the full price.</p></div>
      <svg ref={svg} className="barbell" viewBox="0 0 1200 270" role="img" aria-label={`Barbell loaded with ${on.gym ? 'gym and classes' : ''}${on.gym && on.recovery ? ' and ' : ''}${on.recovery ? 'recovery' : ''}`}>
        <defs><linearGradient id="st" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset=".45" stopColor="#AFC3CB" /><stop offset="1" stopColor="#50575C" /></linearGradient><linearGradient id="ir" x1="0" x2="1"><stop offset="0" stopColor="#14171A" /><stop offset=".4" stopColor="#50575C" /><stop offset="1" stopColor="#1B1E21" /></linearGradient><linearGradient id="ic" x1="0" x2="1"><stop offset="0" stopColor="#8FB4C2" /><stop offset=".4" stopColor="#fff" /><stop offset="1" stopColor="#9FC0CC" /></linearGradient></defs>
        <g fill="#25282B"><path d="M318 128h22v142h-22zM860 128h22v142h-22zM306 118h14v30h-14zM880 118h14v30h-14z" /></g>
        <path className="bar" fill="none" stroke="#083F5E" strokeWidth="17" transform="translate(0 5)" /><path className="bar" fill="none" stroke="url(#st)" strokeWidth="13" /><path className="bar" fill="none" stroke="#DCE8ED" strokeWidth="4" strokeDasharray="3 4" transform="translate(0 -1)" />
        {PL.map(([k, , h, w]) => ['L', 'R'].map((s) => <g key={k + s} className={k + s}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx="7" fill={k === 'gym' ? 'url(#ir)' : 'url(#ic)'} /><rect x={-w / 2 + 5} y={-h / 2 + 12} width="3" height={h - 24} rx="1.5" fill={k === 'gym' ? '#7B848A' : '#fff'} /></g>))}
      </svg>
      <div className="pass-body">
        <div className="discs" role="group" aria-label="What you want">{PL.map(([k, t]) => <button key={k} className={`disc ${k}`} aria-pressed={on[k]} onPointerDown={(e) => down(e, k)} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={(e) => !e.currentTarget.dataset.skip && set(k)}><span>{t}</span><small>{on[k] ? 'On the bar' : 'Add'}</small></button>)}</div>
        <div className="lens" role="group" aria-label="How long">{LEN.map((l) => <button key={l} aria-pressed={l === len} onClick={() => setLen(l)} {...onTouch(() => setLen(l))}>{l}</button>)}</div>
        <div className="price" aria-live="polite"><h3>{name}, {len}</h3><strong>{rp(total)}</strong><p>Tax and service included. {rp(net)} before.</p><div className="row"><button className="btn kit" onClick={() => ask(`Hi, I'd like the ${name} pass for ${len} (${rp(total)} including tax and service).`)}>Ask for this pass</button></div></div>
        <div className="perks"><ul>{perks.map((p) => <li key={p}>{p}</li>)}</ul><button className="link lt" onClick={() => setSheet(true)}>All benefits</button>
          <figure><img src={`/img/m-${face}.webp`} alt="" loading="lazy" /><blockquote>“{quote}”<cite>{who}</cite></blockquote></figure></div>
      </div>
      <p className="ladies">Ladies Day: 50% off all-day passes on Saturday and Sunday.</p>
      {sheet && <Sheet title={`${name} benefits`} onClose={() => setSheet(false)}><p>This is the full list for {name} memberships. Day passes include the {tier === 'bronze' ? 'recovery area' : tier === 'silver' ? 'gym and classes' : 'gym, classes and recovery area'}.</p><ul className="ticks">{data.benefits[tier].map((b) => <li key={b}>{b}</li>)}</ul></Sheet>}
    </section>
  );
}
