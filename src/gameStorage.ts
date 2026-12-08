import { createGame, isCorrectAnswer, isPracticeMode, maxLevel, newRun, readingFor, runKey } from './game';
import type { Answer, Card, Game, Prompt, Run, Sequence } from './game';
import { allGroups, basicGroups, byKanaId, deckIds, groupsForDeck, isGroup, scripts, selectedKana } from './kana';
import type { Deck, GroupSelection } from './kana';
import { boards, earnedXp, ownsBoard, starterBoards } from './shop';

const key = 'kana-arcade-v2';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isLevel(value: unknown): value is number {
  return isCount(value) && value >= 1 && value <= maxLevel;
}

function isDeck(value: unknown): value is Deck {
  return deckIds.some(deck => deck === value);
}

function isCard(value: unknown): value is Card {
  if (!isRecord(value) || typeof value.kanaId !== 'string') return false;
  const kana = byKanaId.get(value.kanaId);
  return scripts.some(script => script === value.script && kana?.[script]);
}

function isSequence(value: unknown): value is Sequence {
  return Array.isArray(value) && isLevel(value.length) && value.every(isCard);
}

function isPrompt(value: unknown): value is Prompt {
  return isRecord(value) && isSequence(value.cards) && Array.isArray(value.options)
    && value.options.length <= 4 && value.options.every(isSequence);
}

function isGroupSelection(value: unknown): value is GroupSelection {
  return Array.isArray(value) && value.length > 0 && value.every(isGroup)
    && value.join(',') === allGroups.filter(group => value.includes(group)).join(',');
}

function isAnswer(value: unknown, run: Pick<Run, 'mode' | 'prompt'>): value is Answer {
  if (!isRecord(value)) return false;
  if (value.kind === 'skip') return true;
  if (value.kind === 'choice') {
    return run.mode === 'choice' && isCount(value.index) && value.index < run.prompt.options.length;
  }
  return value.kind === 'typing' && run.mode === 'typing' && typeof value.text === 'string' && value.text.trim().length > 0;
}

function isRun(value: unknown): value is Run {
  if (!isRecord(value) || !isDeck(value.deck) || !isGroupSelection(value.groups)
    || !isPracticeMode(value.mode) || !isPrompt(value.prompt)
    || !isCount(value.answered) || !isCount(value.correct) || !isCount(value.streak)
    || value.streak > value.correct || value.correct > value.answered) return false;

  const { deck, groups, mode, prompt, feedback } = value;
  const available = groupsForDeck(deck);
  const kanaIds = new Set(selectedKana(groups).map(kana => kana.id));
  if (!groups.every(group => available.includes(group))
    || ![prompt.cards, ...prompt.options].every(cards => cards.length === prompt.cards.length
      && cards.every(card => (deck === 'mixed' || deck === card.script) && kanaIds.has(card.kanaId)))) return false;
  if (mode === 'typing' ? prompt.options.length !== 0 : (
    prompt.options.length < 2 || new Set(prompt.options.map(readingFor)).size !== prompt.options.length
    || !prompt.options.some(option => readingFor(option) === readingFor(prompt.cards))
  )) return false;

  return feedback === undefined || (isRecord(feedback) && isLevel(feedback.nextLevel)
    && isAnswer(feedback.answer, { mode, prompt }) && feedback.correct === isCorrectAnswer(prompt, feedback.answer));
}

function hasStats(value: unknown): value is Omit<Game['stats'], 'bestLevel'> & Record<string, unknown> {
  return isRecord(value) && isCount(value.answered) && isCount(value.correct)
    && isCount(value.bestStreak) && isRecord(value.characters) && Object.values(value.characters).every(isCount);
}

function isRoundResult(value: unknown): value is Game['history'][number] {
  return isRecord(value) && isDeck(value.deck) && isCount(value.total)
    && isCount(value.correct) && isCount(value.date);
}

function isHistory(value: unknown): value is Game['history'] {
  return Array.isArray(value) && value.every(isRoundResult);
}

function isPracticeSave(value: unknown): value is Omit<Game, 'boards'> & { boards?: unknown } {
  return isRecord(value) && value.version === 2 && typeof value.sound === 'boolean'
    && isRun(value.run) && hasStats(value.stats) && isLevel(value.stats.bestLevel) && isHistory(value.history)
    && (value.paused === undefined || (isRecord(value.paused) && isDeck(value.paused.deck) && isPracticeMode(value.paused.mode)))
    && (value.savedRuns === undefined || (isRecord(value.savedRuns)
      && Object.entries(value.savedRuns).every(([key, run]) => isRun(run) && runKey(run) === key)));
}

function readBoards(value: unknown, earned: number): Game['boards'] {
  const collection = starterBoards();
  if (!isRecord(value) || !isRecord(value.purchases)) return collection;
  for (const { id } of boards) {
    if (id === 'classic') continue;
    const paid = value.purchases[id];
    if (isCount(paid) && paid > 0 && paid <= earned) {
      collection.purchases[id] = paid;
      earned -= paid;
    }
  }
  const equipped = boards.find(board => board.id === value.equipped);
  if (equipped && ownsBoard(collection, equipped.id)) collection.equipped = equipped.id;
  return collection;
}

function migrateGame(value: unknown): Game | undefined {
  if (!isRecord(value) || value.version !== 1 || typeof value.sound !== 'boolean'
    || !hasStats(value.stats) || !isHistory(value.history) || !isRecord(value.round)) return;

  const { sound, stats, history, round, pausedDeck, pausedMode } = value;
  const deck = isDeck(round.deck) ? round.deck : 'hiragana';
  const mode = isPracticeMode(round.mode) ? round.mode : 'choice';
  const selection = isGroupSelection(round.groups) ? round.groups
    : isGroup(round.batch) ? [round.batch] : basicGroups;
  const [first, ...rest] = groupsForDeck(deck).filter(group => selection.includes(group));
  return {
    version: 2, sound, history, boards: starterBoards(),
    run: newRun({ deck, mode, groups: first ? [first, ...rest] : basicGroups }),
    stats: { answered: stats.answered, correct: stats.correct, characters: stats.characters,
      bestStreak: stats.bestStreak, bestLevel: 1 },
    paused: isDeck(pausedDeck) ? { deck: pausedDeck, mode: isPracticeMode(pausedMode) ? pausedMode : mode } : undefined,
  };
}

function decodeGame(saved: string | null): Game {
  try {
    if (saved !== null) {
      const state: unknown = JSON.parse(saved);
      if (isPracticeSave(state)) return { ...state, boards: readBoards(state.boards, earnedXp(state.stats)) };
    }
    const legacy = localStorage.getItem('kana-arcade-v1');
    if (legacy !== null) {
      const migrated = migrateGame(JSON.parse(legacy));
      if (migrated) return migrated;
    }
  } catch { /* Storage can be unavailable or contain invalid JSON. */ }
  return createGame();
}

let cached: Game | undefined;
let lastSave: string | null;
const listeners = new Set<() => void>();

export function loadGame(): Game {
  let saved = null;
  try { saved = localStorage.getItem(key); } catch { /* Keep the in-memory game. */ }
  if (!cached || saved !== lastSave) {
    const next = decodeGame(saved);
    // Keep an unfinished typed answer when another tab only changes the board or sound.
    if (cached && JSON.stringify(cached.run) === JSON.stringify(next.run)) next.run = cached.run;
    cached = next;
    lastSave = saved;
  }
  return cached;
}

export function subscribeToGame(listener: () => void): () => void {
  function onStorage(event: StorageEvent) {
    if (event.key === key || event.key === null) listener();
  }
  listeners.add(listener);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function updateGame(update: (current: Game) => Game): void {
  function commit() {
    const next = update(loadGame());
    const saved = JSON.stringify(next);
    if (saved !== lastSave) {
      try {
        localStorage.setItem(key, saved);
        lastSave = saved;
      } catch { /* Practice also works in memory. */ }
    }
    cached = next;
    for (const listener of listeners) listener();
  }
  // Read the latest balance and commit the purchase under the same cross-tab lock.
  if (!navigator.locks) return commit();
  void navigator.locks.request(key, commit).catch((error: unknown) => {
    if (error instanceof DOMException && error.name === 'SecurityError') commit();
    else throw error;
  });
}
