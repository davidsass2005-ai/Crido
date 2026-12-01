import { useState } from 'react';
import { useStore } from '../store';
import { ALL_QUESTIONS, CHAPTERS, XP_PER_ANSWER, weakestChapter } from '../data/quiz';
import { TIPS } from '../data/content';
import { PixelAvatar, ScoreRow } from '../components/ui';

// ---------- Startscreen ----------
export function StartScreen() {
  const name = useStore((s) => s.name);
  const setName = useStore((s) => s.setName);
  const setPhase = useStore((s) => s.setPhase);
  const color = useStore((s) => s.avatarColor);

  return (
    <main className="screen no-nav" style={{ justifyContent: 'center', gap: 24 }}>
      <div className="row" style={{ justifyContent: 'center', gap: 10 }}>
        <PixelAvatar color="#F0553A" size={44} />
        <PixelAvatar color={color} size={60} />
        <PixelAvatar color="#5FD68F" size={44} />
      </div>
      <div style={{ textAlign: 'center' }}>
        <h1 className="pixel" style={{ fontSize: 30, lineHeight: 1.3 }}>
          ENVIRO
          <br />
          <span style={{ background: 'var(--green)', padding: '0 6px', border: 'var(--border)' }}>CREDIT</span>
        </h1>
        <p className="sub" style={{ marginTop: 16 }}>
          Bring deinen Planeten-Score und deinen Sozial-Score spielerisch nach oben. Nur unter Freunden.
        </p>
      </div>

      <div className="card col" style={{ gap: 10 }}>
        <label htmlFor="name" className="eyebrow">
          WIE HEISST DU?
        </label>
        <input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Dein Spielername"
          maxLength={20}
          autoComplete="nickname"
          style={{
            height: 48,
            border: 'var(--border)',
            padding: '0 12px',
            fontSize: 16,
            fontFamily: 'var(--font-body)',
            fontWeight: 700,
            background: 'var(--white)',
          }}
        />
        <p className="small" style={{ color: 'var(--muted)' }}>
          Level 0 ist ein Quiz mit {ALL_QUESTIONS.length} Fragen in {CHAPTERS.length} Kapiteln. Dauert etwa 3 Minuten.
        </p>
      </div>

      <button className="btn block dark shadow" disabled={!name.trim()} onClick={() => setPhase('quiz')}>
        PRESS START <span className="blink">▶</span>
      </button>
      <p className="small" style={{ textAlign: 'center', color: 'var(--muted)' }}>
        Ja, der Name ist Satire. Freiwillig, nur unter Freunden, für den Planeten.
      </p>
    </main>
  );
}

// ---------- Quiz ----------
export function QuizScreen() {
  const answers = useStore((s) => s.answers);
  const answer = useStore((s) => s.answer);
  const finishQuiz = useStore((s) => s.finishQuiz);
  const firstOpen = ALL_QUESTIONS.findIndex((q) => !(q.id in answers));
  const [index, setIndex] = useState(firstOpen === -1 ? 0 : firstOpen);
  const [picked, setPicked] = useState<number | null>(null);
  const [chapterDone, setChapterDone] = useState<string | null>(null);

  const q = ALL_QUESTIONS[index];
  const total = ALL_QUESTIONS.length;
  const progress = index / total;

  const choose = (optIndex: number, points: number) => {
    if (picked !== null) return;
    setPicked(optIndex);
    answer(q.id, points);
    setTimeout(() => {
      setPicked(null);
      const next = ALL_QUESTIONS[index + 1];
      if (!next) return finishQuiz();
      if (next.chapter.id !== q.chapter.id) setChapterDone(q.chapter.title);
      setIndex(index + 1);
    }, 350);
  };

  if (chapterDone) {
    return (
      <main className="screen no-nav" style={{ justifyContent: 'center', gap: 20, textAlign: 'center' }}>
        <p className="pixel" style={{ fontSize: 40 }}>★</p>
        <p className="eyebrow">KAPITEL GESCHAFFT</p>
        <h1 className="h1">{chapterDone}</h1>
        <p className="tag bg-green" style={{ alignSelf: 'center' }}>
          +{XP_PER_ANSWER * ALL_QUESTIONS.filter((x) => x.chapter.title === chapterDone).length} XP
        </p>
        <p className="sub">
          Weiter mit {q.chapter.emoji} {q.chapter.title}
        </p>
        <button className="btn block dark shadow" onClick={() => setChapterDone(null)}>
          WEITER ▶
        </button>
      </main>
    );
  }

  return (
    <main className="screen no-nav">
      <div className="row between">
        <p className="eyebrow">
          FRAGE {index + 1} / {total}
        </p>
        <p className="tag bg-orange">
          {q.chapter.emoji} {q.chapter.title}
        </p>
      </div>
      <div className="bar" style={{ height: 18, border: 'var(--border)' }}>
        <span style={{ width: `${progress * 100}%`, background: 'var(--green)' }} />
      </div>

      <div className="card" style={{ marginTop: 8, minHeight: 120, display: 'flex', alignItems: 'center' }}>
        <h1 className="h1">{q.text}</h1>
      </div>

      <div className="col" style={{ gap: 12, marginTop: 4 }}>
        {q.options.map((o, i) => (
          <button key={o.label} className={'option' + (picked === i ? ' picked' : '')} onClick={() => choose(i, o.points)}>
            {o.label}
          </button>
        ))}
      </div>

      <div className="row between" style={{ marginTop: 'auto', paddingTop: 16 }}>
        <button
          className="btn"
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
          style={{ visibility: index === 0 ? 'hidden' : 'visible' }}
        >
          ◀ ZURÜCK
        </button>
        <p className="tag bg-green">+{XP_PER_ANSWER} XP</p>
      </div>
    </main>
  );
}

// ---------- Ergebnis ----------
export function ResultScreen() {
  const enviro = useStore((s) => s.enviro);
  const social = useStore((s) => s.social);
  const answers = useStore((s) => s.answers);
  const name = useStore((s) => s.name);
  const color = useStore((s) => s.avatarColor);
  const setPhase = useStore((s) => s.setPhase);
  const setTab = useStore((s) => s.setTab);
  const weakest = weakestChapter(answers);

  return (
    <main className="screen no-nav" style={{ justifyContent: 'center', gap: 18 }}>
      <div className="row" style={{ justifyContent: 'center' }}>
        <PixelAvatar color={color} size={72} />
      </div>
      <div style={{ textAlign: 'center' }}>
        <p className="eyebrow">LEVEL 0 GESCHAFFT</p>
        <h1 className="h1" style={{ marginTop: 6 }}>
          Dein Start-Credit, {name || 'Player'}
        </h1>
      </div>

      <section className="card col" style={{ gap: 10 }}>
        <ScoreRow label="ENVIRO" value={enviro} color="var(--green)" />
        <ScoreRow label="SOCIAL" value={social} color="var(--red)" />
        <p className="small" style={{ color: 'var(--muted)' }}>
          Maximum 1000. Dein Credit ist kein Kontostand, sondern Fortschritt: Er steigt und fällt mit deinem Verhalten.
        </p>
      </section>

      <section className="card bg-green row" style={{ alignItems: 'flex-start' }}>
        <div className="bg-ink" style={{ padding: 6, display: 'flex' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#F4F0E6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z" />
          </svg>
        </div>
        <div className="col grow">
          <p className="eyebrow">DEIN GRÖSSTER HEBEL</p>
          <p className="small">{TIPS[weakest.id]}</p>
        </div>
      </section>

      <button
        className="btn block dark shadow"
        onClick={() => {
          setTab('home');
          setPhase('app');
        }}
      >
        LOS GEHT'S ▶
      </button>
    </main>
  );
}
