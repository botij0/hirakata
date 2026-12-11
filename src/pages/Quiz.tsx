import { useEffect, useEffectEvent } from 'react';
import type { RefObject } from 'react';
import { PanelHeading } from '../components/ArcadeLayout';
import { BoardFrame } from '../components/BoardFrame';
import { Icon, Pixel } from '../components/Icons';
import { getGlyph } from '../kana';
import { guessesPerLevel, maxLevel, readingFor } from '../game';
import type { Answer, Run } from '../game';
import type { BoardId } from '../shop';
import { TypedAnswer } from './TypedAnswer';

const correctFeedbackMs = 600;
const levelSteps = Array.from({ length: guessesPerLevel }, (_, index) => index);

interface QuizProps {
  run: Run;
  board: BoardId;
  boardRef: RefObject<HTMLDivElement | null>;
  nextButtonRef: RefObject<HTMLButtonElement | null>;
  inputRef: RefObject<HTMLInputElement | null>;
  onAnswer: (choice: Answer) => void;
  onAdvance: () => void;
}

export function Quiz({ run, board, boardRef, nextButtonRef, inputRef, onAnswer, onAdvance }: QuizProps) {
  const { prompt, feedback, mode, streak } = run;
  const level = prompt.cards.length;
  const glyphs = prompt.cards.map(getGlyph);
  const answer = feedback?.answer;
  const correct = feedback?.correct === true;
  const needsContinue = feedback !== undefined && !correct;
  const nextLevel = feedback?.nextLevel ?? level;
  const leveledUp = nextLevel > level;
  const progress = leveledUp ? guessesPerLevel : streak % guessesPerLevel;
  const reading = readingFor(prompt.cards);
  const correction = `The answer is "${reading}".`;
  const successMessage = leveledUp ? `Level ${nextLevel} unlocked!` : 'Correct!';
  const characterClass = level > 1 ? 'character sequence' : glyphs[0].length > 1 ? 'character combination' : 'character';
  const promptStatus = feedback ? (correct ? 'positive' : 'correction') : '';
  const promptText = feedback
    ? (correct ? successMessage : correction)
    : mode === 'typing' ? 'Type the reading' : 'Which reading matches?';
  const typedChoice = answer?.kind === 'typing' ? answer.text : feedback ? null : undefined;
  const keyTip = needsContinue
    ? (nextLevel < level ? `Back to level ${nextLevel}` : 'Enter to continue')
    : mode === 'typing' ? 'Enter to check' : `Use keys 1–${prompt.options.length} to answer`;

  const autoAdvance = useEffectEvent(onAdvance);
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.repeat || event.isComposing || event.altKey || event.metaKey || event.ctrlKey) {
      return;
    }
    if (mode === 'choice' && !feedback && /^[1-4]$/.test(event.key)) {
      const index = Number(event.key) - 1;
      if (index >= prompt.options.length) return;
      event.preventDefault();
      onAnswer({ kind: 'choice', index });
    } else if (
      needsContinue && event.key === 'Enter'
      && (event.target === nextButtonRef.current || (event.target instanceof Element && !event.target.closest('button, a')))
    ) {
      event.preventDefault();
      onAdvance();
    }
  });

  useEffect(() => {
    if (!correct) return;
    const timer = window.setTimeout(() => autoAdvance(), correctFeedbackMs);
    return () => window.clearTimeout(timer);
  }, [correct, prompt]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <section className="panel quiz" aria-label="Endless kana practice">
      <div className="quiz-head">
        <PanelHeading icon={<Pixel name="joystick" size={32} />}>Endless practice</PanelHeading>
        <span className="question-number">Level <b>{level}</b></span>
      </div>
      {level < maxLevel ? (
        <div className="level-progress">
          <span>{progress} / {guessesPerLevel} in a row to level up</span>
          <div className="round-track" role="progressbar" aria-label="Consecutive correct guesses toward next level"
            aria-valuenow={progress} aria-valuemin={0} aria-valuemax={guessesPerLevel}>
            {levelSteps.map(index => (
              <i key={index} className={index < progress ? 'filled' : ''} />
            ))}
          </div>
        </div>
      ) : <p className="level-progress">Max level · Keep your streak going</p>}
      <BoardFrame board={board} boardRef={boardRef} label={glyphs.join(' ')}>
        <span className="script-label">{level} kana</span>
        <span className={characterClass} lang="ja">
          {glyphs.map((glyph, index) => <span key={index}>{glyph}</span>)}
        </span>
      </BoardFrame>
      <h3 className={`prompt ${promptStatus}`}>
        {feedback && <Icon name={correct ? 'check' : 'deck'} size={17} />}
        {promptText}
      </h3>
      {mode === 'typing' ? (
        <TypedAnswer prompt={prompt} choice={typedChoice} correct={correct}
          inputRef={inputRef} onAnswer={text => onAnswer({ kind: 'typing', text })} />
      ) : (
        <div className={`answers ${level > 3 ? 'long-answers' : ''}`}>
          {prompt.options.map((option, index) => {
            const optionReading = readingFor(option);
            let status = '';
            if (feedback) {
              status = optionReading === reading
                ? 'right'
                : answer?.kind === 'choice' && answer.index === index ? 'wrong' : 'quiet';
            }
            return (
              <button key={optionReading} type="button" className={`answer ${status}`} disabled={!!feedback}
                onClick={() => onAnswer({ kind: 'choice', index })}>
                <kbd>{index + 1}</kbd><span>{optionReading}</span>
                {status === 'right' && <Icon name="check" size={17} />}
                {status === 'wrong' && <Icon name="close" size={17} />}
              </button>
            );
          })}
        </div>
      )}
      <div className="quiz-footer">
        {correct ? <span className="key-tip">Next prompt…</span> : <>
          <span className="key-tip"><Icon name="keyboard" size={17} /> {keyTip}</span>
          {needsContinue ? (
            <button type="button" className="next-btn" ref={nextButtonRef} onClick={onAdvance}>
              Next prompt <Icon name="arrow" size={15} />
            </button>
          ) : (
            <button type="button" className="skip-btn" onClick={() => onAnswer({ kind: 'skip' })}>
              Skip <Icon name="skip" size={14} />
            </button>
          )}
        </>}
      </div>
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {feedback ? (correct ? successMessage : `${correction} Next level ${nextLevel}.`) : ''}
      </div>
    </section>
  );
}
