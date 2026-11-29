import s from './Device.module.css';
import { Check, Flag, Lock, Logo } from './icons';

// A shop-floor tablet showing one sample work order at four stages:
// 0 request, 1 draft with sources, 2 checked and flagged, 3 signed.
export default function Device({ stage, label }: { stage: number; label: string }) {
  const at = (n: number) => (stage >= n ? s.on : '');
  return (
    <figure className={s.device} role="img" aria-label={label}>
      <div className={s.bezel}>
        <div className={s.camera} />
        <div className={s.screen}>
          <div className={s.bar}>
            <span className={s.app}><Logo size={18} /> LineReady</span>
            <span className={s.where}>Line 3</span>
          </div>

          <div className={s.request}>
            <span className={s.k}>What's wrong?</span>
            <p className={s.typed}>Line 3 capper keeps jamming</p>
            <span className={`${s.draftBtn} ${stage >= 1 ? s.done : ''}`}>{stage >= 1 ? 'Drafted from your files' : 'Draft work order'}</span>
          </div>

          <div className={`${s.order} ${at(1)}`}>
            <div className={s.orderHead}>
              <div>
                <p className={s.k}>Work order · sample</p>
                <p className={s.machine}>Capper CAP-301</p>
              </div>
              <span className={s.bay}>Bay 2</span>
            </div>

            <p className={s.k}>Likely causes</p>
            <ul className={s.causes}>
              <li className={at(1)} style={{ transitionDelay: '.05s' }}>
                <span className={`${s.tick} ${at(2)}`}><Check size={12} /></span>
                <span className={s.cause}>Cap chute out of alignment</span>
                <span className="chip chip-src">Manual 6.2</span>
              </li>
              <li className={at(1)} style={{ transitionDelay: '.15s' }}>
                <span className={`${s.tick} ${at(2)}`}><Check size={12} /></span>
                <span className={s.cause}>Worn star wheel</span>
                <span className="chip chip-src">WO-26-0056</span>
              </li>
              <li className={`${at(1)} ${s.flagRow}`} style={{ transitionDelay: '.25s' }}>
                <span className={`${s.tick} ${s.flag} ${at(2)}`}><Flag size={11} /></span>
                <span className={s.cause}>Cap supplier lot</span>
                <span className={`chip chip-warn ${s.swap} ${at(2)}`}><span>Checking…</span><span>Needs a person</span></span>
              </li>
            </ul>

            <div className={`${s.lockout} ${at(2)}`}>
              <Lock size={15} />
              <span>Lockout ECP-CAP-03 attached as written</span>
            </div>
          </div>

          <div className={`${s.sign} ${at(3)}`}>
            <div>
              <p className={s.k}>Supervisor</p>
              <p className={s.signed}>Approved after opening 2 sources</p>
            </div>
            <span className="chip chip-ok"><Check size={11} /> Signed</span>
          </div>
        </div>
      </div>
    </figure>
  );
}
