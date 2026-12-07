import { useEffect, useLayoutEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router';
import { Header, Page } from './components/ArcadeLayout';
import { advance, answer, newRound, selectDeck, xpPerHit } from './game';
import type { Answer } from './game';
import { loadGame, saveGame } from './gameStorage';
import type { Deck, Script } from './kana';
import { Practice } from './pages/Practice';
import { KanaChart } from './pages/KanaChart';
import { Progress } from './pages/Progress';
import { chime } from './sound';

export function App() {
  const [game, setGame] = useState(loadGame);
  const [chartScript, setChartScript] = useState<Script>(game.round.deck === 'katakana' ? 'katakana' : 'hiragana');
  const { pathname } = useLocation();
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
      chime(choice === game.round.questions[game.round.index].romaji);
    }
    setGame(next);
  }

  function restart(reviewMissed: boolean) {
    const { round } = game;
    const review = reviewMissed ? round.questions.filter((q, i) => q.romaji !== round.answers[i]) : null;
    setGame({ ...game, round: newRound(round.deck, review) });
  }

  function chooseDeck(deck: Deck) {
    setGame(selectDeck(game, deck));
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
            <Practice round={game.round} onAnswer={submitAnswer} onAdvance={() => setGame(advance(game))}
              onRestart={restart} onSelectDeck={chooseDeck} />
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
