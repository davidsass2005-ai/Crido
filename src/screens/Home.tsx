import { useEffect, useState } from 'react';
import { currentNeeds, isDoneThisWeek, levelOf, levelProgress, stageOf, useStore, weekGain } from '../store';
import { COMMUNITY_GOAL, DAILY_QUEST_ID, FRIENDS, QUESTS, TIPS } from '../data/content';
import { weakestChapter } from '../data/quiz';
import { Leaves, ScoreRow, SectionLabel, Sparkle } from '../components/ui';
import { Sym, type SymName } from '../components/icons';
import { Plant, STAGES } from '../components/Plant';
import { Garden } from '../components/Garden';
import { QuestSheet, questColors } from '../components/QuestSheet';
import { ShopSheet } from '../components/ShopSheet';
import { GrowthSheet } from '../components/GrowthSheet';
import { Evolve } from '../components/Evolve';

/** Ring-Anzeige für ein Bedürfnis */
function Need({ icon, label, value, color }: { icon: SymName; label: string; value: number; color: string }) {
  const v = Math.round(value);
  return (
    <div className="col" style={{ alignItems: 'center', gap: 3, flex: 1 }}>
      <div
        role="meter"
        aria-label={label}
        aria-valuenow={v}
        aria-valuemin={0}
        aria-valuemax={100}
        style={{
          width: 50,
          height: 50,
          borderRadius: '50%',
          border: 'var(--line)',
          background: `conic-gradient(${v < 30 ? 'var(--red)' : color} ${v}%, var(--white) 0)`,
          display: 'grid',
          placeItems: 'center',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <span style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--card)', border: '2px solid var(--ink)', display: 'grid', placeItems: 'center' }}>
          <Sym name={icon} size={20} />
        </span>
      </div>
      <span className="small" style={{ fontSize: 12 }}>
        {label} <b>{v}%</b>
      </span>
    </div>
  );
}

function useNow(ms = 30000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

/** Restzeit bis Mitternacht: Daily Quest läuft ab. */
function untilMidnight(now: number) {
  const end = new Date(now);
  end.setHours(24, 0, 0, 0);
  const m = Math.max(0, Math.floor((end.getTime() - now) / 60000));
  return { h: Math.floor(m / 60), m: m % 60 };
}

export function Home() {
  const s = useStore();
  const now = useNow();
  const [open, setOpen] = useState<string | null>(null);
  const [sheet, setSheet] = useState<null | 'shop' | 'growth'>(null);
  const needs = currentNeeds(s.needs, now);
  const stage = stageOf(s.xp);
  const lvl = levelOf(s.xp);
  const daily = QUESTS.find((q) => q.id === DAILY_QUEST_ID)!;
  const dailyActive = s.activeQuests.includes(daily.id);
  const dailyDone = isDoneThisWeek(s.completedWeek, daily.id);
  const gain = weekGain(s.log);
  const others = s.activeQuests.filter((id) => id !== daily.id);
  const goalPct = Math.min(100, (s.communityKg / COMMUNITY_GOAL.goal) * 100);
  const mia = FRIENDS.find((f) => f.id === 'mia')!;
  const clock = untilMidnight(now);
  const next = STAGES[stage + 1];
  const xpToNext = next ? (next.minLevel - 1) * 100 - s.xp : 0;

  const message = (() => {
    if (needs.water < 30) return 'Ich hab Durst! Zieh die Gießkanne über mich oder mach eine Umwelt-Quest.';
    if (needs.sun < 30) return 'Mir fehlt Sonne. Triff deine Crew bei einer Social-Quest!';
    if (needs.mood < 30) return 'Mir ist langweilig. Streichel mich mal?';
    if (!dailyDone && !dailyActive) return `Heute: ${daily.title}. Machen wir das?`;
    if (next) return `Noch ${xpToNext} XP, dann werde ich ${next.name === 'Blume' ? 'eine Blume' : `ein ${next.name}`}!`;
    return 'Ich bin voll erblüht. Danke dir!';
  })();

  return (
    <main className="screen" style={{ gap: 14 }}>
      {/* HUD */}
      <header className="row between">
        <Leaves n={s.leaves} />
        <button className="pill" style={{ background: 'var(--yellow)', fontSize: 14, gap: 8, cursor: 'pointer' }} onClick={() => setSheet('growth')}>
          <Sparkle size={12} /> Lv {lvl}
          <span style={{ width: 54, height: 10, border: '2px solid var(--ink)', borderRadius: 9, background: 'var(--white)', overflow: 'hidden', display: 'inline-block' }}>
            <span style={{ display: 'block', height: '100%', width: `${levelProgress(s.xp) * 100}%`, background: 'var(--ink)' }} />
          </span>
        </button>
        <div className="row" style={{ gap: 8 }}>
          <button className="circle-btn" style={{ width: 46, height: 46 }} onClick={s.toggleSleep} aria-label={s.sleeping ? 'Aufwecken' : 'Schlafen'}>
            <Sym name={s.sleeping ? 'sun' : 'moon'} size={24} />
          </button>
          <button className="circle-btn" style={{ width: 46, height: 46 }} onClick={() => setSheet('shop')} aria-label="Laden">
            <Sym name="shop" size={24} />
          </button>
        </div>
      </header>

      {/* Bedürfnisse */}
      <section className="row" style={{ gap: 6 }} aria-label="Bedürfnisse">
        <Need icon="drop" label="Wasser" value={needs.water} color="var(--blue)" />
        <Need icon="sun" label="Sonne" value={needs.sun} color="var(--yellow)" />
        <Need icon="heart" label="Laune" value={needs.mood} color="var(--green)" />
      </section>

      {/* Die Pflanze mit Werkzeugen */}
      <Garden message={message} />

      {/* Daily Quest */}
      <section className="card col bg-yellow" style={{ gap: 12 }} aria-label="Daily Quest">
        <div className="row between">
          <span className="tag-dark">Daily Quest</span>
          <span className="pill">
            +{daily.points} Enviro · <Sym name="drop" size={14} /> Wasser
          </span>
        </div>
        <h2 className="h1" style={{ fontSize: 22 }}>
          {daily.title}
        </h2>
        <div className="row" style={{ gap: 8 }}>
          <Plant stage={mia.stage} bloom={mia.bloom} equipped={{ head: mia.equipped.head }} size={40} animate={false} shadow={false} />
          <p className="small">
            Heute 17:30 · Park in deiner Nähe. <b className="red-text">Mia</b> macht mit.
          </p>
        </div>
        {!dailyDone && (
          <div className="row center" aria-label="Verbleibende Zeit">
            <div className="clock">
              <span className="box">{String(clock.h).padStart(2, '0')}</span>
              <span className="sep">:</span>
              <span className="box">{String(clock.m).padStart(2, '0')}</span>
            </div>
          </div>
        )}
        {dailyDone ? (
          <p className="btn block green">
            <Sym name="check" size={18} /> Geschafft
          </p>
        ) : (
          <button className="btn block dark shadow" onClick={() => (dailyActive ? setOpen(daily.id) : s.acceptQuest(daily.id))}>
            {dailyActive ? 'Ich bin fertig!' : 'Annehmen'}
          </button>
        )}
      </section>

      {others.length > 0 && (
        <section className="col" style={{ gap: 10 }} aria-label="Aktive Quests">
          <SectionLabel>Aktive Quests</SectionLabel>
          {others.map((id) => {
            const q = QUESTS.find((x) => x.id === id)!;
            return (
              <button key={id} className="card sm row" style={{ textAlign: 'left', padding: '10px 12px' }} onClick={() => setOpen(id)}>
                <span style={{ width: 16, height: 16, flex: '0 0 auto', borderRadius: '50%', border: '2px solid var(--ink)', background: questColors(q).bg }} />
                <span className="grow" style={{ fontWeight: 700 }}>
                  {q.title}
                </span>
                <span className="pill" style={{ background: 'var(--yellow)' }}>
                  +{q.points} <Sym name="right" size={14} />
                </span>
              </button>
            );
          })}
        </section>
      )}

      <section className="card col" style={{ gap: 12 }} aria-label="Dein Credit">
        <div className="row between">
          <p className="display" style={{ fontSize: 18 }}>
            Dein Credit
          </p>
          <span className="pill" style={{ background: gain >= 0 ? 'var(--green)' : 'var(--red)' }}>
            {gain >= 0 ? '+' : '−'}
            {Math.abs(gain)} diese Woche
          </span>
        </div>
        <ScoreRow label="Enviro" value={s.enviro} color="var(--green)" />
        <ScoreRow label="Social" value={s.social} color="var(--red)" />
      </section>

      <section className="card col bg-blue" style={{ gap: 10 }} aria-label="Community Goal">
        <span className="tag-dark" style={{ background: 'var(--milk)', color: 'var(--ink)' }}>
          Community Goal
        </span>
        <h2 className="h1" style={{ fontSize: 21 }}>
          {COMMUNITY_GOAL.title}
        </h2>
        <div className="bar" style={{ height: 20 }}>
          <span style={{ width: `${goalPct}%`, background: 'var(--yellow)' }} />
        </div>
        <p className="small">
          {s.communityKg} / {COMMUNITY_GOAL.goal} {COMMUNITY_GOAL.unit} · noch {COMMUNITY_GOAL.daysLeft} Tage · {COMMUNITY_GOAL.participants} dabei
        </p>
      </section>

      <section className="card sm row" style={{ alignItems: 'flex-start' }} aria-label="Tipp">
        <Sym name="bulb" size={30} />
        <div className="col grow">
          <p className="eyebrow">Tipp zum Aufstieg</p>
          <p className="small">{TIPS[weakestChapter(s.answers).id]}</p>
        </div>
      </section>

      {open && <QuestSheet id={open} onClose={() => setOpen(null)} />}
      {sheet === 'shop' && <ShopSheet onClose={() => setSheet(null)} />}
      {sheet === 'growth' && <GrowthSheet onClose={() => setSheet(null)} />}
      {stage > s.seenStage && <Evolve from={s.seenStage} to={stage} />}
    </main>
  );
}
