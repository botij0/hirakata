import { allGroups, getGlyph, scripts, selectedKana } from './kana';
import type { Deck, Group, GroupSelection, Kana, Script } from './kana';

export const xpPerHit = 10;
export const practiceModes = [
  { id: 'choice', label: 'Multiple choice' },
  { id: 'typing', label: 'Type answer' },
] as const;
export type PracticeMode = (typeof practiceModes)[number]['id'];

export function isPracticeMode(value: unknown): value is PracticeMode {
  return practiceModes.some(mode => mode.id === value);
}

type Card = { romaji: string; script: Script };
export type Answer = string | null;
export type Question = Card & { options: string[] };

interface RoundData {
  deck: Deck;
  mode?: PracticeMode;
  questions: Question[];
  answers: Answer[];
  index: number;
  complete: boolean;
}

export type Round = RoundData & (
  | { groups: GroupSelection; batch?: never }
  | { groups?: never; batch?: 'all' | Group }
);

interface Stats {
  answered: number;
  correct: number;
  bestStreak: number;
  rounds: number;
  characters: Record<string, number>;
}

interface RoundResult {
  deck: Deck;
  total: number;
  correct: number;
  date: number;
}

type RoundKey = Deck | `${Deck}:${string}`;
const maxSavedRounds = 50;

export interface Game {
  version: 1;
  sound: boolean;
  round: Round;
  stats: Stats;
  history: RoundResult[];
  savedRounds?: Partial<Record<RoundKey, Round>>;
  pausedDeck?: Deck;
  pausedMode?: PracticeMode;
}

function shuffled<T>(items: readonly T[]): T[] {
  const values = [...items];
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

function makeQuestion({ romaji, script }: Card, pool: Kana[]): Question {
  const distractors = shuffled(pool.filter(item => item.romaji !== romaji)).slice(0, 3);
  return { romaji, script, options: shuffled([romaji, ...distractors.map(item => item.romaji)]) };
}

interface RoundOptions {
  deck: Deck;
  mode?: PracticeMode;
  groups?: GroupSelection;
  review?: Card[];
  first?: boolean;
}

export function roundGroups({ groups, batch }: Pick<Round, 'groups' | 'batch'>): GroupSelection {
  if (groups) return groups;
  return batch && batch !== 'all' ? [batch] : allGroups;
}

export function newRound({ deck, mode = 'choice', groups = allGroups, review, first = false }: RoundOptions): Round {
  const pool = selectedKana(groups);
  const sounds = first ? [pool[0], ...shuffled(pool.slice(1))] : shuffled(pool);
  let selection: Card[];
  if (review) {
    selection = review;
  } else if (deck !== 'mixed') {
    selection = sounds.slice(0, 10).map(({ romaji }) => ({ romaji, script: deck }));
  } else {
    const mixedSounds = sounds.slice(0, 10);
    selection = shuffled(scripts.flatMap((script, i) => {
      const partition = i === 0 ? mixedSounds.slice(0, 5) : mixedSounds.slice(-5);
      return partition.map(({ romaji }) => ({ romaji, script }));
    }));
  }
  return {
    deck, mode, groups, questions: selection.map(card => makeQuestion(card, pool)),
    answers: [], index: 0, complete: false,
  };
}

export function createGame(): Game {
  return {
    version: 1,
    sound: true,
    round: newRound({ deck: 'hiragana', first: true }),
    stats: { answered: 0, correct: 0, bestStreak: 0, rounds: 0, characters: {} },
    history: [],
  };
}

export function roundStats(round: Round) {
  let streak = 0, correct = 0, best = 0;
  round.answers.forEach((value, i) => {
    if (value === round.questions[i].romaji) { correct++; streak++; }
    else streak = 0;
    best = Math.max(best, streak);
  });
  return { streak, correct, best };
}

export function roundKey(deck: Deck, groups: GroupSelection, mode: PracticeMode = 'choice'): RoundKey {
  const key: RoundKey = groups.length === allGroups.length ? deck : `${deck}:${groups.join(',')}`;
  return mode === 'typing' ? `${key}:typing` : key;
}

export function selectPractice(game: Game, { deck, groups, mode }: {
  deck: Deck;
  groups: readonly Group[];
  mode: PracticeMode;
}): Game {
  const [first, ...rest] = allGroups.filter(group => groups.includes(group));
  if (first === undefined) return { ...game, pausedDeck: deck, pausedMode: mode };
  const selection: GroupSelection = [first, ...rest];
  const { pausedDeck, pausedMode, round: currentRound, ...gameData } = game;
  const currentKey = roundKey(currentRound.deck, roundGroups(currentRound), currentRound.mode);
  const nextKey = roundKey(deck, selection, mode);
  if (currentKey === nextKey) {
    return pausedDeck || pausedMode ? { ...gameData, round: currentRound } : game;
  }

  const savedRounds = { ...game.savedRounds };
  const round = savedRounds[nextKey] ?? newRound({ deck, groups: selection, mode });
  delete savedRounds[nextKey];
  if (currentRound.answers.length > 0) savedRounds[currentKey] = currentRound;

  const recent = Object.fromEntries(Object.entries(savedRounds).slice(-maxSavedRounds));
  return { ...gameData, round, savedRounds: recent };
}

export function answer(game: Game, choice: Answer): Game {
  const { round, stats } = game;
  if (game.pausedDeck || round.complete || round.answers.length > round.index) return game;

  const question = round.questions[round.index];
  const glyph = getGlyph(question);
  const answeredRound = { ...round, answers: [...round.answers, choice] };
  return {
    ...game,
    round: answeredRound,
    stats: {
      ...stats,
      answered: stats.answered + 1,
      correct: stats.correct + Number(choice === question.romaji),
      bestStreak: Math.max(stats.bestStreak, roundStats(answeredRound).streak),
      characters: { ...stats.characters, [glyph]: (stats.characters[glyph] ?? 0) + 1 },
    },
  };
}

export function advance(game: Game): Game {
  const { round } = game;
  if (game.pausedDeck || round.complete || round.answers.length <= round.index) return game;
  if (round.index < round.questions.length - 1) {
    return { ...game, round: { ...round, index: round.index + 1 } };
  }

  const result = {
    deck: round.deck,
    total: round.questions.length,
    correct: roundStats(round).correct,
    date: Date.now(),
  };
  return {
    ...game,
    round: { ...round, complete: true },
    stats: { ...game.stats, rounds: game.stats.rounds + 1 },
    history: [result, ...game.history].slice(0, 20),
  };
}
