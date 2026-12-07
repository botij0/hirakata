import { useEffect, useLayoutEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router';
import { Header, Page } from './components/ArcadeLayout';
import { advance, answer, isCorrectAnswer, newRound, roundGroups, selectPractice, xpPerHit } from './game';
import type { Answer, PracticeMode } from './game';
import { loadGame, saveGame } from './gameStorage';
import type { Deck, Group, Script } from './kana';
import { Practice } from './pages/Practice';
import { KanaChart } from './pages/KanaChart';
import { Progress } from './pages/Progress';
import { chime } from './sound';

export function App() {
  const [game, setGame] = useState(loadGame);
  const [chartScript, setChartScript] = useState<Script>(game.round.deck === 'katakana' ? 'katakana' : 'hiragana');
  const { pathname } = useLocation();
  const deck = game.pausedDeck ?? game.round.deck;
  const groups = game.pausedDeck ? [] : roundGroups(game.round);
  const mode = game.pausedMode ?? game.round.mode ?? 'choice';
  const navigate = useNavigate();

  useEffect(() => { saveGame(game); }, [game]);
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  function toggleSound() {
    if (!game.sound) chime(true);
    setGame({ ...game, sound: !game.sound });
  }

  function submitAnswer(choice: Answer) {
    const next = answer(game, choice);
    if (game.sound && choice !== null && next !== game) {
      chime(isCorrectAnswer(game.round.questions[game.round.index], choice, game.round.mode));
    }
    setGame(next);
  }

  function restart(reviewMissed: boolean) {
    const { round } = game;
    const review = reviewMissed ? round.questions.filter((q, i) => !isCorrectAnswer(q, round.answers[i], round.mode)) : undefined;
    setGame({ ...game, round: newRound({ deck: round.deck, groups: roundGroups(round), mode, review }) });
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
            <Practice round={game.pausedDeck ? null : game.round} deck={deck} groups={groups} mode={mode}
              onAnswer={submitAnswer} onAdvance={() => setGame(advance)} onRestart={restart}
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
