'use client';
import { useMemo, useState } from 'react';
import data from '@/lib/data.json';
import { ask, onTouch } from '@/lib/util';
import Sheet from './Sheet';
const hr = (t) => +t.slice(0, 2) + +t.slice(3) / 60;
const lab = (h) => (h === 12 ? '12pm' : h > 12 ? `${h - 12}pm` : `${h}am`);
const PT = [
  ['ashleigh', 'Ashleigh', 'Strength & conditioning', 'Ashleigh brings a wealth of expertise in strength and conditioning, mindset, women’s confidence, and health and wellbeing.'],
  ['oli', 'Oli', 'Metabolic conditioning', 'A food behaviour coach and qualified level 3 personal trainer with more than 10 years of experience, from weight loss to competing athletes.'],
  ['tommy', 'Tommy', 'Body building training', 'A qualified coach with 12+ years of experience and a degree in sports psychology and coaching.'],
  ['becky', 'Becky', 'Yoga, Pilates & rehabilitation', 'A movement specialist with over 20 years of experience in yoga, Pilates and rehabilitation.'],
];
const GROUP = [
  ['mei', 'Mei', 'Functional training', 'Certified calisthenics trainer and sports nutrition advisor with seven years of coaching.'],
  ['stella', 'Stella', 'Pilates & mobility', 'Movement specialist and teacher trainer, teaching since 2010 in Bali and Australia.'],
  ['ika', 'Ika Dewi', 'Yoga, mobility & alignment', 'Bali-born, qualified yoga teacher who focuses on physical alignment in her classes.'],
  ['komang', 'Komang', 'Muay Thai', 'Over ten years in the industry, coaching all levels from beginners to competitive athletes.'],
  ['william', 'William', 'Strength & conditioning', 'Coaching for more than 10 years. Teaches Factory Fit and HYROX classes.'],
  ['gege', 'Gege', 'Strength & conditioning', 'Olympic weightlifting specialist and professional CrossFit athlete since 2021.'],
  ['konstantinus', 'Konstantinus', 'Yoga', 'Leads Vinyasa and flow yoga, with a 200-hour yoga teacher training completed in Bali.'],
];
function Row({ c, on, dim, pick }) {
  return <li><button className={`cls ${on ? 'on' : ''} ${dim ? 'dim' : ''}`} aria-pressed={on} onClick={pick} {...onTouch(pick)}><b>{c.s}</b><span>{c.n}</span><em>{c.c}</em></button></li>;
}
export default function Classes() {
  const [tab, setTab] = useState('group'), [day, setDay] = useState(0), [a, setA] = useState(6), [b, setB] = useState(22), [sel, setSel] = useState(data.days[0].list[0]), [sheet, setSheet] = useState(null), [turned, setTurned] = useState(null);
  const list = data.days[day].list, free = (c) => hr(c.s) >= a && hr(c.e) <= b;
  const shown = useMemo(() => [...list.filter(free), ...list.filter((c) => !free(c))].slice(0, 6), [day, a, b]);
  const count = list.filter(free).length;
  const choose = (n) => { setDay(n); setSel(data.days[n].list.find(free) || data.days[n].list[0]); };
  return (
    <section className="sec classes" id="classes">
      <div className="cls-top"><div><h2 data-up>Find your hour</h2><p data-up>53 classes in a typical week. All are included with Gold and Silver.</p></div>
        <div className="switch" role="group" aria-label="Type of training" data-up><button aria-pressed={tab === 'group'} onClick={() => setTab('group')}>Group classes</button><button aria-pressed={tab === 'pt'} onClick={() => setTab('pt')}>Personal training</button></div></div>
      {tab === 'group' ? (
        <div className="cls-body">
          <div className="cls-left">
            <div className="days" role="group" aria-label="Day">{data.days.map((d, n) => <button key={d.d} aria-pressed={n === day} onClick={() => choose(n)} {...onTouch(() => choose(n))}>{d.d}</button>)}</div>
            <div className="hours"><div className="hours-txt"><span>Free from <b>{lab(a)}</b> to <b>{lab(b)}</b></span><span aria-live="polite">{count} {count === 1 ? 'class fits' : 'classes fit'}</span></div>
              <div className="range" style={{ '--a': (a - 6) / 16, '--b': (b - 6) / 16 }}><input type="range" min="6" max="22" value={a} aria-label="Free from" aria-valuetext={lab(a)} onChange={(e) => setA(Math.min(+e.target.value, b - 1))} /><input type="range" min="6" max="22" value={b} aria-label="Free until" aria-valuetext={lab(b)} onChange={(e) => setB(Math.max(+e.target.value, a + 1))} /></div></div>
            <ul className="rows">{shown.map((c) => <Row key={c.s + c.n + day} c={c} on={sel === c} dim={!free(c)} pick={() => setSel(c)} />)}</ul>
            <div className="cls-foot"><small>Typical week. We confirm times on WhatsApp.</small>{list.length > 6 && <button className="link" onClick={() => setSheet('day')}>All {list.length} on {data.days[day].d}</button>}</div>
          </div>
          <figure className="cls-pic clip" data-lanes="right">
            <img key={sel.p} className="swap" src={`/img/class-${sel.p}.webp`} alt="" loading="lazy" />
            <figcaption><h3>{sel.n}</h3><p>{sel.a}</p><button className="btn kit" onClick={() => ask(`Hi, I'd like to book ${sel.n} on ${data.days[day].d} at ${sel.s} with ${sel.c}.`)}>Ask for a spot</button></figcaption>
          </figure>
        </div>
      ) : (
        <div className="pt">
          <ul className="flips">{PT.map(([k, n, w, bio]) => (
            <li key={k} className={`flip ${turned === k ? 'turned' : ''}`} onPointerEnter={(e) => e.pointerType === 'mouse' && setTurned(k)} onPointerLeave={(e) => e.pointerType === 'mouse' && setTurned(null)} onClick={(e) => !e.target.closest('.btn') && setTurned(turned === k && !matchMedia('(hover:hover)').matches ? null : k)} onFocus={() => setTurned(k)}>
              <div className="flip-in"><div className="face"><img src={`/img/coach-${k}.webp`} alt={`${n}, coach`} /><div><h3>{n}</h3><span>{w}</span></div></div>
                <div className="face back"><h3>{n}</h3><p>{bio}</p><button className="btn kit" onClick={() => ask(`Hi, I'd like to book a training session with ${n}.`)}>Ask for {n}</button></div></div>
            </li>))}</ul>
          <button className="link" onClick={() => setSheet('coaches')}>Meet the seven group class coaches</button>
        </div>
      )}
      {sheet === 'day' && <Sheet title={`All classes on ${data.days[day].d}`} onClose={() => setSheet(null)}><ul className="rows">{list.map((c) => <Row key={c.s + c.n} c={c} on={sel === c} pick={() => setSel(c)} />)}</ul><button className="btn" onClick={() => { const s = sel; setSheet(null); setTimeout(() => ask(`Hi, I'd like to book ${s.n} on ${data.days[day].d} at ${s.s} with ${s.c}.`), 60); }}>Ask for {sel.n}</button></Sheet>}
      {sheet === 'coaches' && <Sheet title="Group class coaches" onClose={() => setSheet(null)}><ul className="crew">{GROUP.map(([k, n, w, bio]) => <li key={k}><img src={`/img/coach-${k}.webp`} alt={`${n}, coach`} loading="lazy" /><div><h3>{n}</h3><strong>{w}</strong><p>{bio}</p></div></li>)}</ul></Sheet>}
    </section>
  );
}
