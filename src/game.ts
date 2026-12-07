import { getGlyph, kana, scripts } from './kana';
import type { Deck, Script } from './kana';

export const xpPerHit = 10;

type Card = { romaji: string; script: Script };
export type Answer = string | null;
export type Question = Card & { options: string[] };

export interface Round {
  deck: Deck;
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

export interface Game {
  version: 1;
  sound: boolean;
  round: Round;
  stats: Stats;
  history: RoundResult[];
  savedRounds?: Partial<Record<Deck, Round>>;
}

function shuffled<T>(items: readonly T[]): T[] {
  const values = [...items];
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

function makeQuestion({ romaji, script }: Card): Question {
  const distractors = shuffled(kana.filter(k => k.romaji !== romaji)).slice(0, 3);
  return { romaji, script, options: shuffled([romaji, ...distractors.map(k => k.romaji)]) };
}

export function newRound(deck: Deck, review: Card[] | null = null, first = false): Round {
  let selection: Card[];
  if (review) {
    selection = review;
  } else if (deck === 'mixed') {
    const mixedScripts = shuffled(scripts.flatMap(script => Array.from({ length: 5 }, () => script)));
    selection = shuffled(kana).slice(0, 10).map(({ romaji }, i) => ({ romaji, script: mixedScripts[i] }));
  } else {
    const sounds = first ? [kana[0], ...shuffled(kana.slice(1))] : shuffled(kana);
    selection = sounds.slice(0, 10).map(({ romaji }) => ({ romaji, script: deck }));
  }
  return { deck, questions: selection.map(makeQuestion), answers: [], index: 0, complete: false };
}

export function createGame(): Game {
  return {
    version: 1,
    sound: true,
    round: newRound('hiragana', null, true),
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

export function selectDeck(game: Game, deck: Deck): Game {
  if (game.round.deck === deck) return game;
  const savedRounds = { ...game.savedRounds, [game.round.deck]: game.round };
  const round = savedRounds[deck] ?? newRound(deck);
  delete savedRounds[deck];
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
