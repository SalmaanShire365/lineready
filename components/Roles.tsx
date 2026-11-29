'use client';

import { useRef, useState, KeyboardEvent } from 'react';
import s from './Roles.module.css';
import { Check } from './icons';

const ROLES = [
  {
    id: 'tech', label: 'Technician', kicker: 'For technicians', title: 'Describe it once, in plain words.',
    body: 'No codes, no forms. Say what the machine is doing and get back a work order you can start from.',
    seesFirst: 'The draft and its lockout procedure',
    items: [
      { t: 'Plain-words requests', d: 'Ask from a shop terminal or an office screen.' },
      { t: 'Sources on every step', d: 'See which manual page each step came from.' },
      { t: 'Lockout attached', d: 'Your approved procedure comes with the order, not retyped.' },
      { t: 'Past fixes in view', d: 'What worked on this machine last time, with the work order number.' },
    ],
  },
  {
    id: 'sup', label: 'Supervisor', kicker: 'For supervisors', title: 'Review the sources, then sign.',
    body: 'Every cause and step links to where it came from. Anything unsupported is set aside for you to decide.',
    seesFirst: 'What needs a decision',
    items: [
      { t: 'Cited claims', d: 'Open the cited page next to each claim.' },
      { t: 'Approve or send back', d: 'One tap either way, with a note for the requester.' },
      { t: 'Flagged items first', d: 'The things LineReady couldn’t back up are at the top.' },
      { t: 'Separation of duties', d: 'Requesters can never approve their own orders.' },
    ],
  },
  {
    id: 'mgr', label: 'Maintenance manager', kicker: 'For maintenance managers', title: 'The same work order, every shift.',
    body: 'Every shift writes the same way, from the same documents, so the next tech isn’t starting from scratch.',
    seesFirst: 'Consistency across lines',
    items: [
      { t: 'One format', d: 'The same fields and layout for every line and shift.' },
      { t: 'Repeat faults', d: 'See when the same cause keeps coming back.' },
      { t: 'Knowledge kept', d: 'Fixes stay with the plant when people move on.' },
      { t: 'Your CMMS stays', d: 'Approved orders go into the system you already use.' },
    ],
  },
  {
    id: 'qa', label: 'QA & safety', kicker: 'For QA and safety', title: 'A trail you can follow.',
    body: 'See who asked, what was drafted, what was flagged and who signed, for every work order.',
    seesFirst: 'The record behind each order',
    items: [
      { t: 'Safety text untouched', d: 'Lockout procedures cited as written, never rewritten.' },
      { t: 'Release fields', d: 'Sanitation or QA release can be a required field.' },
      { t: 'Who did what', d: 'Requester, drafter and approver kept separate.' },
      { t: 'Kept on site', d: 'Records stay on your own hardware.' },
    ],
  },
];

export default function Roles() {
  const [i, setI] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent, idx: number) => {
    const n = ROLES.length;
    const map: Record<string, number> = { ArrowRight: (idx + 1) % n, ArrowLeft: (idx - 1 + n) % n, Home: 0, End: n - 1 };
    if (e.key in map) { e.preventDefault(); setI(map[e.key]); tabs.current[map[e.key]]?.focus(); }
  };

  return (
    <section id="roles" className="section">
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow">Everyone on the job</p>
          <h2 className="h-section" data-words>Each person sees their part of the job.</h2>
        </div>

        <div className={s.tabs} role="tablist" aria-label="Roles" data-rise>
          {ROLES.map((ro, idx) => (
            <button
              key={ro.id} ref={(el) => { tabs.current[idx] = el; }} type="button" role="tab"
              id={`tab-${ro.id}`} aria-controls={`panel-${ro.id}`} aria-selected={i === idx} tabIndex={i === idx ? 0 : -1}
              className={`${s.tab} ${i === idx ? s.on : ''}`} onClick={() => setI(idx)} onKeyDown={(e) => onKey(e, idx)}
            >
              {ro.label}<span className={s.count}>{ro.items.length}</span>
            </button>
          ))}
        </div>

        {ROLES.map((ro, idx) => (
          <div key={ro.id} className={s.panel} id={`panel-${ro.id}`} role="tabpanel" aria-labelledby={`tab-${ro.id}`} hidden={i !== idx}>
            <div className={s.dark}>
              <p className={s.kicker}>{ro.kicker}</p>
              <h3 className={s.title}>{ro.title}</h3>
              <p className={s.body}>{ro.body}</p>
              <div className={s.meta}>
                <div><p className={s.metaK}>Sees first</p><p className={s.metaV}>{ro.seesFirst}</p></div>
              </div>
            </div>
            <ul className={s.items}>
              {ro.items.map((it) => (
                <li key={it.t}>
                  <span className={s.ic}><Check size={13} /></span>
                  <div><h4>{it.t}</h4><p>{it.d}</p></div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
