import { useState } from 'react';
import { levelOf, levelProgress, useStore, XP_PER_LEVEL } from '../store';
import { AVATAR_COLORS } from '../data/content';
import type { Score } from '../data/quiz';
import { PixelAvatar, ScoreRow, SectionLabel, Sheet } from '../components/ui';

// Schnell selbst melden: auch Minuspunkte. Ehrlichkeit ist Teil des Spiels.
const QUICK: { text: string; score: Score; delta: number }[] = [
  { text: 'Kurzstreckenflug gebucht', score: 'enviro', delta: -10 },
  { text: 'Mit dem Auto statt Rad', score: 'enviro', delta: -3 },
  { text: 'Fast Fashion gekauft', score: 'enviro', delta: -5 },
  { text: 'Second Hand gekauft', score: 'enviro', delta: 5 },
  { text: 'Freund beim Umzug geholfen', score: 'social', delta: 10 },
  { text: 'Treffen kurzfristig abgesagt', score: 'social', delta: -3 },
];

const timeAgo = (ts: number) => {
  const m = Math.round((Date.now() - ts) / 60000);
  if (m < 1) return 'gerade eben';
  if (m < 60) return `vor ${m} Min.`;
  const h = Math.round(m / 60);
  if (h < 24) return `vor ${h} Std.`;
  return `vor ${Math.round(h / 24)} Tagen`;
};

export function Profil() {
  const s = useStore();
  const [report, setReport] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const lvl = levelOf(s.xp);

  return (
    <main className="screen">
      <header className="col" style={{ gap: 2 }}>
        <p className="eyebrow">PROFIL</p>
        <h1 className="h1">{s.name || 'Player'}</h1>
      </header>

      <section className="card row" aria-label="Status">
        <PixelAvatar color={s.avatarColor} size={72} />
        <div className="col grow" style={{ gap: 8 }}>
          <div className="row between">
            <p className="eyebrow">DEIN STATUS</p>
            <p className="pixel tag bg-orange" style={{ fontSize: 10 }}>
              LV {lvl}
            </p>
          </div>
          <div className="bar">
            <span style={{ width: `${levelProgress(s.xp) * 100}%`, background: 'var(--orange)' }} />
          </div>
          <p className="small">
            {s.xp % XP_PER_LEVEL} / {XP_PER_LEVEL} XP bis Level {lvl + 1}
          </p>
        </div>
      </section>

      <section className="card col" style={{ gap: 8 }} aria-label="Score">
        <ScoreRow label="ENVIRO" value={s.enviro} color="var(--green)" />
        <ScoreRow label="SOCIAL" value={s.social} color="var(--red)" />
      </section>

      <section className="col" style={{ gap: 10 }} aria-label="Avatar">
        <SectionLabel>PIXEL-SKIN</SectionLabel>
        <div className="card sm row" style={{ flexWrap: 'wrap', gap: 10 }}>
          {AVATAR_COLORS.map((c, i) => {
            const locked = i >= 4 && lvl < 5;
            return (
              <button
                key={c}
                onClick={() => !locked && s.setAvatarColor(c)}
                disabled={locked}
                aria-label={locked ? 'Ab Level 5' : `Farbe ${i + 1}`}
                aria-pressed={s.avatarColor === c}
                style={{
                  padding: 3,
                  border: s.avatarColor === c ? '3px solid var(--orange)' : '3px solid transparent',
                  background: 'none',
                  position: 'relative',
                  opacity: locked ? 0.4 : 1,
                }}
              >
                <PixelAvatar color={c} size={40} />
                {locked && (
                  <span className="pixel" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: 14, color: 'var(--paper)' }}>
                    🔒
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <p className="small" style={{ color: 'var(--muted)' }}>
          Neue Skins schaltest du durch Level frei. Kein Pay-to-win.
        </p>
      </section>

      <section className="col" style={{ gap: 10 }} aria-label="Score-Log">
        <div className="row between">
          <SectionLabel>SCORE-LOG</SectionLabel>
          <button className="btn orange shadow" style={{ height: 36 }} onClick={() => setReport(true)}>
            + MELDEN
          </button>
        </div>
        <div className="card" style={{ padding: '4px 14px' }}>
          {s.log.length === 0 && (
            <p className="small" style={{ padding: '10px 0', color: 'var(--muted)' }}>
              Noch keine Einträge. Schließ deine erste Quest ab!
            </p>
          )}
          {s.log.slice(0, 15).map((e, i) => (
            <div key={e.id} className="row between" style={{ padding: '10px 0', borderTop: i ? '2px dashed rgba(20,20,20,.2)' : 0 }}>
              <div className="grow">
                <p style={{ fontWeight: 700, fontSize: 15 }}>{e.text}</p>
                <p className="small" style={{ color: 'var(--muted)', fontWeight: 500 }}>
                  {timeAgo(e.ts)}
                </p>
              </div>
              <p className={'tag ' + (e.delta >= 0 ? (e.score === 'enviro' ? 'bg-green' : 'bg-orange') : 'bg-red')}>
                {e.delta >= 0 ? '+' : '−'}
                {Math.abs(e.delta)} {e.score === 'enviro' ? 'Enviro' : 'Social'}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="card sm col" style={{ gap: 6 }} aria-label="Datenschutz">
        <p className="eyebrow">ROTE LINIE</p>
        <p className="small">
          Wir verkaufen keine Einzeldaten und keinen Credit. Ranking nur unter Freunden und freiwillig. Keine Nähe zu
          Behörden.
        </p>
      </section>

      <div className="row" style={{ gap: 10 }}>
        <button
          className="btn grow"
          onClick={() => {
            s.setPhase('quiz');
          }}
        >
          QUIZ NEU
        </button>
        <button className="btn grow" style={{ background: 'var(--red)' }} onClick={() => setConfirmReset(true)}>
          NEU STARTEN
        </button>
      </div>

      {report && (
        <Sheet title="EHRLICH MELDEN" onClose={() => setReport(false)}>
          <p style={{ fontSize: 15, lineHeight: 1.5 }}>Was ist passiert? Auch Minuspunkte gehören dazu.</p>
          {QUICK.map((q) => (
            <button
              key={q.text}
              className="option row between"
              onClick={() => {
                s.addEntry(q.text, q.score, q.delta);
                setReport(false);
              }}
            >
              <span>{q.text}</span>
              <span className={'tag ' + (q.delta >= 0 ? 'bg-green' : 'bg-red')}>
                {q.delta > 0 ? '+' : '−'}
                {Math.abs(q.delta)} {q.score === 'enviro' ? 'Enviro' : 'Social'}
              </span>
            </button>
          ))}
        </Sheet>
      )}

      {confirmReset && (
        <Sheet title="NEU STARTEN?" onClose={() => setConfirmReset(false)}>
          <p style={{ fontSize: 15, lineHeight: 1.5 }}>Dein Score, deine Quests und dein Log werden gelöscht. Du startest wieder bei Level 0.</p>
          <button className="btn block shadow" style={{ background: 'var(--red)' }} onClick={() => s.reset()}>
            JA, ALLES LÖSCHEN
          </button>
          <button className="btn block" onClick={() => setConfirmReset(false)}>
            ABBRECHEN
          </button>
        </Sheet>
      )}
    </main>
  );
}
