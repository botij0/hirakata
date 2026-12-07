import { batches, getGlyph, kana, scripts } from './kana';
import type { Batch, Deck, Kana, Script } from './kana';

export const xpPerHit = 10;

type Card = { romaji: string; script: Script };
export type Answer = string | null;
export type Question = Card & { options: string[] };

export interface Round {
  deck: Deck;
  batch?: Batch;
  questions: Question[];
  answers: Answer[];
  index: number;
  complete: boolean;
}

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

type RoundKey = Deck | `${Deck}:${Exclude<Batch, 'all'>}`;

export interface Game {
  version: 1;
  sound: boolean;
  round: Round;
  stats: Stats;
  history: RoundResult[];
  savedRounds?: Partial<Record<RoundKey, Round>>;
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
  if (distractors.length < 3) {
    const otherSounds = kana.filter(item => !pool.includes(item));
    distractors.push(...shuffled(otherSounds).slice(0, 3 - distractors.length));
  }
  return { romaji, script, options: shuffled([romaji, ...distractors.map(item => item.romaji)]) };
}

interface RoundOptions {
  deck: Deck;
  batch?: Batch;
  review?: Card[];
  first?: boolean;
}

export function newRound({ deck, batch = 'all', review, first = false }: RoundOptions): Round {
  const pool = batches[batch].kana;
  let selection: Card[];
  if (review) {
    selection = review;
  } else if (deck !== 'mixed') {
    const sounds = first ? [pool[0], ...shuffled(pool.slice(1))] : shuffled(pool);
    selection = sounds.slice(0, 10).map(({ romaji }) => ({ romaji, script: deck }));
  } else if (batch === 'all') {
    const mixedScripts = shuffled(scripts.flatMap(script => Array.from({ length: 5 }, () => script)));
    selection = shuffled(pool).slice(0, 10).map(({ romaji }, i) => ({ romaji, script: mixedScripts[i] }));
  } else {
    selection = shuffled(scripts.flatMap(script => pool.map(({ romaji }) => ({ romaji, script }))));
  }
  return {
    deck, batch, questions: selection.map(card => makeQuestion(card, pool)),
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

export function roundKey({ deck, batch = 'all' }: Pick<Round, 'deck' | 'batch'>): RoundKey {
  return batch === 'all' ? deck : `${deck}:${batch}`;
}

export function selectPractice(game: Game, { deck, batch }: { deck: Deck; batch: Batch }): Game {
  const currentKey = roundKey(game.round);
  const nextKey = roundKey({ deck, batch });
  if (currentKey === nextKey) return game;

  const savedRounds = { ...game.savedRounds, [currentKey]: game.round };
  const round = savedRounds[nextKey] ?? newRound({ deck, batch });
  delete savedRounds[nextKey];
  return { ...game, round, savedRounds };
}

export function answer(game: Game, choice: Answer): Game {
  const { round, stats } = game;
  if (round.complete || round.answers.length > round.index) return game;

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
  if (round.complete || round.answers.length <= round.index) return game;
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
