// Private Quests: selbst fotografieren, beschreiben, Punkte vorschlagen.
// Für dich selbst nie erledigbar, eine Stunde für alle gesperrt, danach kann die Crew sie
// annehmen und bekommt weniger Credit als bei normalen Quests (leichter auszunutzen).
import { useEffect, useState } from 'react';
import { PRIVATE_LOCK, PRIVATE_MAX, PRIVATE_SHARE, privateReward, stageOf, useStore, type PrivateQuest } from '../store';
import { FRIENDS } from '../data/content';
import type { Score } from '../data/quiz';
import { compressImage } from '../lib/image';
import { Sheet, Sparkle } from './ui';
import { Sym } from './icons';
import { Plant } from './Plant';

const MIN = 60 * 1000;

export function useMinuteNow() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export const minutesLeft = (q: PrivateQuest, now: number) => Math.max(0, Math.ceil((q.createdAt + PRIVATE_LOCK - now) / MIN));
const clockAt = (ts: number) => new Date(ts).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

/** Mini-Pflanze der Person, die die Quest erstellt hat */
export function Creator({ q, size = 34 }: { q: PrivateQuest; size?: number }) {
  const s = useStore();
  const f = FRIENDS.find((x) => x.id === q.friendId);
  return f ? (
    <Plant stage={f.stage} bloom={f.bloom} equipped={{ head: f.equipped.head }} size={size} animate={false} shadow={false} />
  ) : (
    <Plant stage={stageOf(s.xp)} bloom={s.bloom} equipped={{ head: s.equipped.head }} size={size} animate={false} shadow={false} />
  );
}

/** Foto oder Platzhalter */
export function QuestPhoto({ q, height = 180, radius = 14 }: { q: PrivateQuest; height?: number; radius?: number }) {
  return q.photo ? (
    <img src={q.photo} alt="" style={{ width: '100%', height, objectFit: 'cover', display: 'block', borderRadius: radius, border: 'var(--line)' }} />
  ) : (
    <div
      style={{
        height,
        borderRadius: radius,
        border: 'var(--line)',
        background: q.score === 'enviro' ? 'var(--green)' : 'var(--red)',
        display: 'grid',
        placeItems: 'center',
        backgroundImage: 'radial-gradient(rgba(255,255,255,.35) 1.3px, transparent 1.5px)',
        backgroundSize: '14px 14px',
      }}
    >
      <Sym name={q.score === 'enviro' ? 'sprout' : 'people'} size={Math.min(64, height * 0.45)} />
    </div>
  );
}

/** Status als Pill: gesperrt, von dir, erledigt oder Belohnung */
export function PrivateStatus({ q, now }: { q: PrivateQuest; now: number }) {
  const done = useStore((s) => s.privateDone.includes(q.id));
  const active = useStore((s) => s.privateActive.includes(q.id));
  if (done)
    return (
      <span className="pill" style={{ background: 'var(--green)' }}>
        <Sym name="check" size={14} /> Erledigt
      </span>
    );
  if (q.byMe)
    return (
      <span className="pill" style={{ background: 'var(--violet)', color: 'var(--white)' }}>
        <Sym name="pen" size={14} /> Von dir
      </span>
    );
  const m = minutesLeft(q, now);
  if (m > 0)
    return (
      <span className="pill" style={{ background: 'var(--card)' }}>
        <Sym name="lock" size={14} /> {m} Min.
      </span>
    );
  return (
    <span className="pill" style={{ background: active ? 'var(--yellow)' : 'var(--white)' }}>
      {active ? 'Aktiv' : `+${privateReward(q)}`} {!active && <Sym name="leaf" size={14} />}
    </span>
  );
}

// ---------- Erstellen ----------
const HINTS = [
  { max: 5, text: 'Kleinigkeit, ein paar Minuten' },
  { max: 12, text: 'Etwa eine halbe Stunde Einsatz' },
  { max: PRIVATE_MAX, text: 'Großer Einsatz, mehr als eine Stunde' },
];

export function CreatePrivateSheet({ onClose }: { onClose: () => void }) {
  const s = useStore();
  const [photo, setPhoto] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [title, setTitle] = useState('');
  const [score, setScore] = useState<Score>('enviro');
  const [points, setPoints] = useState(6);
  const [done, setDone] = useState<number | null>(null);
  const hint = HINTS.find((h) => points <= h.max)!;
  const reward = Math.max(1, Math.round(points * PRIVATE_SHARE));

  if (done)
    return (
      <Sheet title="Private Quest" onClose={onClose}>
        <div className="col" style={{ alignItems: 'center', gap: 10, textAlign: 'center' }}>
          <Sparkle size={26} className="twinkle" />
          <h2 className="h1" style={{ fontSize: 24 }}>
            Veröffentlicht!
          </h2>
          <p style={{ fontSize: 15, lineHeight: 1.5 }}>
            Ab <b>{clockAt(done + PRIVATE_LOCK)} Uhr</b> kann deine Crew sie annehmen. Du selbst kannst sie nicht erledigen.
          </p>
        </div>
        <button
          className="btn block dark shadow"
          onClick={() => {
            onClose();
            s.setTab('quests');
          }}
        >
          Zu den Quests <Sym name="right" size={18} />
        </button>
      </Sheet>
    );

  return (
    <Sheet title="Private Quest erstellen" onClose={onClose}>
      <p className="hand" style={{ fontSize: 21, lineHeight: 1.2 }}>
        Du siehst etwas, das jemand anpacken sollte? Foto machen, beschreiben, fertig.
      </p>

      <label
        className="card sm row"
        style={{ cursor: 'pointer', justifyContent: 'center', minHeight: photo ? 0 : 120, padding: photo ? 0 : 14, overflow: 'hidden', borderStyle: photo ? 'solid' : 'dashed' }}
      >
        <input
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            setBusy(true);
            try {
              setPhoto(await compressImage(f));
            } catch {
              s.showToast('Foto ging nicht', true);
            }
            setBusy(false);
          }}
        />
        {photo ? (
          <img src={photo} alt="Dein Foto" style={{ width: '100%', maxHeight: 220, objectFit: 'cover', display: 'block' }} />
        ) : (
          <span className="col" style={{ alignItems: 'center', gap: 4 }}>
            <Sym name="camera" size={34} />
            <span className="hand" style={{ fontSize: 22 }}>
              {busy ? 'Lädt …' : 'Foto aufnehmen'}
            </span>
          </span>
        )}
      </label>

      <label className="col" style={{ gap: 6 }}>
        <span className="eyebrow">Was ist zu tun?</span>
        <textarea
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={90}
          rows={2}
          placeholder="z. B. Glasscherben auf dem Spielplatz einsammeln"
          style={{ border: 'var(--line)', borderRadius: 14, padding: '10px 14px', fontSize: 20, fontFamily: 'var(--font-hand)', background: 'var(--white)', color: 'var(--ink)', resize: 'none' }}
        />
      </label>

      <div className="col" style={{ gap: 6 }}>
        <span className="eyebrow">Art</span>
        <div className="chips" role="group" aria-label="Art">
          {(['enviro', 'social'] as const).map((k) => (
            <button key={k} className="chip" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }} aria-pressed={score === k} onClick={() => setScore(k)}>
              <Sym name={k === 'enviro' ? 'sprout' : 'people'} size={18} /> {k === 'enviro' ? 'Umwelt' : 'Sozial'}
            </button>
          ))}
        </div>
      </div>

      <div className="col" style={{ gap: 6 }}>
        <span className="eyebrow">Angemessene Credit-Punkte</span>
        <div className="row" style={{ gap: 10 }}>
          <button className="circle-btn" style={{ width: 48, height: 48 }} aria-label="Weniger" onClick={() => setPoints(Math.max(1, points - 1))}>
            <span className="display" style={{ fontSize: 22 }}>−</span>
          </button>
          <div className="grow col" style={{ alignItems: 'center' }}>
            <span className="display" style={{ fontSize: 34, lineHeight: 1 }}>
              {points}
            </span>
            <span className="small" style={{ color: 'var(--muted)' }}>
              {hint.text}
            </span>
          </div>
          <button className="circle-btn" style={{ width: 48, height: 48 }} aria-label="Mehr" onClick={() => setPoints(Math.min(PRIVATE_MAX, points + 1))}>
            <Sym name="plus" size={22} />
          </button>
        </div>
      </div>

      <div className="card sm col bg-violet" style={{ gap: 6 }}>
        <p className="eyebrow">So funktioniert's</p>
        <p className="small">
          Du kannst deine eigene Quest nicht erledigen. Eine Stunde lang ist sie für alle gesperrt, danach kann sie jemand aus deiner Crew annehmen. Weil das schwerer zu prüfen ist, gibt es nur {Math.round(PRIVATE_SHARE * 100)} %: <b>+{reward} {score === 'enviro' ? 'Enviro' : 'Social'}</b>.
        </p>
      </div>

      <button
        className="btn block dark shadow"
        disabled={!photo || title.trim().length < 4}
        onClick={() => {
          s.createPrivate({ title, photo, points, score });
          setDone(Date.now());
        }}
      >
        <Sparkle size={14} color="var(--milk)" /> Quest veröffentlichen
      </button>
      {!photo && (
        <p className="small" style={{ color: 'var(--muted)', textAlign: 'center' }}>
          Ohne Foto geht's nicht: Es zeigt, was zu tun ist.
        </p>
      )}
    </Sheet>
  );
}

// ---------- Ansehen, annehmen, erledigen ----------
export function PrivateQuestSheet({ q, onClose }: { q: PrivateQuest; onClose: () => void }) {
  const s = useStore();
  const now = useMinuteNow();
  const [proof, setProof] = useState<string | null>(null);
  const done = s.privateDone.includes(q.id);
  const active = s.privateActive.includes(q.id);
  const wait = minutesLeft(q, now);
  const r = privateReward(q);
  const label = q.score === 'enviro' ? 'Enviro' : 'Social';

  return (
    <Sheet title="Private Quest" onClose={onClose}>
      <QuestPhoto q={q} height={200} />
      <div className="row" style={{ gap: 8 }}>
        <Creator q={q} />
        <p className="small grow">
          von <b>{q.byMe ? 'dir' : q.by}</b> · {clockAt(q.createdAt)} Uhr
        </p>
        <span className="tag-dark">{q.score === 'enviro' ? 'Umwelt' : 'Sozial'}</span>
      </div>
      <h2 className="h1" style={{ fontSize: 22 }}>
        {q.title}
      </h2>
      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <span className="pill" style={{ background: 'var(--yellow)' }}>
          <Sym name="leaf" size={14} /> +{r} {label}
        </span>
        <span className="pill" style={{ textDecoration: 'line-through', color: 'var(--muted)' }}>
          {q.points} vorgeschlagen
        </span>
        <span className="pill">
          <Sparkle size={10} /> +{r * 2} XP
        </span>
      </div>

      {done ? (
        <p className="btn block green">
          <Sym name="check" size={18} /> Geschafft
        </p>
      ) : q.byMe ? (
        <div className="card sm col" style={{ gap: 6 }}>
          <p className="eyebrow">Deine Quest</p>
          <p className="small">
            Du kannst sie nicht selbst erledigen.{' '}
            {wait > 0 ? `In ${wait} Min. wird sie für deine Crew frei.` : 'Deine Crew kann sie jetzt annehmen.'}
          </p>
        </div>
      ) : wait > 0 ? (
        <p className="btn block" style={{ opacity: 0.7 }}>
          <Sym name="lock" size={18} /> Frei ab {clockAt(q.createdAt + PRIVATE_LOCK)} Uhr
        </p>
      ) : !active ? (
        <button className="btn block dark shadow" onClick={() => s.acceptPrivate(q.id)}>
          <Sparkle size={14} color="var(--milk)" /> Quest annehmen <Sparkle size={14} color="var(--milk)" />
        </button>
      ) : (
        <>
          <label
            className="card sm row"
            style={{ cursor: 'pointer', justifyContent: 'center', minHeight: proof ? 0 : 84, padding: proof ? 0 : 14, overflow: 'hidden', borderStyle: proof ? 'solid' : 'dashed' }}
          >
            <input type="file" accept="image/*" capture="environment" hidden onChange={(e) => e.target.files?.[0] && setProof(URL.createObjectURL(e.target.files[0]))} />
            {proof ? (
              <img src={proof} alt="Dein Beleg" style={{ width: '100%', maxHeight: 200, objectFit: 'cover', display: 'block' }} />
            ) : (
              <>
                <Sym name="camera" size={26} />
                <span className="hand" style={{ fontSize: 22 }}>
                  Vorher-Nachher-Foto
                </span>
              </>
            )}
          </label>
          <button
            className="btn block green shadow"
            disabled={!proof}
            onClick={() => {
              s.completePrivate(q);
              onClose();
            }}
          >
            Erledigt melden
          </button>
        </>
      )}
      <p className="small" style={{ color: 'var(--muted)' }}>
        Private Quests geben {Math.round(PRIVATE_SHARE * 100)} % der vorgeschlagenen Punkte, weil sie schwerer zu prüfen sind.
      </p>
    </Sheet>
  );
}
