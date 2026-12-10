import { useEffect, useState } from 'react';
import { isDoneThisWeek, levelOf, useStore, weekGain, type LogEntry } from '../store';
import { COMMUNITY_GOAL, DAILY_QUEST_ID, FRIENDS, QUESTS, TIPS } from '../data/content';
import { weakestChapter } from '../data/quiz';
import { Avatar, Bubble, Erdi, ScoreRow, SectionLabel, Sparkle } from '../components/ui';
import { QuestSheet, questColors } from '../components/QuestSheet';

const DAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

/** Tage dieser Woche (Mo–So) mit Datum und ob du aktiv warst. */
function thisWeek(log: LogEntry[]) {
  const now = new Date();
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  return DAYS.map((d, i) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    const key = day.toDateString();
    return {
      d,
      n: day.getDate(),
      today: key === now.toDateString(),
      on: log.some((e) => e.delta > 0 && new Date(e.ts).toDateString() === key),
    };
  });
}

/** Restzeit bis Mitternacht: Daily Quest läuft ab. */
function useCountdown() {
  const calc = () => {
    const end = new Date();
    end.setHours(24, 0, 0, 0);
    const m = Math.max(0, Math.floor((end.getTime() - Date.now()) / 60000));
    return { h: Math.floor(m / 60), m: m % 60 };
  };
  const [t, setT] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setT(calc()), 30000);
    return () => clearInterval(id);
  }, []);
  return t;
}

export function Home() {
  const s = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const clock = useCountdown();
  const daily = QUESTS.find((q) => q.id === DAILY_QUEST_ID)!;
  const dailyActive = s.activeQuests.includes(daily.id);
  const dailyDone = isDoneThisWeek(s.completedWeek, daily.id);
  const gain = weekGain(s.log);
  const others = s.activeQuests.filter((id) => id !== daily.id);
  const goalPct = Math.min(100, (s.communityKg / COMMUNITY_GOAL.goal) * 100);
  const mia = FRIENDS.find((f) => f.id === 'mia')!;
  const week = thisWeek(s.log);

  return (
    <main className="screen">
      {/* Profilkopf */}
      <header className="row">
        <button style={{ border: 0, padding: 0, background: 'none' }} onClick={() => s.setTab('profil')} aria-label="Profil">
          <Avatar color={s.avatarColor} hair={s.avatarHair} size={52} />
        </button>
        <div className="grow">
          <h1 className="display" style={{ fontSize: 20, lineHeight: 1.1 }}>
            Moin, {s.name || 'Player'}!
          </h1>
          <p className="sub" style={{ fontSize: 13 }}>
            {s.streak > 1 ? `${s.streak} Tage am Stück. Weiter so!` : 'Bereit für deine nächste Quest?'}
          </p>
        </div>
        <span className="pill" style={{ background: 'var(--yellow)', fontSize: 14 }}>
          <Sparkle size={12} /> Lv {levelOf(s.xp)}
        </span>
      </header>

      {/* Wochenleiste */}
      <section className="card sm" style={{ padding: '12px 10px' }} aria-label="Deine Woche">
        <div className="week">
          {week.map((w) => (
            <div key={w.d}>
              <p className="d">{w.d}</p>
              <p className={'n' + (w.today ? ' today' : w.on ? ' on' : '')}>{w.n}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Score */}
      <section className="card col" style={{ gap: 12 }} aria-label="Dein Score">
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

      {/* Daily Quest */}
      <section className="card col bg-yellow" style={{ gap: 12 }} aria-label="Daily Quest">
        <div className="row between">
          <span className="tag-dark">Daily Quest</span>
          <span className="pill">+{daily.points} Enviro</span>
        </div>
        <h2 className="h1" style={{ fontSize: 22 }}>
          {daily.title}
        </h2>
        <div className="row" style={{ gap: 8 }}>
          <Avatar color={mia.color} hair={mia.hair} size={30} />
          <p className="small">
            Heute 17:30 · Park in deiner Nähe. <b className="red-text">Mia</b> macht mit.
          </p>
        </div>
        {!dailyDone && (
          <div className="row center" aria-label="Verbleibende Zeit">
            <div>
              <div className="clock">
                <span className="box">{String(clock.h).padStart(2, '0')}</span>
                <span className="sep">:</span>
                <span className="box">{String(clock.m).padStart(2, '0')}</span>
              </div>
              <div className="row" style={{ gap: 0 }}>
                <span className="lbl grow" style={{ fontSize: 11, fontWeight: 700, textAlign: 'center' }}>
                  Std
                </span>
                <span style={{ width: 18 }} />
                <span className="lbl grow" style={{ fontSize: 11, fontWeight: 700, textAlign: 'center' }}>
                  Min
                </span>
              </div>
            </div>
          </div>
        )}
        {dailyDone ? (
          <p className="btn block green">
            <Sparkle size={14} /> Geschafft <Sparkle size={14} />
          </p>
        ) : (
          <button className="btn block dark shadow" onClick={() => (dailyActive ? setOpen(daily.id) : s.acceptQuest(daily.id))}>
            {dailyActive ? 'Ich bin fertig!' : 'Annehmen'}
          </button>
        )}
      </section>

      {/* Aktive Quests */}
      {others.length > 0 && (
        <section className="col" style={{ gap: 10 }} aria-label="Aktive Quests">
          <SectionLabel>Aktive Quests</SectionLabel>
          {others.map((id) => {
            const q = QUESTS.find((x) => x.id === id)!;
            const c = questColors(q);
            return (
              <button key={id} className="card sm row" style={{ textAlign: 'left', padding: '10px 12px' }} onClick={() => setOpen(id)}>
                <span style={{ width: 16, height: 16, flex: '0 0 auto', borderRadius: '50%', border: '2px solid var(--ink)', background: c.bg }} />
                <span className="grow" style={{ fontWeight: 700 }}>
                  {q.title}
                </span>
                <span className="pill" style={{ background: 'var(--yellow)' }}>
                  +{q.points} →
                </span>
              </button>
            );
          })}
        </section>
      )}

      {/* Community Goal */}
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

      {/* Tipp von Erdi */}
      <section className="row" style={{ alignItems: 'flex-start', gap: 6 }} aria-label="Tipp">
        <Erdi size={70} style={{ flex: '0 0 auto' }} />
        <Bubble left dots style={{ fontSize: 19, flex: 1 }}>
          <span className="eyebrow" style={{ fontFamily: 'var(--font-display)', display: 'block', marginBottom: 4 }}>
            Tipp zum Aufstieg
          </span>
          {TIPS[weakestChapter(s.answers).id]}
        </Bubble>
      </section>

      {open && <QuestSheet id={open} onClose={() => setOpen(null)} />}
    </main>
  );
}
