'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { arrived, program, texture, load, cover, still, onTouch } from '@/lib/util';
import Sheet from './Sheet';
const TAIL = 'infused water and ginger tea are all included. Recovery is open from 6am to 10pm every day and comes with Gold and Bronze. Bring swimwear, and shower first.';
const S = [
  ['Sauna', 'Dry heat', 'sauna', `Finish on the timber benches. The sauna is dry heat over hot stones, with a window looking out to the pools. Go back to the cold when you have had enough, and repeat. Daybeds, towels, ${TAIL}`, 'Timber sauna with hot stones and tiered benches', '50% 50%'],
  ['Hot pool', '42°', 'hot', `Then let go. The hot pool is salt water at 42 degrees, wide enough to sit around with friends, with palms on one side and the sauna on the other. Daybeds, towels, ${TAIL}`, 'Four friends sitting around the hot pool', '50% 70%'],
  ['Cold pool', '12°', 'cold', `A gentler cold. The cold pool sits at 12 degrees, and it is the easy way to cool down after a class or a sauna. Stay a little longer here than in the ice. Daybeds, towels, ${TAIL}`, 'Stone pools in front of the glass sauna', '50% 80%'],
  ['Ice bath', '4°', 'ice', `Start with the hard one. The ice bath is kept at 4 degrees to ease sore and aching muscles after training. Break the ice, breathe slowly and step in. Daybeds, towels, ${TAIL}`, 'Small stone plunge tub under a white canopy', '50% 60%'],
];
const COL = ['#3A1F12', '#33231B', '#27292B', '#222A30'];
const VS = `attribute vec2 p;attribute vec2 c;attribute vec3 b;attribute float r;uniform float fall,asp;uniform vec2 hit;varying vec2 uv;varying vec3 e;varying float li;
void main(){vec2 q=p;float d=distance(c*vec2(asp,1.),hit*vec2(asp,1.));float t=max(0.,fall-d*.16-r*.12);float a=t*(r-.5)*7.,b2=t*(fract(r*7.3)-.5)*9.;vec2 o=(p-c)*vec2(asp,1.);
o=mat2(cos(a),sin(a),-sin(a),cos(a))*o;o.y*=cos(b2);float z=t*(.5+r);vec2 w=c*vec2(asp,1.)+o+vec2((r-.5)*t*.9,-3.6*t*t);w*=1.+z*.35;gl_Position=vec4(w/vec2(asp,1.),0.,1.);uv=p*.5+.5;e=b;li=sin(b2)*.5;}`;
const FS = `precision highp float;uniform sampler2D t;uniform vec4 cv;uniform float grow,melt,crack,asp,time;varying vec2 uv;varying vec3 e;varying float li;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.3)*.28+n(p*5.1)*.17;}
void main(){vec2 p=uv*vec2(asp,1.);float f=fb(p*5.),edge=min(min(uv.x*asp,(1.-uv.x)*asp),min(uv.y,1.-uv.y));
float fr=abs(n(p*vec2(9.,26.)+f*6.)-.5)*2.;fr=pow(1.-fr,5.);float fr2=pow(1.-abs(n(p*vec2(30.,11.)-f*7.)-.5)*2.,6.);
float g=smoothstep(0.,.16,grow*1.15-edge*1.15-f*.42+.02);
float run=n(vec2(uv.x*38.,1.))*.5+n(vec2(uv.x*11.,4.))*.5;g*=1.-smoothstep(-.12,.02,melt*2.1-(1.-uv.y)*-.0-uv.y*.0-run*.75-f*.35);
vec2 off=(vec2(f,fb(p*5.+9.))-.5)*.07;vec3 c=texture2D(t,(uv+off)*cv.xy+cv.zw).rgb;
float thick=smoothstep(.55,0.,edge);vec3 ice=mix(c*vec3(.62,.8,.9)+vec3(.12,.2,.25),vec3(.86,.94,.97),clamp(.16+thick*.45+(fr*.55+fr2*.35)*(.45+thick),0.,.93));ice+=li;
float m=min(min(e.x,e.y),e.z);float ln=(1.-smoothstep(.0,.035,m))*crack;ice=mix(ice,vec3(1.),ln*.85);ice-=smoothstep(.035,.05,m)*(1.-smoothstep(.05,.11,m))*crack*.16;
float rim=smoothstep(.02,.4,g)*(1.-smoothstep(.4,.95,g));ice+=rim*.25;gl_FragColor=vec4(clamp(ice,0.,1.)*g,g);}`;

export default function Recover() {
  const [i, setI] = useState(2), [pic, setPic] = useState(2), [near, setNear] = useState(false), pics = useRef([]), [iced, setIced] = useState(false), [rules, setRules] = useState(false), cur = useRef(2), cv = useRef(null), api = useRef({});
  useEffect(() => {
    const c = cv.current; let gl, pr, tex, size, count = 0, dead = false, tl, timer, stage = 0; const st = { grow: 0, melt: 0, crack: 0, fall: 0 };
    const draw = () => {
      if (!gl) return; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (st.grow <= 0 || st.melt >= 1) return;
      for (const k in st) gl.uniform1f(pr.u(k), st[k]); gl.drawArrays(gl.TRIANGLES, 0, count);
    };
    const mesh = (hx, hy) => { // shards: rings of triangles around the point that was hit
      const asp = c.width / c.height, small = c.clientWidth < 700, R = small ? 9 : 13, rings = [0, 0.16, 0.42, 0.85, 1.5, 4.2], pt = {}, v = [];
      const at = (k, r) => { k = (k + R) % R; const id = `${k},${r}`; return (pt[id] ??= (() => { const a = ((k + (Math.random() - 0.5) * 0.55 * (r < 5)) / R) * Math.PI * 2, d = rings[r] * (r < 5 && r > 0 ? 0.75 + Math.random() * 0.5 : 1); return [hx + (Math.cos(a) * d) / asp, hy + Math.sin(a) * d]; })()); };
      const tri = (a, b, d) => { const cx = (a[0] + b[0] + d[0]) / 3, cy = (a[1] + b[1] + d[1]) / 3, r = Math.random(); [[a, 1, 0, 0], [b, 0, 1, 0], [d, 0, 0, 1]].forEach(([q, ...e]) => v.push(q[0], q[1], cx, cy, ...e, r)); };
      for (let r = 0; r < 5; r++) for (let k = 0; k < R; k++) { const a = at(k, r), b = at(k + 1, r), d = at(k + 1, r + 1), e = at(k, r + 1); if (r) tri(a, b, d); tri(a, d, e); }
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.DYNAMIC_DRAW); count = v.length / 8; gl.uniform2f(pr.u('hit'), hx, hy);
    };
    const fit = () => { if (!gl) return; const d = c.clientWidth < 700 ? 1 : Math.min(devicePixelRatio, 1.25); c.width = c.clientWidth * d; c.height = c.clientHeight * d; gl.viewport(0, 0, c.width, c.height); gl.uniform1f(pr.u('asp'), c.width / c.height); gl.uniform4f(pr.u('cv'), ...cover(...size, c.width, c.height, 0.5, 0.6)); draw(); };
    const init = async () => {
      if (gl || api.current.began || still()) return; api.current.began = true; const g = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true }); if (!g) return; await arrived(pics.current[3]); const im = await load(pics.current[3].currentSrc); if (dead) return;
      pr = program(g, VS, FS); size = [im.naturalWidth, im.naturalHeight]; tex = texture(g, im); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
      [['p', 2, 0], ['c', 2, 2], ['b', 3, 4], ['r', 1, 7]].forEach(([n, s, o]) => { const l = g.getAttribLocation(pr.p, n); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, s, g.FLOAT, false, 32, o * 4); });
      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); gl = g; fit(); mesh(0, 0); if (cur.current === 3) api.current.freeze();
    };
    api.current.freeze = () => { if (!gl) return; tl?.kill(); clearTimeout(timer); stage = 1; Object.assign(st, { grow: 0, melt: 0, crack: 0, fall: 0 }); mesh(0, 0); setIced(true); tl = gsap.to(st, { grow: 1.35, duration: 1.5, ease: 'power1.inOut', onUpdate: draw }); timer = setTimeout(() => { api.current.hit(); timer = setTimeout(() => api.current.hit(), 700); }, 5500); };
    api.current.hit = (x = 0.1, y = -0.1) => {
      if (!gl || !stage) return; clearTimeout(timer); tl?.kill(); st.grow = 1.35;
      if (stage === 1) { stage = 2; mesh(x, y); st.crack = 0; tl = gsap.to(st, { crack: 1, duration: 0.15, onUpdate: draw }); timer = setTimeout(() => api.current.hit(), 3000); return; }
      stage = 0; setIced(false); st.crack = 1; tl = gsap.to(st, { fall: 1.5, duration: 1.5, ease: 'none', onUpdate: draw, onComplete() { st.grow = 0; draw(); } });
    };
    api.current.melt = () => { clearTimeout(timer); if (!gl || !stage) { tl?.progress(1); return; } stage = 0; setIced(false); tl?.kill(); tl = gsap.to(st, { melt: 1, duration: 1.3, ease: 'power1.in', onUpdate: draw }); };
    api.current.init = () => init().catch(() => { gl = null; });
    const ro = new ResizeObserver(fit); ro.observe(c);
    return () => { dead = true; api.current.began = false; ro.disconnect(); tl?.kill(); clearTimeout(timer); };
  }, []);
  // The other three photos and the ice are fetched only when someone reaches for the temperatures.
  const warm = () => { setNear(true); api.current.init(); };
  const choose = (n) => { if (n === cur.current) return; warm(); const was = cur.current; cur.current = n; setI(n); arrived(pics.current[n]).then(() => cur.current === n && setPic(n)); if (n === 3) api.current.freeze(); else if (was === 3) api.current.melt(); };
  const key = (e) => { const d = { ArrowUp: -1, ArrowRight: -1, ArrowDown: 1, ArrowLeft: 1 }[e.key]; if (!d) return; e.preventDefault(); const n = Math.max(0, Math.min(3, cur.current + d)); choose(n); e.currentTarget.children[n]?.focus(); };
  const tap = (e) => { const r = e.currentTarget.getBoundingClientRect(); e.clientX ? api.current.hit(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2) : api.current.hit(); };
  return (
    <section className="sec recover" id="recover" style={{ '--bg': COL[i] }}>
      <div className="rec-text"><h2 data-up>From 4 to 42 degrees</h2>
        <div className="temps" role="group" aria-label="Temperature" onKeyDown={key} onPointerEnter={warm} onFocus={warm} data-up>{S.map((s, n) => <button key={s[0]} aria-pressed={n === i} onClick={() => choose(n)} {...onTouch(() => choose(n), 220)}><b>{s[1]}</b><span>{s[0]}</span></button>)}</div>
        <div className="stack" data-up>{S.map((s, n) => <div key={s[0]} aria-hidden={n !== i} className={n === i ? 'on' : ''}><p>{s[3]}</p></div>)}</div>
        <div className="row" data-up><a className="btn kit" href="#passes" onClick={() => window.dispatchEvent(new CustomEvent('bfb:bar', { detail: 'recovery' }))}>Get a recovery pass</a><button className="link lt" onClick={() => setRules(true)}>Pool rules</button></div></div>
      <div className="rec-pic clip" data-lanes="left">{S.map((s, n) => <img key={s[0]} ref={(el) => { pics.current[n] = el; }} className={n === pic ? 'on' : ''} sizes="(max-width:600px) 300px, (max-width:899px) 100vw, 62vw" {...(n === 2 || near ? { srcSet: `/img/rec-${s[2]}-s.webp 900w, /img/rec-${s[2]}.webp 1600w`, src: `/img/rec-${s[2]}.webp` } : {})} style={{ objectPosition: s[5] }} alt={n === pic ? s[4] : ''} loading="lazy" />)}<canvas ref={cv} aria-hidden="true" /><button className={`ice-btn ${iced ? 'on' : ''}`} tabIndex={iced ? 0 : -1} aria-hidden={!iced} onClick={tap}><span className="btn">Break the ice</span></button></div>
      {rules && <Sheet title="Pool rules" onClose={() => setRules(false)}><ul className="ticks"><li>Please shower before using the sauna or pools.</li><li>Swimwear is required at all times.</li><li>Use the steps. No diving.</li><li>Please do not use laptops.</li><li>Keep your voice down when on calls.</li><li>Smoking or vaping is strictly prohibited.</li><li>No outside food or drink, and no pets.</li></ul></Sheet>}
    </section>
  );
}
