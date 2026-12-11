import { createGame, isCorrectAnswer, isPracticeMode, maxLevel, newRun, readingFor, runKey } from './game';
import type { Answer, Card, Game, Prompt, Run, Sequence } from './game';
import {
  allGroups, basicGroups, byKanaId, groupsForDeck, isDeck, isGroup, normalizeGroups, scripts, selectedKana,
} from './kana';
import type { GroupSelection } from './kana';
import { boards, earnedXp, ownsBoard, starterBoards } from './shop';

const storageKey = 'kana-arcade-v2';
const legacyStorageKey = 'kana-arcade-v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isLevel(value: unknown): value is number {
  return isCount(value) && value >= 1 && value <= maxLevel;
}

function isCard(value: unknown): value is Card {
  if (!isRecord(value) || typeof value.kanaId !== 'string') return false;
  const kana = byKanaId.get(value.kanaId);
  if (!kana) return false;
  return scripts.some(script => script === value.script && Boolean(kana[script]));
}

function isSequence(value: unknown): value is Sequence {
  return Array.isArray(value) && isLevel(value.length) && value.every(isCard);
}

function isPrompt(value: unknown): value is Prompt {
  return isRecord(value) && isSequence(value.cards) && Array.isArray(value.options)
    && value.options.length <= 4 && value.options.every(isSequence);
}

function isGroupSelection(value: unknown): value is GroupSelection {
  if (!Array.isArray(value) || value.length === 0 || !value.every(isGroup)) return false;
  const selected = new Set(value);
  return value.join(',') === allGroups.filter(group => selected.has(group)).join(',');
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
  const available = new Set(groupsForDeck(deck));
  const kanaIds = new Set(selectedKana(groups).map(kana => kana.id));
  if (!groups.every(group => available.has(group))
    || ![prompt.cards, ...prompt.options].every(cards => cards.length === prompt.cards.length
      && cards.every(card => (deck === 'mixed' || deck === card.script) && kanaIds.has(card.kanaId)))) return false;

  if (mode === 'typing') {
    if (prompt.options.length !== 0) return false;
  } else {
    const optionReadings = new Set(prompt.options.map(readingFor));
    if (prompt.options.length < 2
      || optionReadings.size !== prompt.options.length
      || !optionReadings.has(readingFor(prompt.cards))) return false;
  }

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
      && Object.entries(value.savedRuns).every(([runId, run]) => isRun(run) && runKey(run) === runId)));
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
  const groups = normalizeGroups(deck, selection) ?? basicGroups;
  return {
    version: 2,
    sound,
    history,
    boards: starterBoards(),
    run: newRun({ deck, mode, groups }),
    stats: {
      answered: stats.answered,
      correct: stats.correct,
      characters: stats.characters,
      bestStreak: stats.bestStreak,
      bestLevel: 1,
    },
    paused: isDeck(pausedDeck) ? { deck: pausedDeck, mode: isPracticeMode(pausedMode) ? pausedMode : mode } : undefined,
  };
}

function decodeGame(saved: string | null): Game {
  try {
    if (saved !== null) {
      const state: unknown = JSON.parse(saved);
      if (isPracticeSave(state)) return { ...state, boards: readBoards(state.boards, earnedXp(state.stats)) };
    }
    const legacy = localStorage.getItem(legacyStorageKey);
    if (legacy !== null) {
      const migrated = migrateGame(JSON.parse(legacy));
      if (migrated) return migrated;
    }
  } catch { /* Storage can be unavailable or contain invalid JSON. */ }
  return createGame();
}

let cached: Game | undefined;
let lastSave: string | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  for (const listener of listeners) listener();
}

function onStorage(event: StorageEvent) {
  if (event.key === storageKey || event.key === null) notifyListeners();
}

export function loadGame(): Game {
  let saved = null;
  try { saved = localStorage.getItem(storageKey); } catch { /* Keep the in-memory game. */ }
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
  if (listeners.size === 0) window.addEventListener('storage', onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener('storage', onStorage);
  };
}

export function updateGame(update: (current: Game) => Game): void {
  function commit() {
    const previous = cached;
    const current = loadGame();
    const next = update(current);
    if (next === previous && lastSave !== null) return;
    const saved = JSON.stringify(next);
    if (saved !== lastSave) {
      try {
        localStorage.setItem(storageKey, saved);
        lastSave = saved;
      } catch { /* Practice also works in memory. */ }
    }
    cached = next;
    notifyListeners();
  }
  // Read the latest balance and commit the purchase under the same cross-tab lock.
  if (!navigator.locks) return commit();
  void navigator.locks.request(storageKey, commit).catch((error: unknown) => {
    if (error instanceof DOMException && error.name === 'SecurityError') commit();
    else throw error;
  });
}
