import { useState } from 'react';
import { levelOf, levelProgress, useStore, XP_PER_LEVEL } from '../store';
import { AVATAR_COLORS, HAIR_STYLES } from '../data/content';
import type { Score } from '../data/quiz';
import { Avatar, ScoreRow, SectionLabel, Sheet, Sparkle } from '../components/ui';

// Schnell selbst melden: auch Minuspunkte. Ehrlichkeit ist Teil des Spiels.
const QUICK: { text: string; score: Score; delta: number }[] = [
  { text: 'Kurzstreckenflug gebucht', score: 'enviro', delta: -10 },
  { text: 'Mit dem Auto statt Rad', score: 'enviro', delta: -3 },
  { text: 'Fast Fashion gekauft', score: 'enviro', delta: -5 },
  { text: 'Second Hand gekauft', score: 'enviro', delta: 5 },
  { text: 'Freund beim Umzug geholfen', score: 'social', delta: 10 },
  { text: 'Treffen kurzfristig abgesagt', score: 'social', delta: -3 },
];

const UNLOCK_LEVEL = 5;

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
  const [sheet, setSheet] = useState<null | 'skin' | 'report' | 'reset'>(null);
  const lvl = levelOf(s.xp);
  const close = () => setSheet(null);

  return (
    <main className="screen">
      <header style={{ textAlign: 'center' }}>
        <p className="eyebrow">Profil</p>
        <p className="small" style={{ color: 'var(--muted)' }}>
          lvl up ↑
        </p>
      </header>

      <div style={{ position: 'relative', alignSelf: 'center', marginTop: 4 }}>
        <Sparkle size={34} className="twinkle" style={{ position: 'absolute', left: -52, top: 0 }} />
        <Sparkle size={18} className="twinkle" style={{ position: 'absolute', left: -26, top: 42, animationDelay: '.5s' }} />
        <Sparkle size={30} className="twinkle" style={{ position: 'absolute', right: -48, bottom: 18, animationDelay: '1s' }} />
        <Sparkle size={14} className="twinkle" style={{ position: 'absolute', right: -20, bottom: -6, animationDelay: '1.4s' }} />
        <div className="float">
          <Avatar color={s.avatarColor} hair={s.avatarHair} size={140} />
        </div>
      </div>

      <div style={{ textAlign: 'center' }}>
        <h1 className="h1" style={{ fontSize: 30 }}>
          {s.name || 'Player'}
        </h1>
        <p style={{ fontWeight: 700, fontSize: 17, marginTop: 2 }}>
          lv. {lvl} <span className="sub">({s.xp} exp)</span>
        </p>
      </div>

      <div className="col" style={{ gap: 4 }}>
        <div className="bar" style={{ height: 20 }}>
          <span style={{ width: `${levelProgress(s.xp) * 100}%`, background: 'var(--ink)' }} />
        </div>
        <div className="row between small">
          <span>{(lvl - 1) * XP_PER_LEVEL} exp</span>
          <span>{lvl * XP_PER_LEVEL} exp</span>
        </div>
      </div>

      <button className="btn block dark shadow" onClick={() => setSheet('report')}>
        <Sparkle size={14} color="var(--milk)" /> Etwas melden <Sparkle size={14} color="var(--milk)" />
      </button>

      <div className="row" style={{ justifyContent: 'space-around' }}>
        {[
          { icon: '🎨', label: 'Skin', on: () => setSheet('skin') },
          { icon: '📜', label: 'Quiz neu', on: () => s.setPhase('quiz') },
          { icon: '↺', label: 'Neustart', on: () => setSheet('reset') },
        ].map((b) => (
          <div key={b.label} className="col" style={{ alignItems: 'center', gap: 6 }}>
            <button className="circle-btn" onClick={b.on} aria-label={b.label}>
              {b.icon}
            </button>
            <span className="small">{b.label}</span>
          </div>
        ))}
      </div>

      <section className="card col" style={{ gap: 12 }} aria-label="Score">
        <ScoreRow label="Enviro" value={s.enviro} color="var(--green)" />
        <ScoreRow label="Social" value={s.social} color="var(--red)" />
      </section>

      <section className="col" style={{ gap: 10 }} aria-label="Score-Log">
        <SectionLabel>Score-Log</SectionLabel>
        <div className="card" style={{ padding: '4px 16px' }}>
          {s.log.length === 0 && (
            <p className="hand" style={{ padding: '12px 0', fontSize: 20, color: 'var(--muted)' }}>
              Noch leer. Schließ deine erste Quest ab!
            </p>
          )}
          {s.log.slice(0, 15).map((e, i) => (
            <div key={e.id} className="row between" style={{ padding: '10px 0', borderTop: i ? '2px dashed rgba(40,40,40,.18)' : 0 }}>
              <div className="grow">
                <p style={{ fontWeight: 700, fontSize: 15 }}>{e.text}</p>
                <p className="small" style={{ color: 'var(--muted)', fontWeight: 500 }}>
                  {timeAgo(e.ts)}
                </p>
              </div>
              <span className="pill" style={{ background: e.delta < 0 ? 'var(--red)' : e.score === 'enviro' ? 'var(--green)' : 'var(--yellow)' }}>
                {e.delta >= 0 ? '+' : '−'}
                {Math.abs(e.delta)} {e.score === 'enviro' ? 'Enviro' : 'Social'}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="card sm col bg-violet" style={{ gap: 6 }} aria-label="Datenschutz">
        <p className="eyebrow">Rote Linie</p>
        <p className="small">Wir verkaufen keine Einzeldaten und keinen Credit. Ranking nur unter Freunden und freiwillig. Keine Nähe zu Behörden.</p>
      </section>

      {sheet === 'skin' && (
        <Sheet title="Dein Look" onClose={close}>
          <div className="row center">
            <Avatar color={s.avatarColor} hair={s.avatarHair} size={110} />
          </div>
          <p className="eyebrow">Farbe</p>
          <div className="row" style={{ gap: 10, flexWrap: 'wrap' }}>
            {AVATAR_COLORS.map((c, i) => {
              const locked = i === AVATAR_COLORS.length - 1 && lvl < UNLOCK_LEVEL;
              return (
                <button
                  key={c}
                  disabled={locked}
                  onClick={() => s.setAvatarColor(c)}
                  aria-label={locked ? `Ab Level ${UNLOCK_LEVEL}` : `Farbe ${i + 1}`}
                  aria-pressed={s.avatarColor === c}
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    background: c,
                    border: 'var(--line)',
                    boxShadow: s.avatarColor === c ? '0 0 0 3px var(--milk), 0 0 0 6px var(--ink)' : 'none',
                    opacity: locked ? 0.4 : 1,
                    fontSize: 16,
                  }}
                >
                  {locked ? '🔒' : ''}
                </button>
              );
            })}
          </div>
          <p className="eyebrow">Frisur</p>
          <div className="row" style={{ gap: 10, flexWrap: 'wrap' }}>
            {HAIR_STYLES.map((h, i) => {
              const locked = i === HAIR_STYLES.length - 1 && lvl < UNLOCK_LEVEL;
              return (
                <button
                  key={h}
                  disabled={locked}
                  onClick={() => s.setAvatarHair(i)}
                  aria-pressed={s.avatarHair === i}
                  className="col"
                  style={{
                    alignItems: 'center',
                    gap: 4,
                    padding: 6,
                    borderRadius: 14,
                    border: s.avatarHair === i ? 'var(--line)' : '2.5px solid transparent',
                    background: s.avatarHair === i ? 'var(--yellow)' : 'none',
                    opacity: locked ? 0.4 : 1,
                  }}
                >
                  <Avatar color={s.avatarColor} hair={i} size={52} />
                  <span className="small">{locked ? `🔒 Lv ${UNLOCK_LEVEL}` : h}</span>
                </button>
              );
            })}
          </div>
          <p className="small" style={{ color: 'var(--muted)' }}>
            Neue Skins schaltest du durch Level frei. Kein Pay-to-win.
          </p>
        </Sheet>
      )}

      {sheet === 'report' && (
        <Sheet title="Ehrlich melden" onClose={close}>
          <p className="hand" style={{ fontSize: 21 }}>
            Was ist passiert? Auch Minuspunkte gehören dazu.
          </p>
          {QUICK.map((q) => (
            <button
              key={q.text}
              className="card sm row between"
              style={{ textAlign: 'left', padding: '12px 14px', fontWeight: 700, fontSize: 15 }}
              onClick={() => {
                s.addEntry(q.text, q.score, q.delta);
                close();
              }}
            >
              <span>{q.text}</span>
              <span className="pill" style={{ background: q.delta >= 0 ? 'var(--green)' : 'var(--red)' }}>
                {q.delta > 0 ? '+' : '−'}
                {Math.abs(q.delta)} {q.score === 'enviro' ? 'Enviro' : 'Social'}
              </span>
            </button>
          ))}
        </Sheet>
      )}

      {sheet === 'reset' && (
        <Sheet title="Neu starten?" onClose={close}>
          <p style={{ fontSize: 15, lineHeight: 1.5 }}>Dein Score, deine Quests und dein Log werden gelöscht. Du startest wieder bei Level 0.</p>
          <button className="btn block red shadow" onClick={() => s.reset()}>
            Ja, alles löschen
          </button>
          <button className="btn block" onClick={close}>
            Abbrechen
          </button>
        </Sheet>
      )}
    </main>
  );
}
