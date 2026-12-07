import { useLayoutEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { Icon, Pixel } from '../components/Icons';
import type { IconName } from '../components/Icons';
import { PanelHeading } from '../components/ArcadeLayout';
import { batches, deckIds, decks, isBatch } from '../kana';
import type { Batch, Deck } from '../kana';
import { roundStats, xpPerHit } from '../game';
import type { Answer, Round } from '../game';
import { Quiz } from './Quiz';

interface PracticeProps {
  round: Round;
  onAnswer: (choice: Answer) => void;
  onAdvance: () => void;
  onRestart: (reviewMissed: boolean) => void;
  onSelectDeck: (deck: Deck) => void;
  onSelectBatch: (batch: Batch) => void;
}

function PracticeDeck({ round, onSelectDeck, onSelectBatch }: Pick<PracticeProps, 'round' | 'onSelectDeck' | 'onSelectBatch'>) {
  const { deck: activeDeck, batch = 'all' } = round;
  return (
    <section className="panel deck-panel">
      <PanelHeading icon={<Icon name="deck" size={21} />}>Practice deck</PanelHeading>
      <div className="deck-options" role="group" aria-label="Choose a practice deck">
        {deckIds.map(id => {
          const deck = decks[id];
          return (
            <button key={id} className={`deck-option ${id}`} data-deck={id} aria-pressed={id === activeDeck}
              onClick={() => onSelectDeck(id)}>
              <span className="deck-symbol" lang="ja">{deck.symbol}</span>
              <span className="deck-details">
                <strong>{deck.name}</strong>
                <small>{id === 'mixed' ? 'Both scripts' : `${deck.count} characters`}</small>
              </span>
              <span className="radio">{id === activeDeck && <Icon name="check" size={12} />}</span>
            </button>
          );
        })}
      </div>
      <label className="batch-field">
        <span>Question batch</span>
        <span className="batch-control">
          <select value={batch} onChange={event => {
            const value = event.currentTarget.value;
            if (isBatch(value)) onSelectBatch(value);
          }}>
            {Object.entries(batches).map(([id, option]) => (
              <option key={id} value={id}>
                {id === 'all' ? option.name : `${option.name} (${option.kana.map(item => item.romaji).join(', ')})`}
              </option>
            ))}
          </select>
          <Icon name="chevronDown" size={16} />
        </span>
      </label>
    </section>
  );
}

function SessionStats({ round }: Pick<PracticeProps, 'round'>) {
  const { correct, streak } = roundStats(round);
  const accuracy = round.answers.length ? `${Math.round(correct * 100 / round.answers.length)}%` : '—';
  const items: [IconName, string, number | string, string][] = [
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

function RoundSummary({ round, headingRef, onRestart }: Pick<PracticeProps, 'round' | 'onRestart'> & {
  headingRef: RefObject<HTMLHeadingElement | null>;
}) {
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

export function Practice({ round, onAnswer, onAdvance, onRestart, onSelectDeck, onSelectBatch }: PracticeProps) {
  const boardRef = useRef<HTMLDivElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const nextButtonRef = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<'next' | 'question' | null>(null);

  useLayoutEffect(() => {
    if (pendingFocus.current === 'next') {
      (nextButtonRef.current ?? boardRef.current)?.focus({ preventScroll: true });
    }
    if (pendingFocus.current === 'question') {
      (summaryRef.current ?? boardRef.current)?.focus({ preventScroll: true });
    }
    pendingFocus.current = null;
  }, [round]);

  function submitAnswer(choice: Answer) {
    pendingFocus.current = 'next';
    onAnswer(choice);
  }

  function nextCharacter() {
    const focused = document.activeElement;
    if (focused === document.body || focused === boardRef.current || focused === nextButtonRef.current) {
      pendingFocus.current = 'question';
    }
    onAdvance();
  }

  function restart(reviewMissed: boolean) {
    pendingFocus.current = 'question';
    onRestart(reviewMissed);
  }

  return (
    <div className="practice-layout">
      {round.complete
        ? <RoundSummary round={round} headingRef={summaryRef} onRestart={restart} />
        : <Quiz round={round} boardRef={boardRef} nextButtonRef={nextButtonRef}
            onAnswer={submitAnswer} onAdvance={nextCharacter} />}
      <aside>
        <PracticeDeck round={round} onSelectDeck={onSelectDeck} onSelectBatch={onSelectBatch} />
        <SessionStats round={round} />
      </aside>
    </div>
  );
}
