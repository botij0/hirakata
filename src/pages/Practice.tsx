import { useLayoutEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { Icon, Pixel } from '../components/Icons';
import type { IconName } from '../components/Icons';
import { PanelHeading } from '../components/ArcadeLayout';
import { deckIds, decks } from '../kana';
import type { Deck, Group } from '../kana';
import { isCorrectAnswer, practiceModes, roundStats, xpPerHit } from '../game';
import type { Answer, PracticeMode, Round } from '../game';
import { PracticeGroups } from './PracticeGroups';
import { Quiz } from './Quiz';

interface PracticeProps {
  round: Round | null;
  deck: Deck;
  groups: readonly Group[];
  mode: PracticeMode;
  onAnswer: (choice: Answer) => void;
  onAdvance: () => void;
  onRestart: (reviewMissed: boolean) => void;
  onSelectDeck: (deck: Deck) => void;
  onSelectGroups: (groups: readonly Group[]) => void;
  onSelectMode: (mode: PracticeMode) => void;
}

function PracticeDeck({ deck: activeDeck, groups, onSelectDeck, onSelectGroups }:
  Pick<PracticeProps, 'deck' | 'groups' | 'onSelectDeck' | 'onSelectGroups'>
) {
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
                <small>{id === 'mixed' ? 'Both scripts' : `${deck.count} kana`}</small>
              </span>
              <span className="radio">{id === activeDeck && <Icon name="check" size={12} />}</span>
            </button>
          );
        })}
      </div>
      <PracticeGroups deck={activeDeck} selected={groups} onChange={onSelectGroups} />
    </section>
  );
}

function SessionStats({ round }: { round: Round }) {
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

function RoundSummary({ round, headingRef, onRestart }: Pick<PracticeProps, 'onRestart'> & {
  round: Round;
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

export function Practice({
  round, deck, groups, mode, onAnswer, onAdvance, onRestart, onSelectDeck, onSelectGroups, onSelectMode,
}: PracticeProps) {
  const boardRef = useRef<HTMLDivElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const nextButtonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingFocus = useRef<'next' | 'question' | null>(null);

  useLayoutEffect(() => {
    if (pendingFocus.current === 'next') {
      (nextButtonRef.current ?? boardRef.current)?.focus({ preventScroll: true });
    }
    if (pendingFocus.current === 'question') {
      (summaryRef.current ?? nextButtonRef.current ?? inputRef.current ?? boardRef.current)?.focus({ preventScroll: true });
    }
    pendingFocus.current = null;
  }, [round]);

  function submitAnswer(choice: Answer) {
    const keepInputFocus = mode === 'typing' && document.activeElement === inputRef.current
      && round && isCorrectAnswer(round.questions[round.index], choice, mode);
    if (!keepInputFocus) pendingFocus.current = 'next';
    onAnswer(choice);
  }

  function nextCharacter() {
    const focused = document.activeElement;
    if (focused === document.body || focused === boardRef.current || focused === nextButtonRef.current
      || focused === inputRef.current) {
      pendingFocus.current = 'question';
    }
    onAdvance();
  }

  function restart(reviewMissed: boolean) {
    pendingFocus.current = 'question';
    onRestart(reviewMissed);
  }

  function chooseMode(nextMode: PracticeMode) {
    if (nextMode !== mode && nextMode === 'typing' && round) pendingFocus.current = 'question';
    onSelectMode(nextMode);
  }

  let content;
  if (!round) {
    content = (
      <section className="panel summary">
        <div className="summary-icon"><Icon name="grid" size={38} /></div>
        <h2>Choose kana groups</h2>
        <p>Enable at least one group to practice.</p>
      </section>
    );
  } else if (round.complete) {
    content = <RoundSummary round={round} headingRef={summaryRef} onRestart={restart} />;
  } else {
    content = <Quiz round={round} boardRef={boardRef} nextButtonRef={nextButtonRef} inputRef={inputRef}
      onAnswer={submitAnswer} onAdvance={nextCharacter} />;
  }

  return (
    <div className="practice-layout">
      <div className="practice-stage">
        <div className="answer-modes" role="group" aria-label="Answer mode">
          {practiceModes.map(option => (
            <button type="button" key={option.id} aria-pressed={option.id === mode} onClick={() => chooseMode(option.id)}>
              <Icon name={option.id === 'choice' ? 'grid' : 'keyboard'} size={16} /> {option.label}
            </button>
          ))}
        </div>
        {content}
      </div>
      <aside>
        <PracticeDeck deck={deck} groups={groups} onSelectDeck={onSelectDeck} onSelectGroups={onSelectGroups} />
        {round && <SessionStats round={round} />}
      </aside>
    </div>
  );
}
