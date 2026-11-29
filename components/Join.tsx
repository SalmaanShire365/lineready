'use client';

import { FormEvent, useState } from 'react';
import s from './Join.module.css';
import { Arrow, Logo } from './icons';

const EMAIL = 'salmaanshire@gmail.com';
const PHONE = '952-212-5131';

export function Join() {
  const [sent, setSent] = useState(false);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const role = String(data.get('role') || '');
    const from = String(data.get('email') || '');
    const body = `Hi Salmaan,\n\nI'd like to book a LineReady walkthrough.\n\nRole: ${role}\nEmail: ${from}\n\nOne maintenance problem we could use as the example:\n`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('LineReady walkthrough')}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <section id="contact" className={s.join}>
      <div className={`wrap ${s.inner}`}>
        <p className={s.k}>Walkthrough</p>
        <h2 className={s.h} data-words>
          Bring one line. <span className={s.hl}>We&rsquo;ll show you the rest.</span>
        </h2>
        <p className={s.sub} data-rise>In a 20-minute walkthrough, we&rsquo;ll turn one of your real maintenance problems into a sample work order.</p>

        <form className={s.form} onSubmit={submit} data-rise=".1">
          <label className={s.select}>
            <span>I&rsquo;m a</span>
            <select name="role" defaultValue="Maintenance manager" aria-label="Your role">
              <option>Maintenance manager</option>
              <option>Plant manager</option>
              <option>Owner</option>
              <option>Supervisor or technician</option>
              <option>Something else</option>
            </select>
          </label>
          <label className="sr-only" htmlFor="join-email">Work email</label>
          <input id="join-email" className={s.input} type="email" name="email" required placeholder="you@yourplant.com" autoComplete="email" />
          <button type="submit" className="btn btn-saffron" data-magnet>Book a walkthrough <span className="btn-arrow"><Arrow /></span></button>
        </form>
        <p className={s.status} role="status">
          {sent ? 'Your email app should open with a message ready to send.' : null}
        </p>
        <p className={s.direct}>
          Or reach Salmaan directly: <a href={`mailto:${EMAIL}`}>{EMAIL}</a> · <a href="tel:+19522125131">{PHONE}</a>
        </p>
      </div>
    </section>
  );
}

export function Footer() {
  const links = [
    ['How it works', '#how'], ['Sources', '#proof'], ['Two ways', '#compare'], ['Roles', '#roles'], ['On site', '#onsite'], ['Pilot', '#pilot'],
  ];
  return (
    <footer className={s.footer}>
      <div className={`wrap ${s.fGrid}`}>
        <div className={s.fBrand}>
          <a href="#top" className={s.fLogo}><Logo size={24} /> LineReady</a>
          <p>Work orders drafted from your own documents, approved by your own people. Shakopee, Minnesota.</p>
        </div>
        <nav aria-label="Footer">
          <p className={s.fK}>Explore</p>
          <ul>{links.map(([t, h]) => <li key={h}><a href={h}>{t}</a></li>)}</ul>
        </nav>
        <div>
          <p className={s.fK}>Contact</p>
          <ul><li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li><li><a href="tel:+19522125131">{PHONE}</a></li></ul>
        </div>
      </div>
      <div className={`wrap ${s.fFoot}`}>
        <span>© 2026 LineReady</span>
        <span>Machines, manual text and work orders shown on this page are samples.</span>
      </div>
    </footer>
  );
}
