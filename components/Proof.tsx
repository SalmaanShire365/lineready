import s from './Proof.module.css';
import { Check, Flag, Lock } from './icons';

const POINTS = [
  { t: 'Cited to the page', d: 'Each cause and step shows the manual section or past work order it came from. Your supervisor can open it beside the claim.' },
  { t: 'Lockout as written', d: 'LineReady never writes its own safety steps. It attaches the lockout procedure you already approved, unchanged.' },
  { t: 'Gaps said out loud', d: 'If your files don’t support something, it isn’t dressed up as an answer. It goes on a short list for a person to decide.' },
];

export default function Proof() {
  return (
    <section id="proof" className={`section ${s.sec}`}>
      <div className={`wrap ${s.grid}`}>
        <div className={s.copy}>
          <div className="section-head">
            <p className="eyebrow">Sources</p>
            <h2 className="h-section" data-words>Every line has a receipt.</h2>
            <p className="lede" data-rise>A work order is only as good as what it&rsquo;s based on. LineReady shows its working, so your team can trust it or correct it.</p>
          </div>
          <ol className={s.points}>
            {POINTS.map((p, i) => (
              <li key={p.t} data-rise={String(i * 0.08)}>
                <span className={s.n}>{String(i + 1).padStart(2, '0')}</span>
                <div><h3 className="h-card">{p.t}</h3><p>{p.d}</p></div>
              </li>
            ))}
          </ol>
        </div>

        <div className={s.stick}>
          <div className={`card ${s.receipt}`} data-rise=".1">
            <div className={s.rHead}>
              <div><p className={s.k}>Claim</p><p className={s.claim}>Cap chute out of alignment</p></div>
              <span className="chip chip-src"><Check size={11} /> Checked</span>
            </div>
            <div className={s.source}>
              <p className={s.k}>Source</p>
              <p className={s.doc}>CX-200 capper manual, section 6.2, p. 41</p>
              <blockquote className={s.quote}>
                If caps skew as they reach the chuck, <mark>check chute alignment against the guide rail</mark> before adjusting torque.
              </blockquote>
            </div>
            <div className={s.rows}>
              <div className={s.row}><span className={s.ic}><Check size={12} /></span><span>Worn star wheel</span><span className="chip chip-src">WO-26-0056</span></div>
              <div className={`${s.row} ${s.flag}`}><span className={s.ic}><Flag size={11} /></span><span>Cap supplier lot</span><span className="chip chip-warn">No source, needs a person</span></div>
              <div className={`${s.row} ${s.lock}`}><span className={s.ic}><Lock size={12} /></span><span>Lockout procedure</span><span className="chip chip-warn">ECP-CAP-03, as written</span></div>
            </div>
            <p className={s.foot}>Sample machine, manual text and work order numbers.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
