'use client';

import { useRef, useState, KeyboardEvent } from 'react';
import s from './Problem.module.css';
import { Doc, Search } from './icons';

const TABS = {
  files: {
    label: 'Shared drive',
    count: '37 files',
    rows: [
      { name: 'Capper_manual_FINAL_v2.pdf', note: 'Older model' },
      { name: 'CX200 manual (scan).pdf', note: 'No text layer' },
      { name: 'Line3_capper_notes_Dave.docx', note: 'Last edited 2019' },
      { name: 'Capper manual copy.pdf', note: 'Duplicate' },
      { name: 'LOTO procedures 2022.xlsx', note: 'Which version?' },
    ],
  },
  orders: {
    label: 'Past work orders',
    count: '214 results',
    rows: [
      { name: 'WO-24-0311  Capper issue', note: 'No fault noted' },
      { name: 'WO-25-0098  Line 3 down', note: 'Fix not recorded' },
      { name: 'WO-25-0412  Jam', note: 'Which machine?' },
      { name: 'WO-26-0056  Star wheel replaced', note: 'The useful one' },
      { name: 'WO-26-0077  See previous', note: 'Previous what?' },
    ],
  },
} as const;

type Key = keyof typeof TABS;

export default function Problem() {
  const [tab, setTab] = useState<Key>('files');
  const keys = Object.keys(TABS) as Key[];
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, idx: number) => {
    const n = keys.length;
    const map: Record<string, number> = { ArrowRight: (idx + 1) % n, ArrowLeft: (idx - 1 + n) % n, Home: 0, End: n - 1 };
    if (e.key in map) { e.preventDefault(); setTab(keys[map[e.key]]); refs.current[map[e.key]]?.focus(); }
  };
  return (
    <section id="problem" className="section">
      <div className={`wrap ${s.grid}`}>
        <div className={s.copy}>
          <p className="eyebrow">The problem</p>
          <h2 className="h-section" data-words>Most breakdowns have happened before. Finding the last fix is the slow part.</h2>
          <p className="lede" data-rise>
            Manuals sit in binders, on a shared drive and in someone&rsquo;s email. Past work orders live in a system nobody enjoys searching. Each shift writes them its own way, and when your most experienced tech retires, much of what they know leaves with them.
          </p>
        </div>

        <div className={`card ${s.panel}`} data-rise=".1">
          <div className={s.panelHead}>
            <div className={s.search}><Search size={15} /> capper jam line 3</div>
            <div className={s.seg} role="tablist" aria-label="Where to look">
              {keys.map((k, idx) => (
                <button
                  key={k} ref={(el) => { refs.current[idx] = el; }} type="button" role="tab"
                  id={`ptab-${k}`} aria-controls={`ppanel-${k}`} aria-selected={tab === k} tabIndex={tab === k ? 0 : -1}
                  className={tab === k ? s.segOn : ''} onClick={() => setTab(k)} onKeyDown={(e) => onKey(e, idx)}
                >
                  {TABS[k].label}
                </button>
              ))}
            </div>
          </div>
          {keys.map((k) => (
            <div key={k} className={s.result} id={`ppanel-${k}`} role="tabpanel" aria-labelledby={`ptab-${k}`} hidden={tab !== k}>
              <div className={s.resultHead}><span>{TABS[k].label}</span><b>{TABS[k].count}</b></div>
              <ul className={s.list}>
                {TABS[k].rows.map((r) => (
                  <li key={r.name} className={r.note === 'The useful one' ? s.good : ''}>
                    <span className={s.icon}><Doc size={16} /></span>
                    <span className={s.name}>{r.name}</span>
                    <span className={s.note}>{r.note}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className={s.foot}>Sample search. One useful result, buried.</p>
        </div>
      </div>
    </section>
  );
}
