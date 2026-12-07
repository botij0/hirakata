import { useEffect, useEffectEvent } from 'react';
import type { RefObject } from 'react';
import { PanelHeading } from '../components/ArcadeLayout';
import { Icon, Pixel } from '../components/Icons';
import { decks, getGlyph, getKana } from '../kana';
import { isCorrectAnswer } from '../game';
import type { Answer, Round } from '../game';
import { TypedAnswer } from './TypedAnswer';

const correctFeedbackMs = 600;

interface QuizProps {
  round: Round;
  boardRef: RefObject<HTMLDivElement | null>;
  nextButtonRef: RefObject<HTMLButtonElement | null>;
  inputRef: RefObject<HTMLInputElement | null>;
  onAnswer: (choice: Answer) => void;
  onAdvance: () => void;
}

interface AnswerButtonProps {
  option: string;
  index: number;
  solution: string;
  choice: Answer | undefined;
  answered: boolean;
  onAnswer: QuizProps['onAnswer'];
}

function AnswerButton({ option, index, solution, choice, answered, onAnswer }: AnswerButtonProps) {
  let status = '';
  if (answered) {
    status = 'quiet';
    if (option === solution) status = 'right';
    else if (option === choice) status = 'wrong';
  }
  return (
    <button className={`answer ${status}`} data-answer={index} disabled={answered} onClick={() => onAnswer(option)}>
      <kbd>{index + 1}</kbd><span>{getKana(option).romaji}</span>
      {status === 'right' && <Icon name="check" size={17} />}
      {status === 'wrong' && <Icon name="close" size={17} />}
    </button>
  );
}

export function Quiz({ round, boardRef, nextButtonRef, inputRef, onAnswer, onAdvance }: QuizProps) {
  const question = round.questions[round.index];
  const glyph = getGlyph(question);
  const scriptName = decks[question.script].name;
  const answered = round.answers.length > round.index;
  const choice = answered ? round.answers[round.index] : undefined;
  const correct = isCorrectAnswer(question, choice, round.mode);
  const reading = getKana(question.romaji).romaji;
  const typing = round.mode === 'typing';
  const needsContinue = answered && !correct;
  const lastQuestion = round.index === round.questions.length - 1;
  const feedback = correct ? 'Correct! You got it.' : `The sound is "${reading}".`;
  const announcement = correct ? 'Correct! Ten XP.' : `${glyph} is ${reading}.`;
  const autoAdvance = useEffectEvent(onAdvance);

  useEffect(() => {
    if (!correct) return;
    const timer = window.setTimeout(() => autoAdvance(), correctFeedbackMs);
    return () => window.clearTimeout(timer);
  }, [correct, question]);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.isComposing || event.altKey || event.metaKey || event.ctrlKey) return;
      if (!typing && !answered && /^[1-4]$/.test(event.key)) {
        const option = question.options[Number(event.key) - 1];
        if (option === undefined) return;
        event.preventDefault();
        onAnswer(option);
      } else if (needsContinue && event.key === 'Enter' &&
          (event.target === nextButtonRef.current || (event.target instanceof Element && !event.target.closest('button, a')))) {
        event.preventDefault();
        onAdvance();
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [typing, answered, needsContinue, question, onAnswer, onAdvance, nextButtonRef]);

  return (
    <section className="panel quiz" aria-label="Recognition practice">
      <div className="quiz-head">
        <PanelHeading icon={<Pixel name="joystick" size={32} />}>Character match</PanelHeading>
        <span className="question-number">Question <b>{round.index + 1}</b> / {round.questions.length}</span>
      </div>
      <div className="round-track" role="progressbar" aria-label="Round progress"
        aria-valuenow={round.answers.length} aria-valuemin={0} aria-valuemax={round.questions.length}>
        {round.questions.map((card, i) => (
          <i key={`${card.script}-${card.romaji}`}
            className={i < round.answers.length ? 'filled' : i === round.index ? 'current' : ''} />
        ))}
      </div>
      <div className="character-board" tabIndex={-1} id="round-focus" ref={boardRef}
        aria-label={`${scriptName} character ${glyph}`}>
        <i className="corner tl" /><i className="corner tr" /><i className="corner bl" /><i className="corner br" />
        <span className="script-label">{scriptName}</span>
        <span className={glyph.length > 1 ? 'character combination' : 'character'} lang="ja">{glyph}</span>
      </div>
      <h3 className={`prompt ${answered ? (correct ? 'positive' : 'correction') : ''}`}>
        {answered && <Icon name={correct ? 'check' : 'deck'} size={17} />}
        {answered ? feedback : typing ? 'Type the sound' : 'Which sound is this?'}
      </h3>
      {typing ? <TypedAnswer question={question} choice={choice} correct={correct} inputRef={inputRef} onAnswer={onAnswer} /> : (
        <div className="answers">
          {question.options.map((option, i) => (
            <AnswerButton key={option} option={option} index={i} solution={question.romaji} choice={choice}
              answered={answered} onAnswer={onAnswer} />
          ))}
        </div>
      )}
      <div className="quiz-footer">
        {correct ? (
          <span className="key-tip">{lastQuestion ? 'Showing results…' : 'Next character…'}</span>
        ) : (
          <>
            <span className="key-tip">
              <Icon name="keyboard" size={17} /> {needsContinue ? 'Enter to continue'
                : typing ? 'Enter to check' : `Use keys 1–${question.options.length} to answer`}
            </span>
            {needsContinue ? (
              <button className="next-btn" data-action="next" ref={nextButtonRef} onClick={onAdvance}>
                {lastQuestion ? 'See results' : 'Next character'} <Icon name="arrow" size={15} />
              </button>
            ) : (
              <button className="skip-btn" data-action="skip" onClick={() => onAnswer(null)}>Skip <Icon name="skip" size={14} /></button>
            )}
          </>
        )}
      </div>
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{answered ? announcement : ''}</div>
    </section>
  );
}
