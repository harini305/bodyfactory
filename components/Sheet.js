'use client';
import { useEffect, useRef } from 'react';
export default function Sheet({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => { const d = ref.current; d.showModal(); window.__lenis?.stop(); return () => { window.__lenis?.start(); }; }, []);
  return (
    <dialog ref={ref} className="sheet" aria-label={title} data-lenis-prevent onClose={onClose} onClick={(e) => e.target === ref.current && ref.current.close()}>
      <div className="sheet-in"><div className="sheet-top"><h2>{title}</h2><button className="btn" onClick={() => ref.current.close()}>Close</button></div>{children}</div>
    </dialog>
  );
}
