import { useState } from 'react';
import { isDoneThisWeek, levelOf, useStore, weekGain } from '../store';
import { COMMUNITY_GOAL, DAILY_QUEST_ID, QUESTS, TIPS } from '../data/content';
import { weakestChapter } from '../data/quiz';
import { Icon, PixelAvatar, ScoreRow, SectionLabel } from '../components/ui';
import { QuestSheet } from '../components/QuestSheet';

export function Home() {
  const s = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const daily = QUESTS.find((q) => q.id === DAILY_QUEST_ID)!;
  const dailyActive = s.activeQuests.includes(daily.id);
  const dailyDone = isDoneThisWeek(s.completedWeek, daily.id);
  const gain = weekGain(s.log);
  const others = s.activeQuests.filter((id) => id !== daily.id);
  const goalPct = Math.min(100, (s.communityKg / COMMUNITY_GOAL.goal) * 100);

  return (
    <main className="screen">
      <header className="row between" style={{ height: 48 }}>
        <div>
          <p className="eyebrow">ENVIRO CREDIT</p>
          <h1 className="h1">Moin{s.name ? `, ${s.name}` : ''}!</h1>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <p className="pixel tag bg-orange" style={{ fontSize: 10, padding: '6px 8px', border: 'var(--border)' }}>
            LV {levelOf(s.xp)}
          </p>
          <button style={{ border: 0, padding: 0, background: 'none' }} onClick={() => s.setTab('profil')} aria-label="Profil">
            <PixelAvatar color={s.avatarColor} size={44} />
          </button>
        </div>
      </header>

      <section className="card col" style={{ gap: 8 }} aria-label="Dein Score">
        <div className="row between">
          <p className="eyebrow">DEIN SCORE</p>
          <p className={'tag ' + (gain >= 0 ? 'bg-green' : 'bg-red')}>
            {gain >= 0 ? '+' : '−'}
            {Math.abs(gain)} diese Woche
          </p>
        </div>
        <ScoreRow label="ENVIRO" value={s.enviro} color="var(--green)" />
        <ScoreRow label="SOCIAL" value={s.social} color="var(--red)" />
      </section>

      <section className="card sm row between" style={{ padding: '10px 14px' }} aria-label="Streak">
        <div>
          <p className="eyebrow">STREAK</p>
          <p style={{ fontWeight: 700, fontSize: 15 }}>
            {s.streak} {s.streak === 1 ? 'Tag' : 'Tage'} am Stück
          </p>
        </div>
        <div className="row" style={{ gap: 5 }}>
          {Array.from({ length: 7 }, (_, i) => (
            <span
              key={i}
              style={{
                width: 16,
                height: 16,
                border: '2px solid var(--ink)',
                background: i < Math.min(s.streak, 7) ?'var(--orange)' : 'var(--white)',
              }}
            />
          ))}
        </div>
      </section>

      <section className="card bg-orange col" style={{ gap: 8 }} aria-label="Daily Quest">
        <div className="row between">
          <p className="label-dark" style={{ padding: '3px 6px' }}>
            DAILY QUEST
          </p>
          <p className="tag bg-green">+{daily.points} Enviro</p>
        </div>
        <h2 className="h2" style={{ fontSize: 19 }}>
          {daily.title}
        </h2>
        <p className="small">Heute, 17:30 · Park in deiner Nähe. Mia macht mit.</p>
        {dailyDone ? (
          <p className="btn block green" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            GESCHAFFT ★
          </p>
        ) : (
          <button
            className="btn block dark"
            onClick={() => (dailyActive ? setOpen(daily.id) : s.acceptQuest(daily.id))}
          >
            {dailyActive ? 'ERLEDIGT MELDEN' : 'ANNEHMEN'}
          </button>
        )}
      </section>

      {others.length > 0 && (
        <section className="col" style={{ gap: 10 }} aria-label="Aktive Quests">
          <SectionLabel>AKTIVE QUESTS</SectionLabel>
          {others.map((id) => {
            const q = QUESTS.find((x) => x.id === id)!;
            return (
              <button key={id} className="card sm row" style={{ textAlign: 'left', padding: '10px 12px' }} onClick={() => setOpen(id)}>
                <span
                  style={{ width: 14, height: 14, flex: '0 0 auto', border: '2px solid var(--ink)', background: q.score === 'enviro' ? 'var(--green)' : 'var(--red)' }}
                />
                <span className="grow" style={{ fontWeight: 700 }}>
                  {q.title}
                </span>
                <span className="pixel" style={{ fontSize: 10 }}>
                  +{q.points} ▶
                </span>
              </button>
            );
          })}
        </section>
      )}

      <section className="card bg-blue col" style={{ gap: 8 }} aria-label="Community Goal">
        <p className="eyebrow">COMMUNITY GOAL</p>
        <h2 className="h2">{COMMUNITY_GOAL.title}</h2>
        <div className="bar" style={{ height: 16, border: 'var(--border)' }}>
          <span style={{ width: `${goalPct}%`, background: 'var(--orange)' }} />
        </div>
        <p className="small">
          {s.communityKg} / {COMMUNITY_GOAL.goal} {COMMUNITY_GOAL.unit} · noch {COMMUNITY_GOAL.daysLeft} Tage ·{' '}
          {COMMUNITY_GOAL.participants} dabei
        </p>
      </section>

      <section className="card bg-green row" style={{ alignItems: 'flex-start' }} aria-label="Tipp">
        <div className="bg-ink" style={{ padding: 6, display: 'flex', color: 'var(--paper)' }}>
          <Icon.bulb />
        </div>
        <div className="col grow">
          <p className="eyebrow">TIPP ZUM AUFSTIEG</p>
          <p className="small">{TIPS[weakestChapter(s.answers).id]}</p>
        </div>
      </section>

      {open && <QuestSheet id={open} onClose={() => setOpen(null)} />}
    </main>
  );
}
