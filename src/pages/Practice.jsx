import { useLayoutEffect, useRef } from 'react';
import { Icon, Pixel } from '../components/Icons.jsx';
import { PanelHeading } from '../components/ArcadeLayout.jsx';
import { decks } from '../kana.js';
import { roundStats, xpPerHit } from '../game.js';
import { Quiz } from './Quiz.jsx';

function PracticeDeck({ activeDeck, onSelect }) {
  return (
    <section className="panel deck-panel">
      <PanelHeading icon={<Icon name="deck" size={21} />}>Practice deck</PanelHeading>
      <div className="deck-options" role="group" aria-label="Choose a practice deck">
        {Object.entries(decks).map(([id, deck]) => (
          <button key={id} className={`deck-option ${id}`} data-deck={id} aria-pressed={id === activeDeck}
            onClick={() => onSelect(id)}>
            <span className="deck-symbol" lang="ja">{deck.symbol}</span>
            <span className="deck-details">
              <strong>{deck.name}</strong>
              <small>{id === 'mixed' ? 'Both scripts' : `${deck.count} characters`}</small>
            </span>
            <span className="radio">{id === activeDeck && <Icon name="check" size={12} />}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function SessionStats({ round }) {
  const { correct, streak } = roundStats(round);
  const accuracy = round.answers.length ? `${Math.round(correct * 100 / round.answers.length)}%` : '—';
  const items = [
    ['target', 'Correct', correct, 'mint'],
    ['flame', 'Streak', streak, 'peach'],
    ['stats', 'Accuracy', accuracy, 'lilac'],
  ];
  return (
    <section className="panel stats-panel">
      <PanelHeading icon={<Icon name="stats" size={21} />}>Session stats</PanelHeading>
      <div className="live-stats">
        {items.map(([symbol, name, value, color]) => (
          <div key={name}>
            <span className="stat-name">
              <span className={`stat-icon ${color}`}><Icon name={symbol} size={16} /></span>{name}
            </span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

function RoundSummary({ round, headingRef, onRestart }) {
  const { correct, best } = roundStats(round);
  const missed = round.questions.length - correct;
  return (
    <section className="panel summary">
      <div className="summary-icon"><Pixel name="cat" size={77} /></div>
      <h2 tabIndex={-1} id="round-focus" ref={headingRef}>Round complete!</h2>
      <p>You matched <strong>{correct} of {round.questions.length}</strong> characters.</p>
      <div className="result-stats">
        <div><Pixel name="coin" size={26} /><b>+{correct * xpPerHit} XP</b></div>
        <div><Icon name="flame" size={23} /><b>{best} best streak</b></div>
      </div>
      <div className="summary-actions">
        <button className="primary-btn" data-action="again" onClick={() => onRestart(false)}>
          <Icon name="restart" size={17} /> Play again
        </button>
        {missed > 0 && (
          <button className="secondary-btn" data-action="review" onClick={() => onRestart(true)}>
            Review missed ({missed})
          </button>
        )}
      </div>
    </section>
  );
}

export function Practice({ round, onAnswer, onAdvance, onRestart, onSelectDeck }) {
  const boardRef = useRef(null);
  const nextButtonRef = useRef(null);
  const pendingFocus = useRef(null);

  useLayoutEffect(() => {
    pendingFocus.current?.current?.focus({ preventScroll: true });
    pendingFocus.current = null;
  }, [round]);

  function submitAnswer(choice) {
    pendingFocus.current = nextButtonRef;
    onAnswer(choice);
  }

  function nextCharacter() {
    pendingFocus.current = boardRef;
    onAdvance();
  }

  function restart(reviewMissed) {
    pendingFocus.current = boardRef;
    onRestart(reviewMissed);
  }

  return (
    <div className="practice-layout">
      {round.complete
        ? <RoundSummary round={round} headingRef={boardRef} onRestart={restart} />
        : <Quiz round={round} boardRef={boardRef} nextButtonRef={nextButtonRef}
            onAnswer={submitAnswer} onAdvance={nextCharacter} />}
      <aside>
        <PracticeDeck activeDeck={round.deck} onSelect={onSelectDeck} />
        <SessionStats round={round} />
      </aside>
    </div>
  );
}
