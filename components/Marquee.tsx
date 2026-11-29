import s from './Marquee.module.css';

type Req = { machine: string; line: string; text: string; status: 'ok' | 'warn' | 'src' | 'back'; label: string };

const ROW_A: Req[] = [
  { machine: 'Capper CAP-301', line: 'Line 3', text: 'Keeps jamming on the 12 oz run', status: 'ok', label: 'Signed' },
  { machine: 'Filler FL-102', line: 'Line 1', text: 'Short fills on heads 4 and 5', status: 'src', label: '3 sources' },
  { machine: 'Labeler LB-210', line: 'Line 2', text: 'Labels wrinkling after changeover', status: 'warn', label: 'Needs a person' },
  { machine: 'Case packer CP-40', line: 'Line 3', text: 'Flaps not folding on the left side', status: 'ok', label: 'Signed' },
  { machine: 'Conveyor CV-07', line: 'Line 1', text: 'Belt tracking off near the infeed', status: 'src', label: '2 sources' },
  { machine: 'Pasteurizer PT-1', line: 'Process', text: 'Hold tube temp alarm at startup', status: 'back', label: 'Sent back' },
];
const ROW_B: Req[] = [
  { machine: 'Press PR-14', line: 'Cell B', text: 'Ram stalls before bottom of stroke', status: 'src', label: '4 sources' },
  { machine: 'Shrink tunnel ST-2', line: 'Line 2', text: 'Film not shrinking evenly', status: 'warn', label: 'Needs a person' },
  { machine: 'Palletizer PL-3', line: 'End of line', text: 'Layer pad misfeeds every few pallets', status: 'ok', label: 'Signed' },
  { machine: 'Compressor AC-2', line: 'Utilities', text: 'Pressure drops when line 3 starts', status: 'src', label: '2 sources' },
  { machine: 'Mold M-118', line: 'Press 6', text: 'Short shots on cavity 3', status: 'ok', label: 'Signed' },
  { machine: 'Robot RB-5', line: 'Cell A', text: 'Gripper drops parts at place point', status: 'warn', label: 'Needs a person' },
];

const cls: Record<Req['status'], string> = { ok: 'chip chip-ok', warn: 'chip chip-warn', src: 'chip chip-src', back: 'chip chip-back' };

function Row({ items, reverse }: { items: Req[]; reverse?: boolean }) {
  const loop = [...items, ...items];
  return (
    <div className={s.row}>
      <ul className={`${s.track} ${reverse ? s.reverse : ''}`}>
        {loop.map((r, i) => (
          <li key={i} className={s.card} aria-hidden={i >= items.length}>
            <div className={s.top}>
              <span className={s.machine}>{r.machine}</span>
              <span className={s.line}>{r.line}</span>
            </div>
            <p className={s.text}>&ldquo;{r.text}&rdquo;</p>
            <span className={cls[r.status]}>{r.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Marquee() {
  return (
    <section className={s.wrap} aria-label="Sample requests">
      <p className={`eyebrow ${s.cap}`}>Sample requests from a typical week. Machines and numbers are illustrative.</p>
      <Row items={ROW_A} />
      <Row items={ROW_B} reverse />
    </section>
  );
}
