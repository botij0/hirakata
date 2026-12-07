import { useEffect, useEffectEvent } from 'react';
import type { RefObject } from 'react';
import { PanelHeading } from '../components/ArcadeLayout';
import { Icon, Pixel } from '../components/Icons';
import { getGlyph } from '../kana';
import { guessesPerLevel, maxLevel, readingFor } from '../game';
import type { Answer, Run } from '../game';
import { TypedAnswer } from './TypedAnswer';

const correctFeedbackMs = 600;

interface QuizProps {
  run: Run;
  boardRef: RefObject<HTMLDivElement | null>;
  nextButtonRef: RefObject<HTMLButtonElement | null>;
  inputRef: RefObject<HTMLInputElement | null>;
  onAnswer: (choice: Answer) => void;
  onAdvance: () => void;
}

export function Quiz({ run, boardRef, nextButtonRef, inputRef, onAnswer, onAdvance }: QuizProps) {
  const { prompt, feedback, mode, streak } = run;
  const level = prompt.cards.length;
  const glyphs = prompt.cards.map(card => getGlyph(card));
  const answer = feedback?.answer;
  const correct = feedback?.correct === true;
  const needsContinue = feedback !== undefined && !correct;
  const nextLevel = feedback?.nextLevel ?? level;
  const leveledUp = nextLevel > level;
  const progress = leveledUp ? guessesPerLevel : streak % guessesPerLevel;
  const reading = readingFor(prompt.cards);
  const correction = `The answer is "${reading}".`;
  const message = leveledUp ? `Level ${nextLevel} unlocked!` : 'Correct!';
  const autoAdvance = useEffectEvent(onAdvance);

  useEffect(() => {
    if (!correct) return;
    const timer = window.setTimeout(() => autoAdvance(), correctFeedbackMs);
    return () => window.clearTimeout(timer);
  }, [correct, prompt]);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.isComposing || event.altKey || event.metaKey || event.ctrlKey) return;
      if (mode === 'choice' && !feedback && /^[1-4]$/.test(event.key)) {
        const index = Number(event.key) - 1;
        if (index >= prompt.options.length) return;
        event.preventDefault();
        onAnswer({ kind: 'choice', index });
      } else if (needsContinue && event.key === 'Enter' &&
          (event.target === nextButtonRef.current || (event.target instanceof Element && !event.target.closest('button, a')))) {
        event.preventDefault();
        onAdvance();
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [mode, feedback, needsContinue, prompt, onAnswer, onAdvance, nextButtonRef]);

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
            {Array.from({ length: guessesPerLevel }, (_, index) => (
              <i key={index} className={index < progress ? 'filled' : ''} />
            ))}
          </div>
        </div>
      ) : <p className="level-progress">Max level · Keep your streak going</p>}
      <div className="character-board" tabIndex={-1} id="round-focus" ref={boardRef}
        aria-label={glyphs.join(' ')}>
        <i className="corner tl" /><i className="corner tr" /><i className="corner bl" /><i className="corner br" />
        <span className="script-label">{level} kana</span>
        <span className={level > 1 ? 'character sequence' : glyphs[0].length > 1 ? 'character combination' : 'character'} lang="ja">
          {glyphs.map((glyph, index) => <span key={index}>{glyph}</span>)}
        </span>
      </div>
      <h3 className={`prompt ${feedback ? (correct ? 'positive' : 'correction') : ''}`}>
        {feedback && <Icon name={correct ? 'check' : 'deck'} size={17} />}
        {feedback ? (correct ? message : correction) : mode === 'typing' ? 'Type the reading' : 'Which reading matches?'}
      </h3>
      {mode === 'typing' ? (
        <TypedAnswer prompt={prompt} choice={answer?.kind === 'typing' ? answer.text : feedback ? null : undefined}
          correct={correct} inputRef={inputRef} onAnswer={text => onAnswer({ kind: 'typing', text })} />
      ) : (
        <div className={`answers ${level > 3 ? 'long-answers' : ''}`}>
          {prompt.options.map((option, index) => {
            const optionReading = readingFor(option);
            let status = '';
            if (feedback) {
              status = optionReading === reading ? 'right' : answer?.kind === 'choice' && answer.index === index ? 'wrong' : 'quiet';
            }
            return (
              <button key={optionReading} className={`answer ${status}`} data-answer={index} disabled={!!feedback}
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
          <span className="key-tip">
            <Icon name="keyboard" size={17} /> {needsContinue ? (nextLevel < level ? `Back to level ${nextLevel}` : 'Enter to continue')
              : mode === 'typing' ? 'Enter to check' : `Use keys 1–${prompt.options.length} to answer`}
          </span>
          {needsContinue ? (
            <button className="next-btn" data-action="next" ref={nextButtonRef} onClick={onAdvance}>
              Next prompt <Icon name="arrow" size={15} />
            </button>
          ) : (
            <button className="skip-btn" data-action="skip" onClick={() => onAnswer({ kind: 'skip' })}>
              Skip <Icon name="skip" size={14} />
            </button>
          )}
        </>}
      </div>
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {feedback ? (correct ? message : `${correction} Next level ${nextLevel}.`) : ''}
      </div>
    </section>
  );
}
