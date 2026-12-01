import { useState } from 'react';
import { useStore } from '../store';
import { ACTIVITY, EVENTS, FRIENDS } from '../data/content';
import { PixelAvatar, SectionLabel, Sheet } from '../components/ui';

export function Social() {
  const enviro = useStore((s) => s.enviro);
  const name = useStore((s) => s.name);
  const color = useStore((s) => s.avatarColor);
  const joined = useStore((s) => s.joinedEvents);
  const toggleEvent = useStore((s) => s.toggleEvent);
  const highFives = useStore((s) => s.highFives);
  const highFive = useStore((s) => s.highFive);
  const showToast = useStore((s) => s.showToast);
  const [invite, setInvite] = useState(false);

  // Ranking live: deine Punkte gegen die deiner Freunde
  const ranking = [
    ...FRIENDS.map((f) => ({ id: f.id, name: f.name, color: f.color, score: f.enviro, me: false })),
    { id: 'me', name: 'Du', color, score: enviro, me: true },
  ].sort((a, b) => b.score - a.score);
  const myPlace = ranking.findIndex((r) => r.me) + 1;

  const inviteLink = `https://enviro-credit.app/join/${encodeURIComponent((name || 'player').toLowerCase())}`;

  return (
    <main className="screen">
      <header className="row between" style={{ height: 48 }}>
        <div>
          <p className="eyebrow">SOCIAL</p>
          <h1 className="h1">Deine Crew</h1>
        </div>
        <button className="btn orange shadow" onClick={() => setInvite(true)}>
          + FREUND
        </button>
      </header>

      <section className="card col" style={{ gap: 6 }} aria-label="Freunde-Ranking">
        <div className="row between">
          <p className="eyebrow">RANKING DIESE WOCHE</p>
          <p className="tag bg-orange">Platz {myPlace}</p>
        </div>
        {ranking.map((r, i) => (
          <div
            key={r.id}
            className="row"
            style={{
              gap: 10,
              height: 44,
              ...(r.me ? { background: 'var(--green)', border: 'var(--border)', margin: '0 -8px', padding: '0 8px' } : {}),
            }}
          >
            <p className="pixel" style={{ width: 18, fontSize: 12 }}>
              {i + 1}
            </p>
            <PixelAvatar color={r.color} />
            <p className="grow" style={{ fontSize: 16, fontWeight: 700 }}>
              {r.name}
            </p>
            <p className="pixel" style={{ fontSize: 14 }}>
              {r.score}
            </p>
          </div>
        ))}
        <p className="small" style={{ color: 'var(--muted)', marginTop: 4 }}>
          Nur deine Freunde sehen dein Ranking. Freiwillig.
        </p>
      </section>

      <section className="col" style={{ gap: 10 }} aria-label="Kommende Events">
        <SectionLabel>KOMMENDE EVENTS</SectionLabel>
        {EVENTS.map((e) => {
          const isIn = joined.includes(e.id);
          return (
            <div key={e.id} className="card sm row" style={{ padding: '8px 12px' }}>
              <div
                style={{
                  flex: '0 0 auto',
                  width: 48,
                  height: 52,
                  background: e.color,
                  border: 'var(--border)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <p className="eyebrow">{e.day}</p>
                <p style={{ fontSize: 20, lineHeight: 1.1, fontWeight: 700 }}>{e.date}</p>
              </div>
              <div className="grow">
                <h2 style={{ fontSize: 15, lineHeight: 1.25, fontWeight: 700 }}>{e.title}</h2>
                <p className="sub" style={{ fontSize: 13 }}>
                  {e.meta}
                </p>
              </div>
              <button
                className={'btn' + (isIn ? ' dark' : '')}
                style={{ width: 72, padding: 0 }}
                aria-pressed={isIn}
                onClick={() => {
                  toggleEvent(e.id);
                  if (!isIn) showToast('DU BIST DABEI');
                }}
              >
                {isIn ? 'DABEI ★' : 'DABEI'}
              </button>
            </div>
          );
        })}
      </section>

      <section className="col" style={{ gap: 10 }} aria-label="Aktivität">
        <SectionLabel>AKTIVITÄT</SectionLabel>
        {ACTIVITY.map((a) => {
          const f = FRIENDS.find((x) => x.id === a.friendId)!;
          const fived = highFives.includes(a.id);
          return (
            <div key={a.id} className="card sm row bg-green" style={{ padding: '8px 12px' }}>
              <PixelAvatar color={f.color} />
              <div className="grow">
                <p style={{ fontSize: 14, lineHeight: 1.35, fontWeight: 700 }}>{a.text}</p>
                <p className="small">{a.meta}</p>
              </div>
              <button
                className={'btn text' + (fived ? '' : ' dark')}
                style={{ width: 72, padding: 0, fontSize: 13, lineHeight: 1.1 }}
                disabled={fived}
                onClick={() => highFive(a.id)}
              >
                {fived ? '✋ Gesendet' : 'High Five'}
              </button>
            </div>
          );
        })}
      </section>

      {invite && (
        <Sheet title="FREUND EINLADEN" onClose={() => setInvite(false)}>
          <p style={{ fontSize: 15, lineHeight: 1.5 }}>
            Schick deinen Einladungslink. Wer beitritt, sieht dein Ranking, und du seins. Sonst niemand.
          </p>
          <div className="card sm" style={{ wordBreak: 'break-all', fontWeight: 700 }}>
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
                  showToast('LINK KOPIERT');
                }
              } catch {
                /* Teilen abgebrochen */
              }
            }}
          >
            LINK TEILEN
          </button>
          <p className="small" style={{ color: 'var(--muted)' }}>
            Prototyp: Der Link ist noch ein Platzhalter.
          </p>
        </Sheet>
      )}
    </main>
  );
}
