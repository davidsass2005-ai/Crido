import { useState } from 'react';
import { stageOf, useStore } from '../store';
import { ACTIVITY, EVENTS, FRIENDS } from '../data/content';
import { SectionLabel, Sheet, Sparkle } from '../components/ui';
import { Sym } from '../components/icons';
import { Plant } from '../components/Plant';

export function Social() {
  const s = useStore();
  const [invite, setInvite] = useState(false);

  // Ranking live: deine Punkte gegen die deiner Freunde
  const ranking = [
    ...FRIENDS.map((f) => ({ id: f.id, name: f.name, stage: f.stage, bloom: f.bloom, equipped: f.equipped, score: f.enviro, me: false })),
    { id: 'me', name: 'Du', stage: stageOf(s.xp), bloom: s.bloom, equipped: s.equipped, score: s.enviro, me: true },
  ].sort((a, b) => b.score - a.score);
  const myPlace = ranking.findIndex((r) => r.me) + 1;
  const podium = [ranking[1], ranking[0], ranking[2]];
  const inviteLink = `https://enviro-credit.app/join/${encodeURIComponent((s.name || 'player').toLowerCase())}`;

  return (
    <main className="screen">
      <header className="row between">
        <div>
          <p className="eyebrow">Social</p>
          <h1 className="h1">Deine Crew</h1>
        </div>
        <button
          onClick={() => setInvite(true)}
          aria-label="Freund einladen"
          style={{ width: 54, height: 54, borderRadius: '50%', border: 'var(--line)', background: 'var(--yellow)', boxShadow: 'var(--shadow-sm)', display: 'grid', placeItems: 'center' }}
        >
          <Sym name="plus" size={26} />
        </button>
      </header>

      {/* Podest */}
      <section className="card" style={{ paddingBottom: 0, overflow: 'hidden' }} aria-label="Top 3">
        <div className="row between" style={{ marginBottom: 10 }}>
          <p className="display" style={{ fontSize: 18 }}>
            Ranking der Woche
          </p>
          <span className="pill" style={{ background: 'var(--yellow)' }}>
            <Sparkle size={11} /> Platz {myPlace}
          </span>
        </div>
        <div className="row" style={{ alignItems: 'flex-end', gap: 8 }}>
          {podium.map((r, i) => {
            const place = i === 1 ? 1 : i === 0 ? 2 : 3;
            const h = place === 1 ? 100 : place === 2 ? 78 : 62;
            const bg = place === 1 ? 'var(--yellow)' : place === 2 ? 'var(--blue)' : 'var(--red)';
            return (
              <div key={r.id} className="col grow" style={{ alignItems: 'center', gap: 4 }}>
                {place === 1 && <Sparkle size={18} className="twinkle" />}
                <Plant stage={r.stage} bloom={r.bloom} equipped={r.equipped} mood={place === 1 ? 'laugh' : 'happy'} size={place === 1 ? 84 : 68} animate={false} shadow={false} />
                <p style={{ fontWeight: 700, fontSize: 14 }}>{r.name}</p>
                <div
                  style={{
                    width: '100%',
                    height: h,
                    background: bg,
                    color: place === 2 ? 'var(--white)' : 'var(--ink)',
                    border: 'var(--line)',
                    borderBottom: 0,
                    borderRadius: '12px 12px 0 0',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    paddingTop: 6,
                  }}
                >
                  <span className="display" style={{ fontSize: 22 }}>
                    {place}
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 700 }}>{r.score}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Komplette Liste */}
      <section className="card col" style={{ gap: 4, padding: 8 }} aria-label="Freunde-Ranking">
        {ranking.map((r, i) => (
          <div
            key={r.id}
            className="row"
            style={{ padding: '6px 8px', borderRadius: 12, ...(r.me ? { background: 'var(--yellow)', border: '2px solid var(--ink)' } : { border: '2px solid transparent' }) }}
          >
            <span className="display" style={{ width: 18, fontSize: 14 }}>
              {i + 1}
            </span>
            <Plant stage={r.stage} bloom={r.bloom} equipped={r.equipped} mood="content" size={44} animate={false} shadow={false} />
            <p className="grow" style={{ fontSize: 16, fontWeight: 700 }}>
              {r.name}
            </p>
            <span className="pill">
              <Sparkle size={10} /> {r.score}
            </span>
          </div>
        ))}
        <p className="small" style={{ color: 'var(--muted)', padding: '4px 8px' }}>
          Nur deine Freunde sehen dein Ranking. Freiwillig.
        </p>
      </section>

      {/* Events */}
      <section className="col" style={{ gap: 10 }} aria-label="Kommende Events">
        <SectionLabel>Kommende Events</SectionLabel>
        {EVENTS.map((e) => {
          const isIn = s.joinedEvents.includes(e.id);
          return (
            <div key={e.id} className="card sm row" style={{ padding: '10px 12px' }}>
              <div
                style={{
                  flex: '0 0 auto',
                  width: 52,
                  height: 56,
                  background: e.color,
                  color: e.color === 'var(--blue)' ? 'var(--white)' : 'var(--ink)',
                  border: 'var(--line)',
                  borderRadius: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <p className="eyebrow">{e.day}</p>
                <p className="display" style={{ fontSize: 20, lineHeight: 1.1 }}>
                  {e.date}
                </p>
              </div>
              <div className="grow">
                <h2 style={{ fontSize: 15, lineHeight: 1.25, fontWeight: 700 }}>{e.title}</h2>
                <p className="sub" style={{ fontSize: 13 }}>
                  {e.meta}
                </p>
              </div>
              <button
                className={'btn' + (isIn ? ' dark' : '')}
                style={{ padding: '0 14px', fontSize: 11 }}
                aria-pressed={isIn}
                onClick={() => {
                  s.toggleEvent(e.id);
                  if (!isIn) s.showToast('Du bist dabei');
                }}
              >
                {isIn ? (<><Sym name="check" size={14} /> Dabei</>) : 'Dabei'}
              </button>
            </div>
          );
        })}
      </section>

      {/* Aktivität */}
      <section className="col" style={{ gap: 12 }} aria-label="Aktivität">
        <SectionLabel>Was deine Crew macht</SectionLabel>
        {ACTIVITY.map((a, i) => {
          const f = FRIENDS.find((x) => x.id === a.friendId)!;
          const fived = s.highFives.includes(a.id);
          const words = a.text.split(' ');
          const last = words.pop();
          return (
            <div key={a.id} className="card sm col" style={{ gap: 10, position: 'relative', overflow: 'hidden' }}>
              {/* Deko-Formen wie in der Challenge-App */}
              <span style={{ position: 'absolute', right: -14, top: -14, width: 56, height: 56, borderRadius: '50%', background: i % 2 ? 'var(--blue)' : 'var(--green)', opacity: 0.9, border: 'var(--line)' }} />
              <span style={{ position: 'absolute', right: 40, top: 10, width: 14, height: 14, background: 'var(--red)', border: '2px solid var(--ink)', transform: 'rotate(20deg)' }} />
              <div className="row" style={{ position: 'relative' }}>
                <Plant stage={f.stage} bloom={f.bloom} equipped={f.equipped} mood="happy" size={56} animate={false} shadow={false} />
                <p className="grow" style={{ fontSize: 17, lineHeight: 1.3, fontWeight: 700, paddingRight: 30 }}>
                  {words.join(' ')} <span className="red-text">{last}</span>!
                </p>
              </div>
              <div className="row between">
                <p className="small" style={{ color: 'var(--muted)' }}>
                  {a.meta}
                </p>
                <button className={'btn shadow' + (fived ? '' : ' yellow')} style={{ height: 38, fontSize: 11 }} disabled={fived} onClick={() => s.highFive(a.id)}>
                  <Sym name={fived ? 'check' : 'hand'} size={16} /> {fived ? 'Gesendet' : 'High Five'}
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {invite && (
        <Sheet title="Freund einladen" onClose={() => setInvite(false)}>
          <p style={{ fontSize: 15, lineHeight: 1.5 }}>Schick deinen Einladungslink. Wer beitritt, sieht dein Ranking, und du seins. Sonst niemand.</p>
          <div className="card sm flat hand" style={{ wordBreak: 'break-all', fontSize: 20, borderStyle: 'dashed' }}>
            {inviteLink}
          </div>
          <button
            className="btn block dark shadow"
            onClick={async () => {
              const data = { title: 'Enviro Credit', text: 'Spiel mit mir Enviro Credit!', url: inviteLink };
              try {
                if (navigator.share) await navigator.share(data);
                else {
                  await navigator.clipboard.writeText(inviteLink);
                  s.showToast('Link kopiert');
                }
              } catch {
                /* Teilen abgebrochen */
              }
            }}
          >
            Link teilen
          </button>
          <p className="small" style={{ color: 'var(--muted)' }}>
            Prototyp: Der Link ist noch ein Platzhalter.
          </p>
        </Sheet>
      )}
    </main>
  );
}
