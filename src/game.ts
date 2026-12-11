import { basicGroups, getGlyph, getKana, normalizeGroups, scripts, selectedKana } from './kana';
import type { Deck, Group, GroupSelection, Script } from './kana';
import { starterBoards } from './shop';
import type { BoardCollection } from './shop';

export const guessesPerLevel = 10;
export const maxLevel = 10;
const choiceOptionCount = 4;
const maxSavedRuns = 50;

export const practiceModes = [
  { id: 'choice', label: 'Multiple choice' },
  { id: 'typing', label: 'Type answer' },
] as const;
export type PracticeMode = (typeof practiceModes)[number]['id'];

export function isPracticeMode(value: unknown): value is PracticeMode {
  return practiceModes.some(mode => mode.id === value);
}

export interface Card {
  kanaId: string;
  script: Script;
}

export type Sequence = readonly [Card, ...Card[]];

export interface Prompt {
  cards: Sequence;
  options: Sequence[];
}

export type Answer = { kind: 'choice'; index: number } | { kind: 'typing'; text: string } | { kind: 'skip' };

interface Feedback {
  answer: Answer;
  correct: boolean;
  nextLevel: number;
}

export interface Run {
  deck: Deck;
  groups: GroupSelection;
  mode: PracticeMode;
  prompt: Prompt;
  streak: number;
  answered: number;
  correct: number;
  feedback?: Feedback;
}

interface Stats {
  answered: number;
  correct: number;
  bestStreak: number;
  bestLevel: number;
  characters: Record<string, number>;
}

interface RoundResult {
  deck: Deck;
  total: number;
  correct: number;
  date: number;
}

type RunKey = `${Deck}:${PracticeMode}:${string}`;

export interface PracticeSelection {
  deck: Deck;
  groups: readonly Group[];
  mode: PracticeMode;
}

export interface Game {
  version: 2;
  boards: BoardCollection;
  sound: boolean;
  run: Run;
  stats: Stats;
  history: RoundResult[];
  savedRuns?: Partial<Record<RunKey, Run>>;
  paused?: { deck: Deck; mode: PracticeMode };
}

type RunSettings = Pick<Run, 'deck' | 'mode' | 'groups'>;

function randomIndex(length: number): number {
  return Math.floor(Math.random() * length);
}

function shuffled<T>(items: readonly T[], limit = items.length): T[] {
  const values = [...items];
  const count = Math.min(limit, values.length);
  for (let i = 0; i < count; i++) {
    const j = i + randomIndex(values.length - i);
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values.slice(0, count);
}

export function readingFor(cards: Sequence): string {
  return cards.map(card => getKana(card.kanaId).romaji).join(' ');
}

export function isCorrectAnswer(prompt: Prompt, attempt: Answer): boolean {
  if (attempt.kind === 'skip') return false;
  if (attempt.kind === 'choice') {
    const option = prompt.options[attempt.index];
    return option !== undefined && readingFor(option) === readingFor(prompt.cards);
  }

  const text = attempt.text.toLowerCase().replace(/[\s'’]+/g, '');
  // Track the possible offsets so aliases work anywhere in a longer sequence.
  let offsets = new Set([0]);
  for (const card of prompt.cards) {
    const { romaji, alternate } = getKana(card.kanaId);
    const next = new Set<number>();
    for (const offset of offsets) {
      if (text.startsWith(romaji, offset)) next.add(offset + romaji.length);
      if (alternate && text.startsWith(alternate, offset)) next.add(offset + alternate.length);
    }
    if (next.size === 0) return false;
    offsets = next;
  }
  return offsets.has(text.length);
}

function buildChoiceOptions(cards: Sequence, pool: readonly Card[]): Sequence[] {
  const options = new Map<string, Sequence>([[readingFor(cards), cards]]);
  const byScript: Record<Script, { card: Card; romaji: string }[]> = {
    hiragana: [],
    katakana: [],
  };
  for (const card of pool) {
    byScript[card.script].push({ card, romaji: getKana(card.kanaId).romaji });
  }

  // Mutate one position per distractor so options stay close to the prompt.
  const sampleSize = choiceOptionCount * 2;
  const alternatives = shuffled(cards.map((card, position) => {
    const currentRomaji = getKana(card.kanaId).romaji;
    const replacements = shuffled(
      byScript[card.script].filter(entry => entry.romaji !== currentRomaji),
      sampleSize,
    );
    return { position, replacements };
  }));

  const maxAttempts = Math.max(0, ...alternatives.map(entry => entry.replacements.length));
  for (let index = 0; index < maxAttempts && options.size < choiceOptionCount; index++) {
    for (const { position, replacements } of alternatives) {
      const replacement = replacements[index];
      if (!replacement) continue;
      const candidate: [Card, ...Card[]] = [...cards];
      candidate[position] = replacement.card;
      const reading = readingFor(candidate);
      if (!options.has(reading)) {
        options.set(reading, candidate);
        if (options.size === choiceOptionCount) break;
      }
    }
  }

  return shuffled([...options.values()]);
}

function createPrompt({ deck, mode, groups }: RunSettings, level: number, previous?: Sequence): Prompt {
  const kana = selectedKana(groups);
  const deckScripts = deck === 'mixed' ? scripts : [deck];
  const pool = deckScripts.flatMap(script =>
    kana.filter(item => item[script]).map<Card>(item => ({ kanaId: item.id, script })),
  );
  const firstPool = level === 1 && previous
    ? pool.filter(card => card.kanaId !== previous[0].kanaId || card.script !== previous[0].script)
    : pool;
  const [first, ...rest] = Array.from({ length: level }, (_, index) => {
    const candidates = index === 0 && firstPool.length ? firstPool : pool;
    return candidates[randomIndex(candidates.length)];
  });
  const cards: Sequence = [first, ...rest];
  if (mode === 'typing') return { cards, options: [] };
  return { cards, options: buildChoiceOptions(cards, pool) };
}

export function newRun(settings: RunSettings): Run {
  return { ...settings, prompt: createPrompt(settings, 1), streak: 0, answered: 0, correct: 0 };
}

export function createGame(): Game {
  return {
    version: 2,
    boards: starterBoards(),
    sound: true,
    run: newRun({ deck: 'hiragana', mode: 'choice', groups: basicGroups }),
    stats: { answered: 0, correct: 0, bestStreak: 0, bestLevel: 1, characters: {} },
    history: [],
  };
}

export function getPracticeSelection(game: Game): PracticeSelection {
  return {
    deck: game.paused?.deck ?? game.run.deck,
    groups: game.paused ? [] : game.run.groups,
    mode: game.paused?.mode ?? game.run.mode,
  };
}

export function runKey({ deck, mode, groups }: RunSettings): RunKey {
  return `${deck}:${mode}:${groups.join(',')}`;
}

export function selectPractice(game: Game, { deck, groups, mode }: PracticeSelection): Game {
  const validGroups = normalizeGroups(deck, groups);
  if (!validGroups) return { ...game, paused: { deck, mode } };
  const settings: RunSettings = { deck, mode, groups: validGroups };
  const { paused, run, ...gameData } = game;
  const currentKey = runKey(run);
  const nextKey = runKey(settings);
  if (currentKey === nextKey) return paused ? { ...gameData, run } : game;

  const savedRuns = { ...game.savedRuns };
  const nextRun = savedRuns[nextKey] ?? newRun(settings);
  delete savedRuns[nextKey];
  if (run.answered > 0) savedRuns[currentKey] = run;
  return { ...gameData, run: nextRun, savedRuns: Object.fromEntries(Object.entries(savedRuns).slice(-maxSavedRuns)) };
}

export function answer(game: Game, attempt: Answer): Game {
  const { run, stats } = game;
  if (game.paused || run.feedback) return game;

  const correct = isCorrectAnswer(run.prompt, attempt);
  const streak = correct ? run.streak + 1 : 0;
  const level = run.prompt.cards.length;
  const nextLevel = correct
    ? Math.min(maxLevel, level + (streak % guessesPerLevel === 0 ? 1 : 0))
    : Math.max(1, level - 1);
  const characters = { ...stats.characters };
  for (const card of run.prompt.cards) {
    const glyph = getGlyph(card);
    characters[glyph] = (characters[glyph] ?? 0) + 1;
  }
  const hit = correct ? 1 : 0;
  return {
    ...game,
    run: {
      ...run,
      streak,
      answered: run.answered + 1,
      correct: run.correct + hit,
      feedback: { answer: attempt, correct, nextLevel },
    },
    stats: {
      ...stats,
      characters,
      answered: stats.answered + 1,
      correct: stats.correct + hit,
      bestStreak: Math.max(stats.bestStreak, streak),
      bestLevel: Math.max(stats.bestLevel, nextLevel),
    },
  };
}

export function advance(game: Game): Game {
  const { run } = game;
  if (game.paused || !run.feedback) return game;
  const { feedback, ...active } = run;
  return { ...game, run: { ...active, prompt: createPrompt(active, feedback.nextLevel, run.prompt.cards) } };
}
