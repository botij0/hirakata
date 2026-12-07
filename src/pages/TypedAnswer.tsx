import { useState } from 'react';
import type { RefObject } from 'react';
import type { Answer, Question } from '../game';

interface TypedAnswerProps {
  question: Question;
  choice: Answer | undefined;
  correct: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  onAnswer: (choice: Answer) => void;
}

export function TypedAnswer({ question, choice, correct, inputRef, onAnswer }: TypedAnswerProps) {
  const [draft, setDraft] = useState<{ question: Question; text: string }>();
  const answered = choice !== undefined;
  const text = draft?.question === question ? draft.text : '';
  const reading = text.trim().toLowerCase();
  const status = !answered || choice === null ? '' : correct ? 'right' : 'wrong';

  return (
    <form className={`typed-answer ${status}`} onSubmit={event => {
      event.preventDefault();
      if (!answered && reading) onAnswer(reading);
    }}>
      <input ref={inputRef} type="text" aria-label="Romaji answer" placeholder="Type the romaji"
        value={answered ? choice ?? '' : text} readOnly={answered} maxLength={24}
        autoComplete="off" autoCapitalize="none" spellCheck={false} enterKeyHint="go"
        onChange={event => setDraft({ question, text: event.currentTarget.value })}
        onKeyDown={event => {
          if (event.key === 'Enter' && (event.repeat || event.nativeEvent.isComposing)) event.preventDefault();
        }} />
      <button className="primary-btn" type="submit" disabled={answered || !reading}>Check answer</button>
    </form>
  );
}
