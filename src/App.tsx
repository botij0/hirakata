import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router';
import { Header, Page } from './components/ArcadeLayout';
import { advance, answer, selectPractice } from './game';
import type { Answer, Game, PracticeMode } from './game';
import { loadGame, subscribeToGame, updateGame } from './gameStorage';
import type { Deck, Group, Script } from './kana';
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
  const deck = game.paused?.deck ?? game.run.deck;
  const groups = game.paused ? [] : game.run.groups;
  const mode = game.paused?.mode ?? game.run.mode;
  const navigate = useNavigate();
  const balance = availableXp(game);

  // Save new players and migrated games before their first interaction.
  useEffect(() => { updateGame(current => current); }, []);
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  function toggleSound() {
    if (!game.sound) chime(true);
    updateGame(current => ({ ...current, sound: !current.sound }));
  }

  function updateDisplayedRun(change: (current: Game) => Game) {
    updateGame(current => current.run === game.run ? change(current) : current);
  }

  function submitAnswer(attempt: Answer) {
    updateDisplayedRun(current => {
      const next = answer(current, attempt);
      if (next !== current && current.sound && attempt.kind !== 'skip' && next.run.feedback) chime(next.run.feedback.correct);
      return next;
    });
  }

  function chooseDeck(nextDeck: Deck) {
    updateGame(current => selectPractice(current, { deck: nextDeck, groups, mode }));
  }

  function chooseGroups(nextGroups: readonly Group[]) {
    updateGame(current => selectPractice(current, { deck, groups: nextGroups, mode }));
  }

  function chooseMode(nextMode: PracticeMode) {
    updateGame(current => selectPractice(current, { deck, groups, mode: nextMode }));
  }

  function practiceScript(script: Script) {
    chooseDeck(script);
    void navigate('/practice');
  }

  return (
    <>
      <Header sound={game.sound} xp={balance} onToggleSound={toggleSound} />
      <Routes>
        <Route path="/practice" element={
          <Page page="practice">
            <Practice run={game.paused ? null : game.run} board={game.boards.equipped} deck={deck} groups={groups} mode={mode}
              onAnswer={submitAnswer} onAdvance={() => updateDisplayedRun(advance)}
              onSelectDeck={chooseDeck} onSelectGroups={chooseGroups} onSelectMode={chooseMode} />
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
            <Shop balance={balance} collection={game.boards}
              onEquip={board => updateGame(current => equipBoard(current, board))} />
          </Page>
        } />
        <Route path="*" element={<Navigate to="/practice" replace />} />
      </Routes>
    </>
  );
}
