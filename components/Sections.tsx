import s from './Sections.module.css';
import { Arrow, Check, Monitor, Doc, PersonCheck, Slash } from './icons';

export function Compare() {
  const today = [
    ['Technician', 'Radios the supervisor. Nobody remembers the last time this happened.'],
    ['Supervisor', 'Searches the shared drive for the capper manual. Finds an older model’s.'],
    ['Supervisor', 'Digs through past work orders by date, not by fault.'],
    ['Technician', 'Types the work order from memory. The lockout procedure is looked up separately.'],
    ['Supervisor', 'Catches a missing step and sends it back.'],
  ];
  const lr = [
    ['Technician', 'Types “Line 3 capper keeps jamming” at the shop terminal.'],
    ['LineReady', 'Drafts the work order from the right manual and past repairs, each cause with its source.'],
    ['LineReady', 'Attaches your lockout procedure as written. Flags what it can’t back up.'],
    ['Supervisor', 'Opens each source, checks the flagged items, and signs.'],
  ];
  return (
    <section id="compare" className="section">
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow">Two ways</p>
          <h2 className="h-section" data-words>One work order, two ways.</h2>
          <p className="lede" data-rise>The same jammed capper, from the first call to a signed work order.</p>
        </div>
        <div className={s.compare}>
          <div className={`card ${s.way}`} data-rise>
            <div className={s.wayHead}><h3 className="h-card">Today</h3><span className="chip chip-back">{today.length} hand-offs</span></div>
            <ol className={s.steps}>{today.map(([w, t], i) => <li key={i}><span className={s.who}>{w}</span><span>{t}</span></li>)}</ol>
            <div className={s.bar}><span style={{ width: '100%' }} className={s.barGrey} /></div>
          </div>
          <div className={`${s.way} ${s.wayDark}`} data-rise=".1">
            <div className={s.wayHead}><h3 className="h-card">With LineReady</h3><span className={`chip ${s.chipLight}`}>{lr.length} steps, sourced</span></div>
            <ol className={s.steps}>{lr.map(([w, t], i) => <li key={i}><span className={s.who}>{w}</span><span>{t}</span></li>)}</ol>
            <div className={s.bar}><span style={{ width: '40%' }} className={s.barSaffron} /></div>
          </div>
        </div>
        <p className={s.note}>An illustration of a typical request, not a measured result. The bars show the shape of the work, not data.</p>
      </div>
    </section>
  );
}

export function Plants() {
  const plants = [
    ['Food & beverage', 'Fillers, cappers and pasteurizers where a jam stops the whole line and sanitation sets the restart.'],
    ['Packaging', 'Many similar machines from different makers, each with its own manual and its own quirks.'],
    ['Metal fabrication', 'Presses, brakes and welders where the lockout steps matter as much as the fix.'],
    ['Plastics & molding', 'Molds, heaters and robots where the same fault returns between product changeovers.'],
  ];
  return (
    <section id="plants" className={`section ${s.plantsSec}`}>
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow">Where it fits</p>
          <h2 className="h-section" data-words>Built for plants that run lines. Next to the CMMS you already have.</h2>
        </div>
        <div className={s.plants}>
          {plants.map(([t, d], i) => (
            <div key={t} className={`card ${s.plant}`} data-rise={String(i * 0.06)}>
              <h3 className="h-card">{t}</h3><p>{d}</p>
            </div>
          ))}
        </div>
        <div className={`card ${s.flow}`} data-rise>
          <div className={s.flowCopy}>
            <h3 className="h-card">LineReady doesn&rsquo;t replace your maintenance system.</h3>
            <p>It prepares the work order. Once it&rsquo;s approved, it goes into the system your team already uses. During a pilot we set up that hand-off with you, starting with a simple file export.</p>
          </div>
          <div className={s.flowDiagram} role="img" aria-label="A floor request goes to LineReady, which drafts, checks and waits for sign-off. The approved work order then goes to your CMMS, which schedules and tracks it.">
            <div className={s.node}><b>Floor request</b><span>plain words</span></div>
            <span className={s.edge}><Arrow size={14} /></span>
            <div className={`${s.node} ${s.nodeHot}`}><b>LineReady</b><span>drafts, checks, waits</span></div>
            <span className={s.edge}><Arrow size={14} /></span>
            <div className={s.node}><b>Your CMMS</b><span>schedules, tracks</span></div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Trust() {
  const wont = [
    'Guess a fault code you didn’t give it.',
    'Write its own lockout steps. It attaches the procedure you already approved.',
    'Schedule or close work on its own.',
    'Touch your machines or controls. It only prepares paperwork.',
  ];
  const facts = [
    { icon: <Monitor />, t: 'On hardware you own', d: 'Set up on a computer at your site. We don’t sell you hardware.' },
    { icon: <Doc />, t: 'A record of every draft', d: 'Who asked, what it wrote, what it flagged and who approved it. We’ll show you the record during a walkthrough.' },
    { icon: <PersonCheck />, t: 'Your people stay in charge', d: 'The person who asks for a work order can’t approve it too. You set who signs off.' },
  ];
  return (
    <section id="onsite" className="section">
      <div className={`wrap ${s.trust}`}>
        <div>
          <div className="section-head">
            <p className="eyebrow">On site</p>
            <h2 className="h-section" data-words>Built to stay in your building.</h2>
            <p className="lede" data-rise>LineReady is designed to run on a computer at your plant, with no outside AI service. Your manuals and records stay on hardware you control.</p>
          </div>
          <ul className={s.facts}>
            {facts.map((f, i) => (
              <li key={f.t} data-rise={String(i * 0.06)}>
                <span className={s.factIc}>{f.icon}</span>
                <div><h3>{f.t}</h3><p>{f.d}</p></div>
              </li>
            ))}
          </ul>
        </div>
        <div className={s.wont} data-rise=".1">
          <p className={s.wontK}>Limits we keep</p>
          <h3 className={s.wontT}>What LineReady won&rsquo;t do</h3>
          <ul>
            {wont.map((w) => <li key={w}><span className={s.slash}><Slash size={20} /></span>{w}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Pilot() {
  const phases = [
    { w: 'Weeks 1–2', t: 'Set up', d: 'We load the manuals, past work orders and lockout procedures for one line.', pts: ['One production line', 'Your documents only', 'Agree what success means'] },
    { w: 'Weeks 3–6', t: 'Real requests', d: 'Your team uses it on real requests. Your supervisor approves every work order.', pts: ['Real breakdowns', 'Every order signed by you', 'Hand-off to your CMMS'], hot: true },
    { w: 'Weeks 7–8', t: 'Review', d: 'We review together what it got right, what it flagged and what it missed.', pts: ['Right, flagged, missed', 'Your team’s feedback', 'Decide on next lines'] },
  ];
  return (
    <section id="pilot" className={`section ${s.pilotSec}`}>
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow">Pilot</p>
          <h2 className="h-section" data-words>Start with one line for eight weeks.</h2>
          <p className="lede" data-rise>A pilot on one production line shows you what LineReady gets right before you commit to more. We agree on what success looks like before we start.</p>
        </div>
        <ol className={s.phases}>
          {phases.map((p, i) => (
            <li key={p.w} className={`${s.phase} ${p.hot ? s.phaseHot : ''}`} data-rise={String(i * 0.08)}>
              {p.hot && <span className={s.badge}>Most of the pilot</span>}
              <p className={s.when}>{p.w}</p>
              <h3 className={s.phaseT}>{p.t}</h3>
              <p className={s.phaseD}>{p.d}</p>
              <ul className={s.pts}>{p.pts.map((x) => <li key={x}><Check size={14} />{x}</li>)}</ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
