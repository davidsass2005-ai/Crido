import { useState } from 'react';
import { levelOf, levelProgress, stageOf, START_LEAVES, useStore, XP_PER_LEVEL } from '../store';
import { ALL_QUESTIONS, CHAPTERS, XP_PER_ANSWER, weakestChapter } from '../data/quiz';
import { TIPS } from '../data/content';
import { Bubble, ScoreRow, Sparkle } from '../components/ui';
import { Sym } from '../components/icons';
import { Plant, type Mood } from '../components/Plant';
import { Scene } from '../components/Scene';

// Farben der Antwort-Karten (Position, nicht "richtig/falsch")
const CARD_COLORS = [
  { bg: 'var(--yellow)', fg: 'var(--ink)' },
  { bg: 'var(--green)', fg: 'var(--ink)' },
  { bg: 'var(--blue)', fg: 'var(--white)' },
  { bg: 'var(--violet)', fg: 'var(--white)' },
];

// ---------- Startscreen: der schlafende Samen ----------
const INTRO: { mood: Mood; text: string }[] = [
  { mood: 'sleep', text: 'Zzz …' },
  { mood: 'wow', text: 'Oh! Hallo! Ich bin ein kleiner Samen.' },
  { mood: 'meh', text: 'Ich wachse nur, wenn du gut zum Planeten und zu deinen Freunden bist.' },
  { mood: 'happy', text: 'Wollen wir zusammen eine Blume werden?' },
];

export function StartScreen() {
  const name = useStore((s) => s.name);
  const setName = useStore((s) => s.setName);
  const setPhase = useStore((s) => s.setPhase);
  const [step, setStep] = useState(0);
  const [hop, setHop] = useState(0);
  const last = step >= INTRO.length - 1;

  const tap = () => {
    setHop(Date.now());
    if (!last) setStep(step + 1);
  };

  return (
    <main className="screen no-nav" style={{ gap: 16 }}>
      <h1 className="display" style={{ fontSize: 34, lineHeight: 0.95, textAlign: 'center', marginTop: 4 }}>
        ENVIRO{' '}
        <span style={{ background: 'var(--green)', border: 'var(--line)', borderRadius: 12, padding: '2px 10px', display: 'inline-block', transform: 'rotate(-2deg)', boxShadow: 'var(--shadow-sm)' }}>
          CREDIT
        </span>
      </h1>

      <Scene height={400}>
        <div style={{ position: 'absolute', left: 14, right: 14, top: 14 }}>
          <Bubble dots={!last} tail={150} style={{ fontSize: 22 }}>
            {INTRO[step].text}
            {step === 0 && (
              <>
                <br />
                <span style={{ fontSize: 17, color: 'var(--muted)' }}>Tippe auf den Samen.</span>
              </>
            )}
          </Bubble>
        </div>
        <button
          onClick={tap}
          aria-label={last ? 'Samen' : 'Samen antippen'}
          style={{ position: 'absolute', left: '50%', bottom: 30, transform: 'translateX(-50%)', border: 0, background: 'none', padding: 0, cursor: 'pointer' }}
        >
          <Plant key={hop} stage={0} mood={INTRO[step].mood} size={240} jump={hop > 0} />
        </button>
      </Scene>

      {last ? (
        <>
          <div className="card col" style={{ gap: 10 }}>
            <label htmlFor="name" className="eyebrow">
              Wie heißen wir?
            </label>
            <input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Dein Spielername"
              maxLength={20}
              autoComplete="nickname"
              style={{ height: 52, border: 'var(--line)', borderRadius: 14, padding: '0 16px', fontSize: 22, fontFamily: 'var(--font-hand)', background: 'var(--white)', color: 'var(--ink)' }}
            />
            <p className="small" style={{ color: 'var(--muted)' }}>
              Level 0 ist ein Quiz: {ALL_QUESTIONS.length} Fragen in {CHAPTERS.length} Kapiteln, etwa 3 Minuten. Danach keimt dein Samen.
            </p>
          </div>
          <button className="btn block dark shadow" disabled={!name.trim()} onClick={() => setPhase('quiz')}>
            <Sparkle size={14} color="var(--milk)" /> Press Start <Sparkle size={14} color="var(--milk)" />
          </button>
        </>
      ) : (
        <button className="btn block shadow" onClick={tap}>
          Weiter <Sym name="right" size={18} />
        </button>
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
  const progress = index / total;
  // Der Samen wird mit jeder Antwort wacher
  const mood: Mood = picked !== null ? 'wow' : progress < 0.25 ? 'sad' : progress < 0.6 ? 'meh' : 'happy';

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
      <main className="screen no-nav" style={{ justifyContent: 'center', gap: 18, textAlign: 'center' }}>
        <Scene height={260}>
          <Sparkle size={26} className="twinkle" style={{ position: 'absolute', left: '22%', top: 40 }} />
          <Sparkle size={16} className="twinkle" style={{ position: 'absolute', right: '24%', top: 70, animationDelay: '.6s' }} />
          <div style={{ position: 'absolute', left: '50%', bottom: 26, transform: 'translateX(-50%)' }}>
            <Plant stage={0} mood="laugh" size={190} jump />
          </div>
        </Scene>
        <Bubble tail={150}>
          Kapitel <b>{chapterDone}</b> geschafft! Ich werde langsam wach.
        </Bubble>
        <p className="pill" style={{ background: 'var(--yellow)', fontSize: 16, padding: '4px 14px', alignSelf: 'center' }}>
          <Sparkle size={12} /> +{xp} XP
        </p>
        <button className="btn block dark shadow" onClick={() => setChapterDone(null)}>
          Weiter mit {q.chapter.title} <Sym name="right" size={18} />
        </button>
      </main>
    );
  }

  return (
    <main className="screen no-nav" style={{ gap: 12 }}>
      <div className="row between">
        <p className="eyebrow">
          Frage {index + 1} / {total}
        </p>
        <p className="pill" style={{ background: 'var(--yellow)' }}>
          <Sym name={q.chapter.icon} size={18} /> {q.chapter.title}
        </p>
      </div>
      <div className="bar">
        <span style={{ width: `${progress * 100}%`, background: 'var(--green)' }} />
      </div>

      <Scene height={170}>
        <div style={{ position: 'absolute', left: '50%', bottom: 14, transform: 'translateX(-50%)' }}>
          <Plant key={picked === null ? index : 'p'} stage={0} mood={mood} size={160} jump={picked !== null} />
        </div>
      </Scene>

      <Bubble dots tail={150} style={{ marginTop: 4 }}>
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
          <Sym name="left" size={18} /> Zurück
        </button>
        <p className="pill" style={{ background: 'var(--yellow)' }}>
          <Sparkle size={10} /> +{XP_PER_ANSWER} XP
        </p>
      </div>
    </main>
  );
}

// ---------- Ergebnis: der Samen keimt ----------
export function ResultScreen() {
  const s = useStore();
  const weakest = weakestChapter(s.answers);
  const lvl = levelOf(s.xp);
  const stage = stageOf(s.xp);

  return (
    <main className="screen no-nav" style={{ gap: 16 }}>
      <p className="eyebrow" style={{ textAlign: 'center' }}>
        Level 0 geschafft
      </p>
      <Scene height={280}>
        <Sparkle size={28} className="twinkle" style={{ position: 'absolute', left: '12%', top: 30 }} />
        <Sparkle size={18} className="twinkle" style={{ position: 'absolute', right: '14%', top: 50, animationDelay: '.6s' }} />
        <div className="row center" style={{ position: 'absolute', left: 0, right: 0, bottom: 22, gap: 0, alignItems: 'flex-end' }}>
          <Plant stage={0} mood="content" size={110} animate={false} style={{ opacity: 0.6 }} />
          <div style={{ marginBottom: 60 }}>
            <Sym name="right" size={30} />
          </div>
          <Plant stage={stage} mood="laugh" size={200} jump />
        </div>
      </Scene>
      <div style={{ textAlign: 'center' }}>
        <h1 className="h1">Du bist gekeimt, {s.name || 'Player'}!</h1>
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
        <p className="pill" style={{ alignSelf: 'flex-start' }}>
          <Sym name="leaf" size={16} /> {START_LEAVES} Blätter Startguthaben für den Laden
        </p>
      </section>

      <section className="card sm row" style={{ alignItems: 'flex-start' }}>
        <Sym name="bulb" size={30} />
        <div className="col grow">
          <p className="eyebrow">Dein größter Hebel</p>
          <p className="small">{TIPS[weakest.id]}</p>
        </div>
      </section>

      <button
        className="btn block dark shadow"
        onClick={() => {
          s.markStageSeen(stage);
          s.setTab('home');
          s.setPhase('app');
        }}
      >
        <Sparkle size={14} color="var(--milk)" /> Los geht's <Sparkle size={14} color="var(--milk)" />
      </button>
    </main>
  );
}
