'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { arrived, onTouch, still } from '@/lib/util';
const T = 'You will train on names such as Prime, Primal, IronEdge and StairMaster. It belongs to a training space of over 700 square metres, with indoor and outdoor areas for every level.';
const A = [
  ['Weights room', 'weights', `The main room has more than 10,000kg of bars and plates, plus cable and plate-loaded machines for every muscle group. It is air-conditioned, so it stays cool while you lift. ${T}`, 'Rows of dumbbells and benches under string lights'],
  ['Legs room', 'legs', `Leg day has a room of its own. Use the squat racks, lifting platforms, squat machines and hip thrust rack to take your lower body to the next level. ${T}`, 'Squat racks and lifting platforms'],
  ['Outdoor functional', 'outdoor', `Outside is a functional zone for fast, hard workouts on green turf. Training in the Bali heat is tough, so there are fans on each corner to keep you feeling fresh. ${T}`, 'Green turf, punch bags and warm lights outdoors'],
  ['Sled track', 'sled', `Push a sled down the blue lane, then move on to the ropes, rings, squat racks and bars of the calisthenics area. This is where you train like an athlete. ${T}`, 'Blue sled lane between dark walls'],
  ['Cardio area', 'cardio', `Treadmills, stairmasters, bikes and rowing machines stand in one room under warm lights, beside windows full of green. Come for a long run or a short finish after weights. ${T}`, 'Row of treadmills beside a window'],
];
export default function Floor() {
  const [i, setI] = useState(0), [near, setNear] = useState(false), cur = useRef(0), pics = useRef([]), rope = useRef(null), api = useRef({});
  useEffect(() => {
    const c = rope.current, x = c.getContext('2d'); let w, h, d, wave = null, grab = null, tl, want = 0;
    const draw = () => {
      x.clearRect(0, 0, w, h); const mid = h * 0.42, pts = [];
      for (let k = 0; k <= 160; k++) {
        const u = k / 160, pin = (u * 5 - 0.5), slack = Math.sin(Math.PI * Math.abs(pin - Math.round(pin))) * h * 0.13; let y = mid + slack;
        if (wave) { const q = (u - wave.f) * 7; y -= Math.exp(-q * q) * Math.cos(q * 1.5) * h * 0.4 * wave.a; }
        if (grab) { const q = (u - grab.u) * 8; y += Math.exp(-q * q) * grab.y; }
        pts.push([u * w, y]);
      }
      const line = (lw, col, dash, off = 0) => { x.beginPath(); pts.forEach(([a, b], n) => (n ? x.lineTo(a, b + off) : x.moveTo(a, b + off))); x.lineWidth = lw; x.strokeStyle = col; x.setLineDash(dash || []); x.stroke(); };
      const r = Math.max(12, h * 0.15); x.lineCap = 'butt';
      line(r, 'rgba(37,40,43,.14)', null, r * 0.75); line(r, '#25282B'); line(r * 0.8, '#50575C', [r * 0.28, r * 0.42]); line(r * 0.16, 'rgba(239,243,243,.4)', null, -r * 0.28);
      for (let n = 0; n < 5; n++) { const p = pts[Math.round(((n + 0.5) / 5) * 160)]; x.setLineDash([]); x.fillStyle = n === cur.current ? '#0B5E8C' : '#25282B'; x.beginPath(); x.roundRect(p[0] - r * 0.55, p[1] - r * 0.85, r * 1.1, r * 1.7, r * 0.25); x.fill(); }
    };
    const fit = () => { d = Math.min(devicePixelRatio, 2); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); draw(); };
    const ro = new ResizeObserver(fit); ro.observe(c);
    api.current.go = async (n) => {
      if (n === want) return;
      want = n; setI(n); setNear(true); const inn = pics.current[n]; await arrived(inn); if (want !== n || n === cur.current) return;
      const old = cur.current, dir = n > old ? 1 : -1; cur.current = n; tl?.kill();
      pics.current.forEach((p, k) => { p.style.zIndex = k === n ? 2 : k === old ? 1 : 0; if (k !== n) p.style.clipPath = 'none'; });
      if (still()) { inn.style.clipPath = 'none'; draw(); return; }
      wave = { f: dir > 0 ? -0.15 : 1.15, a: 1 }; const box = inn.parentElement, L = box.getBoundingClientRect(), R = c.getBoundingClientRect();
      const on = () => {
        draw(); const px = ((wave.f * R.width + R.left - L.left) / L.width) * 100, e = [];
        for (let k = 0; k <= 16; k++) { const v = k / 16; e.push(`${(px + Math.sin(v * 5 + wave.f * 9) * 5 * (0.3 + v)).toFixed(1)}% ${(v * 100).toFixed(1)}%`); }
        inn.style.clipPath = dir > 0 ? `polygon(-20% 0%,${e.join(',')},-20% 100%)` : `polygon(120% 0%,${e.join(',')},120% 100%)`;
      };
      on(); tl = gsap.to(wave, { f: dir > 0 ? 1.2 : -0.2, duration: 1, ease: 'sine.inOut', onUpdate: on, onComplete() { inn.style.clipPath = 'none'; wave = null; draw(); } });
    };
    const pos = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, Math.max(-h * 0.35, Math.min(h * 0.45, e.clientY - r.top - h * 0.42))]; };
    const down = (e) => { const [u, y] = pos(e); grab = { u, y }; c.setPointerCapture(e.pointerId); draw(); };
    const mv = (e) => { if (!grab) return; const [u, y] = pos(e); grab = { u, y }; draw(); };
    const up = () => { if (!grab) return; const near = Math.min(4, Math.floor(grab.u * 5)); const n = near === cur.current ? (cur.current + 1) % 5 : near; grab = null; api.current.go(n); };
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', mv); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    return () => { ro.disconnect(); tl?.kill(); };
  }, []);
  return (
    <section className="sec floor" id="floor">
      <div className="floor-text"><h2 data-up>Five places to train</h2><div className="stack" data-up>{A.map((a, k) => <div key={a[1]} aria-hidden={k !== i} className={k === i ? 'on' : ''}><p>{a[2]}</p></div>)}</div><a className="btn" href="#passes" data-up>See passes</a></div>
      <div className="floor-pic clip" data-lanes="left">{A.map((a, k) => <img key={a[1]} ref={(n) => { pics.current[k] = n; }} style={{ zIndex: k === 0 ? 2 : 0 }} sizes="(max-width:600px) 300px, (max-width:899px) 100vw, 58vw" {...(k === 0 || near ? { srcSet: `/img/floor-${a[1]}-s.webp 900w, /img/floor-${a[1]}.webp 1600w`, src: `/img/floor-${a[1]}.webp` } : {})} alt={k === i ? a[3] : ''} loading="lazy" />)}</div>
      <div className="rope" onPointerEnter={() => setNear(true)} onFocus={() => setNear(true)}><canvas ref={rope} aria-hidden="true" /><div className="rope-names" role="group" aria-label="Training areas">{A.map((a, k) => <button key={a[1]} aria-pressed={k === i} onClick={() => api.current.go(k)} {...onTouch(() => api.current.go(k))}>{a[0]}</button>)}</div></div>
    </section>
  );
}
