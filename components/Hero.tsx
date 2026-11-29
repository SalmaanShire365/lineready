'use client';

import { useEffect, useState } from 'react';
import s from './Hero.module.css';
import Device from './Device';
import { Arrow } from './icons';

export default function Hero() {
  // Play the sample work order once on load: request, draft, check, sign.
  const [stage, setStage] = useState(3);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setStage(0);
    const timers = [1100, 2300, 3500].map((t, i) => window.setTimeout(() => setStage(i + 1), t));
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <section id="top" className={s.hero}>
      <div className={`wrap ${s.grid}`}>
        <div className={s.copy}>
          <span className="tag" data-rise><span className="dot" /> Booking pilot walkthroughs now</span>
          <h1 className={`h-display ${s.h1}`} data-words>
            Say what&rsquo;s wrong on the line. <span className="accent">Get back a work order ready to sign.</span>
          </h1>
          <p className="lede" data-rise=".15">
            LineReady reads your plant&rsquo;s own manuals, past work orders and lockout procedures, writes the work order, and shows where every line came from. It&rsquo;s built to run on a computer inside your building.
          </p>
          <div className={s.ctas} data-rise=".25">
            <a href="#contact" className="btn btn-ink" data-magnet>Book a walkthrough <span className="btn-arrow"><Arrow /></span></a>
            <a href="#compare" className="btn btn-ghost">See one work order, two ways</a>
          </div>
          <ul className={s.plants} data-rise=".35" aria-label="Built for">
            <li>Food &amp; beverage</li><li>Packaging</li><li>Metal fabrication</li><li>Plastics</li>
          </ul>
        </div>
        <div className={s.art}>
          <div className={s.glow} aria-hidden="true" />
          <Device stage={stage} label="A sample LineReady work order on a shop tablet: a jamming capper on Line 3, three likely causes each with its source, one cause flagged for a person, the lockout procedure attached, and a supervisor's approval." />
        </div>
      </div>
    </section>
  );
}
