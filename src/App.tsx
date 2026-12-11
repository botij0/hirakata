import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router';
import { Header, Page } from './components/ArcadeLayout';
import { advance, answer, getPracticeSelection, selectPractice } from './game';
import type { Answer, Game, PracticeSelection } from './game';
import { loadGame, subscribeToGame, updateGame } from './gameStorage';
import type { Script } from './kana';
import { Practice } from './pages/Practice';
import { KanaChart } from './pages/KanaChart';
import { Progress } from './pages/Progress';
import { Shop } from './pages/Shop';
import { availableXp, equipBoard } from './shop';
import { chime } from './sound';

export function App() {
  const game = useSyncExternalStore(subscribeToGame, loadGame);
  const [chartScript, setChartScript] = useState<Script>(game.run.deck === 'katakana' ? 'katakana' : 'hiragana');
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const selection = getPracticeSelection(game);
  const balance = availableXp(game);

  // Save new players and migrated games before their first interaction.
  useEffect(() => { updateGame(current => current); }, []);
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  function toggleSound() {
    if (!game.sound) chime(true);
    updateGame(current => ({ ...current, sound: !current.sound }));
  }

  function updateDisplayedRun(change: (current: Game) => Game) {
    updateGame(current => (current.run === game.run ? change(current) : current));
  }

  function submitAnswer(attempt: Answer) {
    updateDisplayedRun(current => {
      const next = answer(current, attempt);
      if (next !== current && current.sound && attempt.kind !== 'skip' && next.run.feedback) {
        chime(next.run.feedback.correct);
      }
      return next;
    });
  }

  function changePractice(patch: Partial<PracticeSelection>) {
    updateGame(current => selectPractice(current, { ...getPracticeSelection(current), ...patch }));
  }

  function practiceScript(script: Script) {
    changePractice({ deck: script });
    void navigate('/practice');
  }

  return (
    <>
      <Header sound={game.sound} xp={balance} onToggleSound={toggleSound} />
      <Routes>
        <Route path="/practice" element={
          <Page page="practice">
            <Practice
              run={game.paused ? null : game.run}
              board={game.boards.equipped}
              selection={selection}
              onAnswer={submitAnswer}
              onAdvance={() => updateDisplayedRun(advance)}
              onSelectPractice={changePractice}
            />
          </Page>
        } />
        <Route path="/chart" element={
          <Page page="chart">
            <KanaChart script={chartScript} onScriptChange={setChartScript} onPractice={practiceScript} />
          </Page>
        } />
        <Route path="/progress" element={
          <Page page="progress">
            <Progress stats={game.stats} history={game.history} />
          </Page>
        } />
        <Route path="/shop" element={
          <Page page="shop">
            <Shop
              balance={balance}
              collection={game.boards}
              onEquip={board => updateGame(current => equipBoard(current, board))}
            />
          </Page>
        } />
        <Route path="*" element={<Navigate to="/practice" replace />} />
      </Routes>
    </>
  );
}
