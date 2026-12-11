import { useLayoutEffect, useRef } from 'react';
import { Icon } from '../components/Icons';
import type { IconName } from '../components/Icons';
import { PanelHeading } from '../components/ArcadeLayout';
import { deckIds, decks } from '../kana';
import type { Deck, Group } from '../kana';
import { isCorrectAnswer, practiceModes } from '../game';
import type { Answer, PracticeMode, PracticeSelection, Run } from '../game';
import { PracticeGroups } from './PracticeGroups';
import { Quiz } from './Quiz';
import type { BoardId } from '../shop';

interface PracticeProps {
  run: Run | null;
  board: BoardId;
  selection: PracticeSelection;
  onAnswer: (choice: Answer) => void;
  onAdvance: () => void;
  onSelectPractice: (patch: Partial<PracticeSelection>) => void;
}

interface PracticeDeckProps {
  deck: Deck;
  groups: readonly Group[];
  onSelectDeck: (deck: Deck) => void;
  onSelectGroups: (groups: readonly Group[]) => void;
}

function PracticeDeck({ deck: activeDeck, groups, onSelectDeck, onSelectGroups }: PracticeDeckProps) {
  return (
    <section className="panel deck-panel">
      <PanelHeading icon={<Icon name="deck" size={21} />}>Practice deck</PanelHeading>
      <div className="deck-options" role="group" aria-label="Choose a practice deck">
        {deckIds.map(id => {
          const deck = decks[id];
          return (
            <button key={id} type="button" className={`deck-option ${id}`} aria-pressed={id === activeDeck}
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

function SessionStats({ run }: { run: Run }) {
  const { answered, correct, streak } = run;
  const accuracy = answered ? `${Math.round(correct * 100 / answered)}%` : '—';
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

export function Practice({ run, board, selection, onAnswer, onAdvance, onSelectPractice }: PracticeProps) {
  const { deck, groups, mode } = selection;
  const boardRef = useRef<HTMLDivElement>(null);
  const nextButtonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingFocus = useRef<'next' | 'question' | null>(null);

  useLayoutEffect(() => {
    if (pendingFocus.current === 'next') {
      (nextButtonRef.current ?? boardRef.current)?.focus({ preventScroll: true });
    } else if (pendingFocus.current === 'question') {
      (nextButtonRef.current ?? inputRef.current ?? boardRef.current)?.focus({ preventScroll: true });
    }
    pendingFocus.current = null;
  }, [run]);

  function submitAnswer(choice: Answer) {
    const keepInputFocus = mode === 'typing' && document.activeElement === inputRef.current
      && run && isCorrectAnswer(run.prompt, choice);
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

  function chooseMode(nextMode: PracticeMode) {
    if (nextMode !== mode && nextMode === 'typing' && run) pendingFocus.current = 'question';
    onSelectPractice({ mode: nextMode });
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
        {run ? (
          <Quiz run={run} board={board} boardRef={boardRef} nextButtonRef={nextButtonRef} inputRef={inputRef}
            onAnswer={submitAnswer} onAdvance={nextCharacter} />
        ) : (
          <section className="panel summary">
            <div className="summary-icon"><Icon name="grid" size={38} /></div>
            <h2>Choose kana groups</h2>
            <p>Enable at least one group to practice.</p>
          </section>
        )}
      </div>
      <aside>
        <PracticeDeck
          deck={deck}
          groups={groups}
          onSelectDeck={nextDeck => onSelectPractice({ deck: nextDeck })}
          onSelectGroups={nextGroups => onSelectPractice({ groups: nextGroups })}
        />
        {run && <SessionStats run={run} />}
      </aside>
    </div>
  );
}
