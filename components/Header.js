'use client';
import { useEffect, useState } from 'react';
const LINKS = [['The floor', '#floor'], ['Classes', '#classes'], ['Recover', '#recover'], ['Café', '#cafe'], ['Passes', '#passes']];
export default function Header() {
  const [solid, setSolid] = useState(false), [gone, setGone] = useState(false), [open, setOpen] = useState(false);
  useEffect(() => {
    const f = () => { setSolid(scrollY > innerHeight * 0.75); setGone(document.querySelector('#visit').getBoundingClientRect().top < innerHeight * 0.3); };
    f(); addEventListener('scroll', f, { passive: true }); addEventListener('resize', f);
    return () => { removeEventListener('scroll', f); removeEventListener('resize', f); };
  }, []);
  const esc = (e) => e.key === 'Escape' && setOpen(false);
  return (
    <header className={`head ${solid || open ? 'solid' : ''} ${gone && !open ? 'gone' : ''}`} inert={gone && !open ? true : undefined} onKeyDown={esc}>
      <a href="#top" className="logo" aria-label="Body Factory Bali, to the top"><img className="dk" src="/img/logo-dark.webp" alt="" width="1097" height="380" /><img className="lt" src="/img/logo-light.webp" alt="" width="1097" height="380" /></a>
      <button className="burger" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
      <nav id="menu" className={open ? 'open' : ''} aria-label="Main">
        {LINKS.map(([t, h]) => <a key={h} href={h} onClick={() => setOpen(false)}>{t}</a>)}
        <a className="btn" href="#visit" onClick={() => setOpen(false)}>Visit us</a>
      </nav>
    </header>
  );
}
