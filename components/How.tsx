'use client';

import { useEffect, useRef, useState } from 'react';
import s from './How.module.css';
import Device from './Device';

const STEPS = [
  { t: 'Someone describes the problem', d: 'In plain words, from a screen on the floor or in the shop office. No codes or forms to learn.' },
  { t: 'LineReady writes the draft', d: 'It finds the machine, its repair history, the right manual pages and the lockout procedure that goes with it.' },
  { t: 'It checks its own work', d: 'Every statement must point to a page in your documents. Anything it can’t back up goes on a list for a person to check.' },
  { t: 'A person signs off', d: 'Nothing is sent, scheduled or closed until your supervisor approves it.' },
];

export default function How() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i)); }),
      { rootMargin: '-48% 0px -48% 0px' },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="how" className="section">
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow">How it works</p>
          <h2 className="h-section" data-words>From a jammed capper to a signed work order.</h2>
        </div>
        <div className={s.grid}>
          <ol className={s.steps}>
            {STEPS.map((st, i) => (
              <li key={st.t} data-i={i} ref={(el) => { refs.current[i] = el; }} className={`${s.step} ${active === i ? s.on : ''}`}>
                <span className={s.n}>{String(i + 1).padStart(2, '0')}</span>
                <h3 className={s.t}>{st.t}</h3>
                <p className={s.d}>{st.d}</p>
              </li>
            ))}
          </ol>
          <div className={s.stick}>
            <div className={s.sticky}>
              <Device stage={active} label={`Sample work order on a shop tablet, step ${active + 1} of 4: ${STEPS[active].t}.`} />
              <div className={s.dots} aria-hidden="true">
                {STEPS.map((_, i) => <span key={i} className={i <= active ? s.dotOn : ''} />)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
