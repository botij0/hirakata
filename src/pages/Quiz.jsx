import { useEffect } from 'react';
import { PanelHeading } from '../components/ArcadeLayout.jsx';
import { Icon, Pixel } from '../components/Icons.jsx';
import { bySound, decks } from '../kana.js';

function AnswerButton({ option, index, solution, choice, answered, onAnswer }) {
  let status = '';
  if (answered) {
    status = 'quiet';
    if (option === solution) status = 'right';
    else if (option === choice) status = 'wrong';
  }
  return (
    <button className={`answer ${status}`} data-answer={index} disabled={answered} onClick={() => onAnswer(option)}>
      <kbd>{index + 1}</kbd><span>{option}</span>
      {status === 'right' && <Icon name="check" size={17} />}
      {status === 'wrong' && <Icon name="close" size={17} />}
    </button>
  );
}

export function Quiz({ round, boardRef, nextButtonRef, onAnswer, onAdvance }) {
  const question = round.questions[round.index];
  const glyph = bySound.get(question.romaji)[question.script];
  const scriptName = decks[question.script].name;
  const answered = round.answers.length > round.index;
  const choice = round.answers[round.index];
  const correct = choice === question.romaji;
  const feedback = correct ? 'Correct! You got it.' : `The sound is "${question.romaji}".`;
  const announcement = correct ? 'Correct! Ten XP.' : `${glyph} is ${question.romaji}.`;

  useEffect(() => {
    function handleKey(event) {
      if (event.repeat || event.isComposing || event.altKey || event.metaKey || event.ctrlKey) return;
      if (!answered && /^[1-4]$/.test(event.key)) {
        event.preventDefault();
        onAnswer(question.options[Number(event.key) - 1]);
      } else if (answered && event.key === 'Enter' &&
          (event.target === nextButtonRef.current || !event.target.closest('button, a'))) {
        event.preventDefault();
        onAdvance();
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [answered, question, onAnswer, onAdvance, nextButtonRef]);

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
        <span className="character" lang="ja">{glyph}</span>
      </div>
      <h3 className={`prompt ${answered ? (correct ? 'positive' : 'correction') : ''}`}>
        {answered && <Icon name={correct ? 'check' : 'deck'} size={17} />}
        {answered ? feedback : 'Which sound is this?'}
      </h3>
      <div className="answers">
        {question.options.map((option, i) => (
          <AnswerButton key={option} option={option} index={i} solution={question.romaji} choice={choice}
            answered={answered} onAnswer={onAnswer} />
        ))}
      </div>
      <div className="quiz-footer">
        <span className="key-tip">
          <Icon name="keyboard" size={17} /> {answered ? 'Enter to continue' : 'Use keys 1–4 to answer'}
        </span>
        {answered ? (
          <button className="next-btn" data-action="next" ref={nextButtonRef} onClick={onAdvance}>
            {round.index + 1 === round.questions.length ? 'See results' : 'Next character'} <Icon name="arrow" size={15} />
          </button>
        ) : (
          <button className="skip-btn" data-action="skip" onClick={() => onAnswer(null)}>Skip <Icon name="skip" size={14} /></button>
        )}
      </div>
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{answered ? announcement : ''}</div>
    </section>
  );
}
