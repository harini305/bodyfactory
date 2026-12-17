'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { still, program, texture, load, cover } from '@/lib/util';
const SLIDES = [['hero-run', 0.4, 0.4], ['hero-pool', 0.5, 0.7], ['hero-racks', 0.5, 0.5], ['hero-night', 0.5, 0.6]];
const STACKS = [{ n: 6, tip: 0, d: 1.5 }, { n: 11, tip: 0.13, d: 1.7 }, { n: 3, tip: 0.03, d: 1.35 }, { n: 8, tip: -0.07, d: 1.5, pair: true }];
const VS = `attribute vec3 p;attribute vec3 k;uniform vec4 s;uniform vec4 m;uniform float asp;uniform vec4 cv;varying vec2 uv;varying vec3 f;varying float ly;
void main(){f=k;ly=p.y;float y0=s.x,h=s.y;vec3 q=vec3(p.x*asp,(p.y-.5)*h*(1.-m.w),p.z*.2);float c=cos(m.y),n=sin(m.y);q.xy=mat2(c,n,-n,c)*q.xy;
q.y+=y0+h*.5-h*m.w*.5+m.x;q.z+=m.z;vec2 t=vec2(p.x*.5+.5,(y0+p.y*h)*.5+.5);uv=t*cv.xy+cv.zw;float w=1.-q.z/3.2;gl_Position=vec4(q.x/asp,q.y-q.z*.12,-q.z*.3*w,w);}`;
const FS = `precision mediump float;uniform sampler2D t;uniform float seam,dim;uniform float flat_;varying vec2 uv;varying vec3 f;varying float ly;
void main(){vec3 c=texture2D(t,uv).rgb;if(flat_>.5){gl_FragColor=vec4(c*(1.-dim),1.);return;}
if(f.z<.5){c=mix(vec3(.10,.11,.12),c,.22)*(f.y>.5?1.9:.75);gl_FragColor=vec4(c,1.);return;}
float e=smoothstep(0.,.05,ly)*smoothstep(0.,.05,1.-ly);c*=mix(1.,.55+.45*e,seam);c+=seam*.16*smoothstep(.94,.99,ly);gl_FragColor=vec4(c,1.);}`;

export default function Hero() {
  const root = useRef(null), cv = useRef(null), zoom = useRef(null), api = useRef({ next() {} });
  useEffect(() => {
    const canvas = cv.current, small = innerWidth < 700 ? '-s' : '', src = (i) => `/img/${SLIDES[i][0]}${small}.webp`;
    let gl = null, dead = false, cur = 0, timer, tw, seen = true, round = 0;
    const tex = [], size = [];
    const z = still() ? null : gsap.to(zoom.current, { scale: 1.03, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    const st = { p: 0 }; let next = 1, busy = false, drag = null;
    const fetchTex = async (i) => { if (tex[i]) return; const im = await load(src(i)); if (dead) return; size[i] = [im.naturalWidth, im.naturalHeight]; tex[i] = texture(gl, im); };
    let pr;
    const fit = () => { const d = Math.min(devicePixelRatio, 1.5), w = canvas.clientWidth, h = canvas.clientHeight; canvas.width = w * d; canvas.height = h * d; gl.viewport(0, 0, canvas.width, canvas.height); draw(); };
    const cov = (i) => cover(...size[i], canvas.width, canvas.height, SLIDES[i][1], SLIDES[i][2]);
    const box = (y, h, off, tilt, zz, sq) => { gl.uniform4f(pr.u('s'), y, h, 0, 0); gl.uniform4f(pr.u('m'), off, tilt, zz, sq); };
    function draw() {
      if (!gl || !tex[cur]) return;
      const asp = canvas.width / canvas.height, P = st.p, S = STACKS[round % 4];
      gl.clearColor(0.1, 0.11, 0.12, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(pr.u('asp'), asp); gl.disable(gl.DEPTH_TEST);
      gl.uniform1f(pr.u('flat_'), 1); gl.uniform1f(pr.u('dim'), Math.min(0.45, P * 0.9)); gl.bindTexture(gl.TEXTURE_2D, tex[cur]); gl.uniform4f(pr.u('cv'), ...cov(cur)); box(-1, 2, 0, 0, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (P <= 0 || !tex[next]) return;
      gl.enable(gl.DEPTH_TEST); gl.uniform1f(pr.u('flat_'), 0); gl.bindTexture(gl.TEXTURE_2D, tex[next]); gl.uniform4f(pr.u('cv'), ...cov(next));
      const n = S.n, h = 2 / n, press = Math.max(0, (P - 0.86) / 0.14), soft = 1 - press * press * (3 - 2 * press);
      for (let i = 0; i < n; i++) {
        const o = S.pair ? Math.floor(i / 2) * 2 : i, a = (o / n) * 0.52, t = Math.min(1, Math.max(0, (P - a) / 0.3)); if (t <= 0) continue;
        const after = Math.max(0, P - a - 0.3), side = i % 2 ? 1 : -1;
        const sq = t < 1 ? 0 : 0.16 * Math.exp(-after * 26) * Math.abs(Math.cos(after * 38)) * soft;
        gl.uniform1f(pr.u('seam'), soft);
        box(-1 + i * h, h, 2.5 * (1 - t * t), S.tip * side * (1 - t * t) * (1 + i * 0.04), 0.13 * soft + (1 - t) * 0.25, sq);
        gl.drawArrays(gl.TRIANGLES, 0, 18);
      }
    }
    const finish = () => { cur = next; next = (cur + 1) % SLIDES.length; st.p = 0; busy = false; round++; draw(); fetchTex(next).catch(() => {}); root.current.dataset.slide = cur; plan(); };
    const run = () => { if (!gl || busy || !tex[next]) return; busy = true; clearTimeout(timer); tw = gsap.to(st, { p: 1, duration: (1 - st.p) * STACKS[round % 4].d + 0.1, ease: 'none', onUpdate: draw, onComplete: finish }); };
    const plan = () => { clearTimeout(timer); if (!still()) timer = setTimeout(() => (seen && !document.hidden && !drag ? run() : plan()), 6500); };
    const fadeOnly = async () => { const i = (cur + 1) % SLIDES.length; await load(src(i)); cur = i; const im = zoom.current.querySelector('img'); zoom.current.querySelector('source')?.remove(); im.src = src(i); gsap.fromTo(im, { opacity: 0.3 }, { opacity: 1, duration: 0.3 }); };
    api.current.next = () => (gl ? run() : fadeOnly());
    const down = (e) => { if (!gl || busy || e.pointerType !== 'mouse' || e.button || e.target.closest('a,button')) return; drag = e.clientY; root.current.classList.add('pulling'); };
    const move = (e) => { if (drag === null) return; const v = Math.max(0, (e.clientY - drag) / (innerHeight * 0.75)); st.p = Math.min(0.97, Math.pow(v, 0.85)); draw(); };
    const up = () => { if (drag === null) return; drag = null; root.current.classList.remove('pulling'); if (st.p > 0.38) run(); else { gsap.to(st, { p: 0, duration: 0.35, ease: 'power2.out', onUpdate: draw }); plan(); } };
    const el = root.current; el.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up);
    const io = new IntersectionObserver(([x]) => { seen = x.isIntersecting; if (z) seen ? z.play() : z.pause(); }); io.observe(el);
    const ro = new ResizeObserver(() => gl && fit());
    (async () => {
      if (still()) return;
      const g = canvas.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: false }); if (!g) return;
      pr = program(g, VS, FS);
      const q = (a, b, c, d, k) => [a, b, c, a, c, d].flatMap((v) => [...v, ...k]);
      const F = q([-1, 0, 0], [1, 0, 0], [1, 1, 0], [-1, 1, 0], [0, 0, 1]), U = q([-1, 1, 0], [1, 1, 0], [1, 1, -1], [-1, 1, -1], [0, 1, 0]), B = q([-1, 0, 0], [1, 0, 0], [1, 0, -1], [-1, 0, -1], [0, 0, 0]);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([...F, ...U, ...B]), g.STATIC_DRAW);
      ['p', 'k'].forEach((n, i) => { const l = g.getAttribLocation(pr.p, n); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 3, g.FLOAT, false, 24, i * 12); });
      gl = g; await fetchTex(0); if (dead) return; fit(); canvas.classList.add('on'); ro.observe(canvas); await fetchTex(1); plan();
    })().catch(() => { gl = null; });
    canvas.addEventListener('webglcontextlost', () => { gl = null; canvas.classList.remove('on'); });
    return () => { dead = true; clearTimeout(timer); tw?.kill(); z?.kill(); io.disconnect(); ro.disconnect(); el.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); };
  }, []);
  return (
    <section className="hero" id="top" ref={root} data-slide="0">
      <div className="hero-pic" ref={zoom}><picture><source media="(max-width:699.9px)" srcSet="/img/hero-run-s.webp" /><img src="/img/hero-run.webp" alt="Members running on treadmills under warm lights" fetchPriority="high" draggable="false" /></picture><canvas ref={cv} aria-hidden="true" /></div>
      <div className="hero-text">
        <h1>Train hard. Recover better.</h1>
        <p>A gym, 50+ classes a week, hot and cold pools and a café, 200m from the beach in Canggu.</p>
        <div className="row"><a className="btn kit" href="#passes">Get a day pass</a><a className="btn clear" href="#classes">Book a class</a></div>
      </div>
      <button className="btn clear hero-next" onClick={() => api.current.next()}>Load next photo</button>
    </section>
  );
}
