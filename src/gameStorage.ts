import { createGame, isPracticeMode, roundGroups, roundKey } from './game';
import type { Game, Question, Round } from './game';
import { allGroups, byKanaId, deckIds, isGroup, scripts, selectedKana } from './kana';
import type { Deck, GroupSelection } from './kana';

const key = 'kana-arcade-v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isDeck(value: unknown): value is Deck {
  return deckIds.some(deck => deck === value);
}

function isKanaId(value: unknown): value is string {
  return typeof value === 'string' && byKanaId.has(value);
}

function isQuestion(value: unknown): value is Question {
  return isRecord(value) && isKanaId(value.romaji) && scripts.some(script => script === value.script)
    && Array.isArray(value.options) && value.options.length >= 3 && value.options.length <= 4
    && value.options.every(isKanaId) && new Set(value.options).size === value.options.length
    && value.options.includes(value.romaji);
}

function isGroupSelection(value: unknown): value is GroupSelection {
  return Array.isArray(value) && value.length > 0 && value.every(isGroup)
    && value.join(',') === allGroups.filter(group => value.includes(group)).join(',');
}

function isRound(value: unknown): value is Round {
  if (!isRecord(value) || !isDeck(value.deck) || !Array.isArray(value.questions)
    || (value.mode !== undefined && !isPracticeMode(value.mode))
    || (value.groups !== undefined && (!isGroupSelection(value.groups) || value.batch !== undefined))
    || (value.batch !== undefined && value.batch !== 'all' && !isGroup(value.batch))
    || !value.questions.every(isQuestion) || !isCount(value.index) || value.index >= value.questions.length
    || !Array.isArray(value.answers) || typeof value.complete !== 'boolean') return false;

  const { answers, batch, groups, complete, index, mode, questions } = value;
  const pool = selectedKana(roundGroups({ batch, groups }));
  if (!questions.every(question => pool.some(item => item.id === question.romaji && item[question.script]))) return false;
  return (answers.length === index || answers.length === index + 1)
    && (!complete || answers.length === questions.length)
    && answers.every((answer: unknown, i) => answer === null
      || (typeof answer === 'string' && (mode === 'typing' ? answer.trim().length > 0 : questions[i].options.includes(answer))));
}

function isStats(value: unknown): value is Game['stats'] {
  return isRecord(value) && isCount(value.answered) && isCount(value.correct)
    && isCount(value.bestStreak) && isCount(value.rounds)
    && isRecord(value.characters) && Object.values(value.characters).every(isCount);
}

function isRoundResult(value: unknown): value is Game['history'][number] {
  return isRecord(value) && isDeck(value.deck) && isCount(value.total)
    && isCount(value.correct) && isCount(value.date);
}

function isSavedRound([key, round]: [string, unknown]): boolean {
  return isRound(round) && roundKey(round.deck, roundGroups(round), round.mode) === key;
}

function isGame(value: unknown): value is Game {
  return isRecord(value) && value.version === 1 && typeof value.sound === 'boolean'
    && isRound(value.round) && isStats(value.stats)
    && (value.pausedDeck === undefined || isDeck(value.pausedDeck))
    && (value.pausedMode === undefined || (value.pausedDeck !== undefined && isPracticeMode(value.pausedMode)))
    && Array.isArray(value.history) && value.history.every(isRoundResult)
    && (value.savedRounds === undefined
      || (isRecord(value.savedRounds) && Object.entries(value.savedRounds).every(isSavedRound)));
}

export function loadGame(): Game {
  try {
    const saved = localStorage.getItem(key);
    if (saved !== null) {
      const state: unknown = JSON.parse(saved);
      if (isGame(state)) return state;
    }
  } catch { /* Storage can be unavailable or contain invalid JSON. */ }
  return createGame();
}

export function saveGame(game: Game): void {
  try { localStorage.setItem(key, JSON.stringify(game)); } catch { /* Practice also works in memory. */ }
}
