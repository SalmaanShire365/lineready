'use client';

import { useEffect, useState } from 'react';
import s from './Nav.module.css';
import { Arrow, Logo } from './icons';

const LINKS = [
  { id: 'how', label: 'How it works' },
  { id: 'proof', label: 'Sources' },
  { id: 'roles', label: 'Roles' },
  { id: 'onsite', label: 'On site' },
  { id: 'pilot', label: 'Pilot' },
];

const LABELS: Record<string, string> = {
  how: 'How it works', problem: 'The problem', proof: 'Sources', compare: 'Two ways',
  roles: 'Roles', plants: 'Plants', onsite: 'On site', pilot: 'Pilot', contact: 'Walkthrough',
};

export default function Nav() {
  const [compact, setCompact] = useState(false);
  const [current, setCurrent] = useState('');

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const sections = Object.keys(LABELS)
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => { if (e.isIntersecting) setCurrent(e.target.id); });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((el) => io.observe(el));
    return () => { window.removeEventListener('scroll', onScroll); io.disconnect(); };
  }, []);

  return (
    <header className={`${s.nav} ${compact ? s.compact : ''}`}>
      <a href="#top" className={s.brand} aria-label="LineReady, back to top">
        <Logo size={26} />
        <span>LineReady</span>
      </a>

      <nav className={s.island} aria-label="Main">
        <div className={s.links}>
          {LINKS.map((l) => (
            <a key={l.id} href={`#${l.id}`} className={`${s.link} ${current === l.id ? s.active : ''}`}>{l.label}</a>
          ))}
        </div>
        <div className={s.status} aria-hidden={!compact}>
          <Logo size={18} />
          <span className={s.statusLabel}>{LABELS[current] || 'LineReady'}</span>
          <a href="#contact" className={s.mini} tabIndex={compact ? 0 : -1}>
            Book <span className={s.miniArrow}><Arrow size={12} /></span>
          </a>
        </div>
      </nav>

      <a href="#contact" className={`btn btn-ink ${s.cta}`} data-magnet>
        <span className={s.long}>Book a walkthrough</span><span className={s.short}>Book</span> <span className="btn-arrow"><Arrow /></span>
      </a>
    </header>
  );
}
