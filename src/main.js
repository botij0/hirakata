import '@fontsource-variable/bricolage-grotesque/wght.css';
import '@fontsource-variable/dm-sans/wght.css';
import './style.css';
import { bySound, decks } from './kana.js';
import { advance, answer, loadGame, newRound, saveGame } from './game.js';
import { chartTiles, chartView, detail, header, hero, practice, progress } from './views.js';

const game = loadGame();
const app = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const announcement = document.querySelector('#announcement');
let chartScript = game.round.deck === 'katakana' ? 'katakana' : 'hiragana';
let audio;

function page() {
  const route = location.hash.slice(1);
  return ['chart','progress'].includes(route) ? route : 'practice';
}

function render() {
  const route = page();
  const view = route === 'practice' ? practice(game) : route === 'chart' ? chartView(chartScript) : progress(game);
  app.innerHTML = header(game, route) + `<main>${hero(route)}${view}</main>`;
}

function chime(correct) {
  if (!game.sound) return;
  try {
    audio ??= new AudioContext();
    audio.resume().catch(() => {});
    const tones = correct ? [523.25, 783.99] : [246.94, 196];
    tones.forEach((hz, i) => {
      const osc = audio.createOscillator(), gain = audio.createGain();
      const start = audio.currentTime + 0.085 * i;
      osc.type = 'triangle';
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.075, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.15);
      osc.connect(gain); gain.connect(audio.destination);
      osc.start(start); osc.stop(start + 0.16);
    });
  } catch { /* Audio availability varies by device. */ }
}

function chooseDeck(id) {
  if (!Object.hasOwn(decks, id) || game.round.deck === id) return;
  game.savedRounds ??= {};
  game.savedRounds[game.round.deck] = game.round;
  game.round = game.savedRounds[id] ?? newRound(id);
  delete game.savedRounds[id];
  saveGame(game);
}

function commitAnswer(value) {
  const round = game.round;
  if (round.complete || round.answers.length > round.index) return;
  const q = round.questions[round.index];
  answer(game, value);
  if (value !== null) chime(value === q.romaji);
  announcement.textContent = value === q.romaji ? 'Correct! Ten XP.' : `${bySound.get(q.romaji)[q.script]} is ${q.romaji}.`;
  render();
  document.querySelector('[data-action="next"]')?.focus({ preventScroll: true });
}

function next() {
  advance(game);
  render();
  document.querySelector('#round-focus')?.focus({ preventScroll: true });
}

function restart(review) {
  const { round } = game;
  const cards = review ? round.questions.filter((q, i) => q.romaji !== round.answers[i]) : null;
  game.round = newRound(round.deck, cards);
  saveGame(game);
  render();
  document.querySelector('#round-focus')?.focus({ preventScroll: true });
}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  const { action, deck, answer: index, chart, kana, practiceScript } = button.dataset;
  if (action === 'sound') {
    game.sound = !game.sound;
    saveGame(game);
    if (game.sound) chime(true);
    // Keep chart searches and practice focus intact when toggling audio.
    const temp = document.createElement('template');
    temp.innerHTML = header(game, page());
    button.replaceWith(temp.content.querySelector('.sound-btn'));
    document.querySelector('.sound-btn').focus({ preventScroll: true });
  } else if (deck) {
    chooseDeck(deck);
    render();
    document.querySelector(`[data-deck="${deck}"]`).focus({ preventScroll: true });
  } else if (index !== undefined) commitAnswer(game.round.questions[game.round.index].options[Number(index)]);
  else if (action === 'skip') commitAnswer(null);
  else if (action === 'next') next();
  else if (action === 'again' || action === 'review') restart(action === 'review');
  else if (chart) {
    chartScript = chart;
    const search = document.querySelector('#search').value;
    render();
    document.querySelector('#search').value = search;
    document.querySelector('#chart-grid').innerHTML = chartTiles(chartScript, search);
    document.querySelector(`[data-chart="${chart}"]`).focus({ preventScroll: true });
  } else if (kana) {
    dialog.innerHTML = detail(kana, chartScript);
    dialog.setAttribute('aria-labelledby', 'modal-title');
    dialog.showModal();
  } else if (action === 'close') dialog.close();
  else if (practiceScript) {
    dialog.close();
    chooseDeck(practiceScript);
    location.hash = 'practice';
  }
});

dialog.addEventListener('click', event => {
  if (event.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  }
});

document.addEventListener('input', event => {
  if (event.target.id === 'search') document.querySelector('#chart-grid').innerHTML = chartTiles(chartScript, event.target.value);
});

document.addEventListener('keydown', event => {
  if (page() !== 'practice' || dialog.open || game.round.complete || event.repeat || event.altKey || event.metaKey || event.ctrlKey) return;
  if (/^[1-4]$/.test(event.key)) {
    event.preventDefault();
    commitAnswer(game.round.questions[game.round.index].options[Number(event.key) - 1]);
  } else if (event.key === 'Enter' && game.round.answers.length > game.round.index &&
      (!event.target.closest('button, a') || event.target.closest('[data-action="next"]'))) {
    event.preventDefault();
    next();
  }
});

window.addEventListener('hashchange', () => {
  if (dialog.open) dialog.close();
  render();
  window.scrollTo(0, 0);
});

render();
saveGame(game);
