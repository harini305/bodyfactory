'use client';
import { useEffect, useRef, useState } from 'react';
import Sheet from './Sheet';
import data from '@/lib/data.json';
const Q = [
  ['Can I just walk in?', 'Yes. Come any day between 6am and 10pm, buy your pass at reception and start.'],
  ['What should I wear?', 'Closed-toe trainers on the gym floor, swimwear in Recovery. No jeans or beachwear.'],
  ['Do I get a locker and towel?', 'Yes. Lockers are free against a Rp 100.000 or scooter-key deposit.'],
  ['Can I cancel a class?', 'Yes, at least three hours before. Entry closes five minutes after the start.'],
];
export default function Visit() {
  const [msg, setMsg] = useState(''), [num, setNum] = useState('628113810255'), [map, setMap] = useState(false), [more, setMore] = useState(false), [open, setOpen] = useState(0), root = useRef(null);
  useEffect(() => {
    const f = (e) => { setMsg(e.detail.text); setNum(e.detail.number || '628113810255'); }; addEventListener('bfb:ask', f);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setMap(true); io.disconnect(); } }, { rootMargin: '600px' }); io.observe(root.current);
    return () => { removeEventListener('bfb:ask', f); io.disconnect(); };
  }, []);
  const send = (e) => { e.preventDefault(); const d = new FormData(e.target); const t = [msg, `Name: ${d.get('fullname')}`, d.get('date') && `Start: ${d.get('date')}`].filter(Boolean).join('\n'); window.open(`https://wa.me/${num}?text=${encodeURIComponent(t)}`, '_blank', 'noopener'); };
  return (
    <>
      <section className="sec visit" id="visit" ref={root}>
        <div className="vis-text"><h2 data-up>Walk in any day</h2><p data-up>6am to 10pm. Closed only on Nyepi Day.</p>
          <div className="faq" data-up>{Q.map(([q, a], i) => <details key={q} open={open === i}><summary onClick={(e) => { e.preventDefault(); setOpen(open === i ? -1 : i); }}>{q}</summary><p>{a}</p></details>)}</div>
          <button className="link" onClick={() => setMore(true)}>House rules and more</button></div>
        <div className="vis-map clip" data-lanes="left">{map && <iframe title="Map to Body Factory Bali" loading="lazy" src="https://www.google.com/maps?q=Body+Factory+Bali,+Jl.+Nelayan+No.27,+Canggu&z=15&output=embed" />}</div>
        <form onSubmit={send}><h3>Send a request</h3>
          <label>Name<input name="fullname" autoComplete="name" required /></label><label>Start date<input name="date" type="date" /></label>
          <label className="grow">Message<textarea name="message" required value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Tell us what you would like to try" /></label>
          <button className="btn">Open in WhatsApp</button></form>
      </section>
      <footer className="foot"><div><a href="#top" aria-label="Body Factory Bali, to the top"><img src="/img/logo-light.webp" alt="" width="1097" height="380" /></a><address>Jl. Nelayan No.27, Canggu, Bali 80361</address><a href="mailto:info@bodyfactorybali.com">info@bodyfactorybali.com</a><a href="tel:+628113810255">+62 811-3810-255</a><nav aria-label="Footer"><a href="#floor">The floor</a><a href="#classes">Classes</a><a href="#recover">Recover</a><a href="#cafe">Café</a><a href="#passes">Passes</a></nav></div><small>BF Lifestyle Group Pte. Ltd.</small></footer>
      {more && <Sheet title="House rules and more" onClose={() => setMore(false)}><div className="faq">{data.passFaq.map(([q, a]) => <details key={q} name="rules"><summary>{q[0] + q.slice(1).toLowerCase().replace('body factory bali', 'Body Factory Bali').replace(/\bi\b/g, 'I').replace('recovery', 'Recovery')}</summary><p>{a}</p></details>)}</div></Sheet>}
    </>
  );
}
