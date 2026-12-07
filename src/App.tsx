import { useEffect, useLayoutEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router';
import { Header, Page } from './components/ArcadeLayout';
import { advance, answer, selectPractice, xpPerHit } from './game';
import type { Answer, PracticeMode } from './game';
import { loadGame, saveGame } from './gameStorage';
import type { Deck, Group, Script } from './kana';
import { Practice } from './pages/Practice';
import { KanaChart } from './pages/KanaChart';
import { Progress } from './pages/Progress';
import { chime } from './sound';

export function App() {
  const [game, setGame] = useState(loadGame);
  const [chartScript, setChartScript] = useState<Script>(game.run.deck === 'katakana' ? 'katakana' : 'hiragana');
  const { pathname } = useLocation();
  const deck = game.paused?.deck ?? game.run.deck;
  const groups = game.paused ? [] : game.run.groups;
  const mode = game.paused?.mode ?? game.run.mode;
  const navigate = useNavigate();

  useEffect(() => { saveGame(game); }, [game]);
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  function toggleSound() {
    if (!game.sound) chime(true);
    setGame({ ...game, sound: !game.sound });
  }

  function submitAnswer(attempt: Answer) {
    const next = answer(game, attempt);
    if (next === game) return;
    if (game.sound && attempt.kind !== 'skip' && next.run.feedback) chime(next.run.feedback.correct);
    setGame(next);
  }

  function chooseDeck(nextDeck: Deck) {
    setGame(selectPractice(game, { deck: nextDeck, groups, mode }));
  }

  function chooseGroups(nextGroups: readonly Group[]) {
    setGame(selectPractice(game, { deck, groups: nextGroups, mode }));
  }

  function chooseMode(nextMode: PracticeMode) {
    setGame(selectPractice(game, { deck, groups, mode: nextMode }));
  }

  function practiceScript(script: Script) {
    chooseDeck(script);
    void navigate('/practice');
  }

  return (
    <>
      <Header sound={game.sound} xp={game.stats.correct * xpPerHit} onToggleSound={toggleSound} />
      <Routes>
        <Route path="/practice" element={
          <Page page="practice">
            <Practice run={game.paused ? null : game.run} deck={deck} groups={groups} mode={mode}
              onAnswer={submitAnswer} onAdvance={() => setGame(advance)}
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
        <Route path="*" element={<Navigate to="/practice" replace />} />
      </Routes>
    </>
  );
}
