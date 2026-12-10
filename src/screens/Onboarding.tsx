import { useState } from 'react';
import { levelOf, levelProgress, useStore, XP_PER_LEVEL } from '../store';
import { ALL_QUESTIONS, CHAPTERS, XP_PER_ANSWER, weakestChapter } from '../data/quiz';
import { TIPS } from '../data/content';
import { Avatar, Bubble, Erdi, ScoreRow, Sparkle } from '../components/ui';

// Farben der Antwort-Karten (Position, nicht "richtig/falsch")
const CARD_COLORS = [
  { bg: 'var(--yellow)', fg: 'var(--ink)' },
  { bg: 'var(--green)', fg: 'var(--ink)' },
  { bg: 'var(--blue)', fg: 'var(--white)' },
  { bg: 'var(--violet)', fg: 'var(--white)' },
];

// ---------- Startscreen ----------
export function StartScreen() {
  const name = useStore((s) => s.name);
  const setName = useStore((s) => s.setName);
  const setPhase = useStore((s) => s.setPhase);
  const [step, setStep] = useState(0);

  const intro = [
    'Moin! Ich bin Erdi. Ich passe auf deinen Credit auf.',
    'Du sammelst Punkte für Umwelt- und Sozial-Quests, gemeinsam mit deinen Freunden.',
  ];

  return (
    <main className="screen no-nav" style={{ justifyContent: 'center', gap: 20 }}>
      <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', paddingTop: 8 }}>
        <Sparkle size={26} className="twinkle" style={{ position: 'absolute', left: '18%', top: 6 }} />
        <Sparkle size={14} className="twinkle" style={{ position: 'absolute', left: '26%', top: 44, animationDelay: '.6s' }} />
        <Sparkle size={22} className="twinkle" style={{ position: 'absolute', right: '18%', top: 70, animationDelay: '1.1s' }} />
        <Erdi size={150} mood={step < intro.length ? 'talk' : 'happy'} style={{ display: 'block' }} />
      </div>

      <h1 className="display" style={{ fontSize: 40, lineHeight: 0.95, textAlign: 'center' }}>
        ENVIRO
        <br />
        <span style={{ background: 'var(--green)', border: 'var(--line)', borderRadius: 12, padding: '2px 12px', display: 'inline-block', marginTop: 6, transform: 'rotate(-2deg)', boxShadow: 'var(--shadow-sm)' }}>
          CREDIT
        </span>
      </h1>

      {step < intro.length ? (
        <>
          <button onClick={() => setStep(step + 1)} style={{ all: 'unset', cursor: 'pointer', display: 'block' }} aria-label="Weiter">
            <Bubble dots tail={200}>
              {intro[step]}
              <br />
              <span style={{ fontSize: 17, color: 'var(--muted)' }}>Tippen zum Weiterlesen …</span>
            </Bubble>
          </button>
        </>
      ) : (
        <>
          <div className="card col" style={{ gap: 10 }}>
            <label htmlFor="name" className="eyebrow">
              Wie heißt du?
            </label>
            <input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Dein Spielername"
              maxLength={20}
              autoComplete="nickname"
              autoFocus
              style={{
                height: 52,
                border: 'var(--line)',
                borderRadius: 14,
                padding: '0 16px',
                fontSize: 22,
                fontFamily: 'var(--font-hand)',
                background: 'var(--white)',
                color: 'var(--ink)',
              }}
            />
            <p className="small" style={{ color: 'var(--muted)' }}>
              Level 0 ist ein Quiz: {ALL_QUESTIONS.length} Fragen in {CHAPTERS.length} Kapiteln, etwa 3 Minuten.
            </p>
          </div>
          <button className="btn block dark shadow" disabled={!name.trim()} onClick={() => setPhase('quiz')}>
            <Sparkle size={14} color="var(--milk)" /> Press Start <Sparkle size={14} color="var(--milk)" />
          </button>
        </>
      )}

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
    }, 420);
  };

  if (chapterDone) {
    const xp = XP_PER_ANSWER * ALL_QUESTIONS.filter((x) => x.chapter.title === chapterDone).length;
    return (
      <main className="screen no-nav" style={{ justifyContent: 'center', gap: 20, alignItems: 'center', textAlign: 'center' }}>
        <div style={{ position: 'relative' }}>
          <Sparkle size={28} className="twinkle" style={{ position: 'absolute', left: -30, top: 10 }} />
          <Sparkle size={18} className="twinkle" style={{ position: 'absolute', right: -24, top: 0, animationDelay: '.7s' }} />
          <div className="float">
            <Erdi size={140} mood="wow" />
          </div>
        </div>
        <Bubble tail={150} style={{ alignSelf: 'stretch' }}>
          Stark! Kapitel <b>{chapterDone}</b> geschafft.
          <br />
          Als Nächstes: {q.chapter.emoji} {q.chapter.title}
        </Bubble>
        <p className="pill" style={{ background: 'var(--yellow)', fontSize: 16, padding: '4px 14px' }}>
          <Sparkle size={12} /> +{xp} XP
        </p>
        <button className="btn block dark shadow" onClick={() => setChapterDone(null)}>
          Weiter
        </button>
      </main>
    );
  }

  return (
    <main className="screen no-nav" style={{ gap: 14 }}>
      <div className="row between">
        <p className="eyebrow">
          Frage {index + 1} / {total}
        </p>
        <p className="pill" style={{ background: 'var(--yellow)' }}>
          {q.chapter.emoji} {q.chapter.title}
        </p>
      </div>
      <div className="bar">
        <span style={{ width: `${(index / total) * 100}%`, background: 'var(--green)' }} />
      </div>

      {/* Bühne: Erdi hinter dem Tresen */}
      <div className="stage" style={{ height: 180 }}>
        <Sparkle size={16} color="#fff" className="twinkle" style={{ position: 'absolute', left: 24, top: 22 }} />
        <Sparkle size={11} color="#fff" className="twinkle" style={{ position: 'absolute', right: 34, top: 36, animationDelay: '.8s' }} />
        <Erdi size={150} mood={picked === null ? 'talk' : 'wow'} style={{ position: 'relative', marginBottom: -4, zIndex: 1 }} />
        <div className="counter" style={{ zIndex: 2 }} />
      </div>

      <Bubble dots tail={60} style={{ marginTop: -2 }}>
        {q.text}
      </Bubble>

      <div className="cards" style={{ marginTop: 4 }}>
        {q.options.map((o, i) => (
          <button
            key={o.label}
            className={'answer-card' + (picked === i ? ' picked' : '')}
            style={{ background: CARD_COLORS[i].bg, color: CARD_COLORS[i].fg, opacity: picked !== null && picked !== i ? 0.5 : 1 }}
            onClick={() => choose(i, o.points)}
          >
            <span className="num">{String.fromCharCode(65 + i)}</span>
            <span className="inner" style={{ borderColor: CARD_COLORS[i].fg === 'var(--white)' ? 'rgba(255,255,255,.5)' : undefined }}>
              {o.label}
            </span>
          </button>
        ))}
      </div>

      <div className="row between" style={{ marginTop: 'auto', paddingTop: 8 }}>
        <button className="btn ghost" onClick={() => setIndex(index - 1)} style={{ visibility: index === 0 ? 'hidden' : 'visible' }}>
          ← Zurück
        </button>
        <p className="pill" style={{ background: 'var(--yellow)' }}>
          <Sparkle size={10} /> +{XP_PER_ANSWER} XP
        </p>
      </div>
    </main>
  );
}

// ---------- Ergebnis ----------
export function ResultScreen() {
  const s = useStore();
  const weakest = weakestChapter(s.answers);
  const lvl = levelOf(s.xp);

  return (
    <main className="screen no-nav" style={{ justifyContent: 'center', gap: 18 }}>
      <p className="eyebrow" style={{ textAlign: 'center' }}>
        Level 0 geschafft
      </p>
      <div style={{ position: 'relative', alignSelf: 'center' }}>
        <Sparkle size={30} className="twinkle" style={{ position: 'absolute', left: -44, top: 4 }} />
        <Sparkle size={16} className="twinkle" style={{ position: 'absolute', left: -22, top: 40, animationDelay: '.5s' }} />
        <Sparkle size={26} className="twinkle" style={{ position: 'absolute', right: -40, bottom: 8, animationDelay: '1s' }} />
        <Avatar color={s.avatarColor} hair={s.avatarHair} size={124} />
      </div>
      <div style={{ textAlign: 'center' }}>
        <h1 className="h1">{s.name || 'Player'}</h1>
        <p style={{ fontWeight: 700, marginTop: 4 }}>
          lv. {lvl} <span className="sub">({s.xp} exp)</span>
        </p>
      </div>
      <div className="col" style={{ gap: 4 }}>
        <div className="bar" style={{ height: 18 }}>
          <span style={{ width: `${levelProgress(s.xp) * 100}%`, background: 'var(--ink)' }} />
        </div>
        <div className="row between small">
          <span>{(lvl - 1) * XP_PER_LEVEL} exp</span>
          <span>{lvl * XP_PER_LEVEL} exp</span>
        </div>
      </div>

      <section className="card col" style={{ gap: 12 }}>
        <p className="eyebrow">Dein Start-Credit</p>
        <ScoreRow label="Enviro" value={s.enviro} color="var(--green)" />
        <ScoreRow label="Social" value={s.social} color="var(--red)" />
      </section>

      <div className="row" style={{ alignItems: 'flex-start', gap: 6 }}>
        <Erdi size={64} style={{ flex: '0 0 auto' }} />
        <Bubble left style={{ fontSize: 19, flex: 1 }}>
          {TIPS[weakest.id]}
        </Bubble>
      </div>

      <button
        className="btn block dark shadow"
        onClick={() => {
          s.setTab('home');
          s.setPhase('app');
        }}
      >
        <Sparkle size={14} color="var(--milk)" /> Los geht's <Sparkle size={14} color="var(--milk)" />
      </button>
    </main>
  );
}
