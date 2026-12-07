import { useState } from 'react';
import type { RefObject } from 'react';
import type { Prompt } from '../game';

interface TypedAnswerProps {
  prompt: Prompt;
  choice: string | null | undefined;
  correct: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  onAnswer: (text: string) => void;
}

export function TypedAnswer({ prompt, choice, correct, inputRef, onAnswer }: TypedAnswerProps) {
  const [draft, setDraft] = useState<{ prompt: Prompt; text: string }>();
  const answered = choice !== undefined;
  const text = draft?.prompt === prompt ? draft.text : '';
  const reading = text.trim().toLowerCase();
  const status = !answered || choice === null ? '' : correct ? 'right' : 'wrong';

  return (
    <form className={`typed-answer ${status}`} onSubmit={event => {
      event.preventDefault();
      if (!answered && reading) onAnswer(reading);
    }}>
      <input ref={inputRef} type="text" aria-label="Romaji answer" placeholder="Type the romaji"
        value={answered ? choice ?? '' : text} readOnly={answered} maxLength={80}
        autoComplete="off" autoCapitalize="none" spellCheck={false} enterKeyHint="go"
        onChange={event => setDraft({ prompt, text: event.currentTarget.value })}
        onKeyDown={event => {
          if (event.key === 'Enter' && (event.repeat || event.nativeEvent.isComposing)) event.preventDefault();
        }} />
      <button className="primary-btn" type="submit" disabled={answered || !reading}>Check answer</button>
    </form>
  );
}
