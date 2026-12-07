import { bySound, decks, kana } from './kana.js';

const key = 'kana-arcade-v1';
export const xpPerHit = 10;

function shuffled(items) {
  const values = [...items];
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

function makeQuestion({ romaji, script }) {
  const distractors = shuffled(kana.filter(k => k.romaji !== romaji)).slice(0, 3);
  return { romaji, script, options: shuffled([romaji, ...distractors.map(k => k.romaji)]) };
}

export function newRound(deck, review = null, first = false) {
  let selection = review;
  if (!selection && deck === 'mixed') {
    const scripts = shuffled([...Array(5).fill('hiragana'), ...Array(5).fill('katakana')]);
    selection = shuffled(kana).slice(0, 10).map(({ romaji }, i) => ({ romaji, script: scripts[i] }));
  } else if (!selection) {
    const sounds = first ? [kana[0], ...shuffled(kana.slice(1))] : shuffled(kana);
    selection = sounds.slice(0, 10).map(({ romaji }) => ({ romaji, script: deck }));
  }
  return { deck, questions: selection.map(makeQuestion), answers: [], index: 0, complete: false };
}

export function loadGame() {
  try {
    const state = JSON.parse(localStorage.getItem(key));
    if (state?.version === 1 && Object.hasOwn(decks, state.round.deck) && state.round.questions.length &&
      state.round.questions.every(q => bySound.has(q.romaji) && ['hiragana','katakana'].includes(q.script) && q.options.includes(q.romaji)) &&
      state.round.index >= 0 && state.round.index < state.round.questions.length &&
      Array.isArray(state.round.answers) && state.stats && Array.isArray(state.history)) return state;
  } catch { /* Storage can be unavailable in private windows. */ }
  return { version: 1, sound: true, round: newRound('hiragana', null, true),
    stats: { answered: 0, correct: 0, bestStreak: 0, rounds: 0, characters: {} }, history: [] };
}

export function saveGame(game) {
  try { localStorage.setItem(key, JSON.stringify(game)); } catch { /* Practice also works in memory. */ }
}

export function roundStats(round) {
  let streak = 0, correct = 0, best = 0;
  round.answers.forEach((value, i) => {
    if (value === round.questions[i].romaji) { correct++; streak++; }
    else streak = 0;
    best = Math.max(best, streak);
  });
  return { streak, correct, best };
}

export function selectDeck(game, deck) {
  if (game.round.deck === deck) return game;
  const savedRounds = { ...game.savedRounds, [game.round.deck]: game.round };
  const round = savedRounds[deck] ?? newRound(deck);
  delete savedRounds[deck];
  return { ...game, round, savedRounds };
}

export function answer(game, choice) {
  const { round, stats } = game;
  if (round.complete || round.answers.length > round.index) return game;

  const question = round.questions[round.index];
  const glyph = bySound.get(question.romaji)[question.script];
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

export function advance(game) {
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
