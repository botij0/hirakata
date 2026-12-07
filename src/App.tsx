import { useEffect, useState, useSyncExternalStore } from 'react';
import { Header, Hero } from './components/ArcadeLayout';
import { advance, answer, newRound, selectDeck, xpPerHit } from './game';
import type { Answer } from './game';
import { loadGame, saveGame } from './gameStorage';
import type { Deck, Script } from './kana';
import { Practice } from './pages/Practice';
import { KanaChart } from './pages/KanaChart';
import { Progress } from './pages/Progress';
import { chime } from './sound';

function currentPage() {
  const hash = window.location.hash.slice(1);
  return hash === 'chart' || hash === 'progress' ? hash : 'practice';
}

function subscribeToPage(onChange: () => void) {
  function navigate() {
    onChange();
    window.scrollTo(0, 0);
  }
  window.addEventListener('popstate', navigate);
  window.addEventListener('hashchange', navigate);
  return () => {
    window.removeEventListener('popstate', navigate);
    window.removeEventListener('hashchange', navigate);
  };
}

export function App() {
  const [game, setGame] = useState(loadGame);
  const page = useSyncExternalStore(subscribeToPage, currentPage);
  const [chartScript, setChartScript] = useState<Script>(game.round.deck === 'katakana' ? 'katakana' : 'hiragana');

  useEffect(() => { saveGame(game); }, [game]);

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
    window.location.hash = 'practice';
  }

  return (
    <>
      <Header page={page} sound={game.sound} xp={game.stats.correct * xpPerHit} onToggleSound={toggleSound} />
      <main>
        <Hero page={page} />
        {page === 'practice' && (
          <Practice round={game.round} onAnswer={submitAnswer} onAdvance={() => setGame(advance(game))}
            onRestart={restart} onSelectDeck={chooseDeck} />
        )}
        {page === 'chart' && (
          <KanaChart script={chartScript} onScriptChange={setChartScript} onPractice={practiceScript} />
        )}
        {page === 'progress' && <Progress stats={game.stats} history={game.history} />}
      </main>
    </>
  );
}
