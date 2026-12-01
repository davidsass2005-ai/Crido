import { useStore } from './store';
import { Nav, Toast } from './components/ui';
import { QuizScreen, ResultScreen, StartScreen } from './screens/Onboarding';
import { Home } from './screens/Home';
import { Social } from './screens/Social';
import { Quests } from './screens/Quests';
import { Profil } from './screens/Profil';

export default function App() {
  const phase = useStore((s) => s.phase);
  const tab = useStore((s) => s.tab);

  return (
    <div className="app">
      {phase === 'start' && <StartScreen />}
      {phase === 'quiz' && <QuizScreen />}
      {phase === 'result' && <ResultScreen />}
      {phase === 'app' && (
        <>
          {tab === 'home' && <Home />}
          {tab === 'social' && <Social />}
          {tab === 'quests' && <Quests />}
          {tab === 'profil' && <Profil />}
          <Nav />
        </>
      )}
      <Toast />
    </div>
  );
}
