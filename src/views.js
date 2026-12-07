import { bySound, chart, decks, kana } from './kana.js';
import { roundStats, xpPerHit } from './game.js';
import { icon, pixel } from './icons.js';

export function header(game, page) {
  const tabs = [['practice', 'Practice', 'gamepad'], ['chart', 'Kana chart', 'grid'], ['progress', 'Progress', 'stats']];
  return `<header class="topbar"><div class="topbar-inner">
    <a class="brand" href="#practice" aria-label="Kana Arcade home">${pixel('cat', 39)}<span>Kana Arcade</span></a>
    <nav aria-label="Main navigation">${tabs.map(([id, title, symbol]) =>
      `<a href="#${id}" ${page === id ? 'aria-current="page"' : ''}>${icon(symbol, 18)}${title}</a>`).join('')}</nav>
    <div class="player-tools"><button class="sound-btn" data-action="sound" aria-label="Sound effects" aria-pressed="${game.sound}" title="Sound effects ${game.sound ? 'on' : 'off'}">${icon(game.sound ? 'volume' : 'mute', 20)}</button>
    <span class="tool-divider"></span><span class="xp-badge" title="Experience earned from correct answers">${pixel('coin', 21)} ${game.stats.correct * xpPerHit} XP</span></div>
  </div></header>`;
}

export function hero(page) {
  const copy = {
    practice: ['Practice mode', 'Practice dojo', 'Match the kana to its sound, one round at a time.'],
    chart: ['Reference', 'Kana chart', 'Explore the 46 basic sounds in both scripts.'],
    progress: ['Player record', 'Your progress', 'Your rounds, streaks, and characters practiced.'],
  }[page];
  return `<section class="hero"><div class="hero-copy"><span class="mode">${icon(page === 'practice' ? 'gamepad' : page === 'chart' ? 'grid' : 'stats', 15)} ${copy[0]}</span>
  <h1>${copy[1]}</h1><p>${copy[2]}</p></div></section>`;
}

function panelHeading(symbol, name) {
  return `<h2 class="panel-heading">${symbol}<span>${name}</span></h2>`;
}

function practiceSet(game) {
  return `<section class="panel deck-panel">${panelHeading(icon('deck', 21), 'Practice deck')}
  <div class="deck-options" role="group" aria-label="Choose a practice deck">${Object.entries(decks).map(([id, deck]) =>
    `<button data-deck="${id}" class="deck-option ${id}" aria-pressed="${id === game.round.deck}">
      <span class="deck-symbol" lang="ja">${deck.symbol}</span>
      <span class="deck-details"><strong>${deck.name}</strong><small>${id === 'mixed' ? 'Both scripts' : deck.count + ' characters'}</small></span>
      <span class="radio">${id === game.round.deck ? icon('check', 12) : ''}</span>
    </button>`).join('')}</div></section>`;
}

function statsPanel(round) {
  const stats = roundStats(round);
  const items = [['target', 'Correct', stats.correct, 'mint'], ['flame', 'Streak', stats.streak, 'peach'], ['stats', 'Accuracy', round.answers.length ? Math.round(stats.correct * 100 / round.answers.length) + '%' : '—', 'lilac']];
  return `<section class="panel stats-panel">${panelHeading(icon('stats', 21), 'Session stats')}
    <div class="live-stats">${items.map(([symbol, name, value, color]) => `<div><span class="stat-name"><span class="stat-icon ${color}">${icon(symbol, 16)}</span>${name}</span><strong>${value}</strong></div>`).join('')}</div>
  </section>`;
}

function summary(round) {
  const { correct, best } = roundStats(round);
  const missed = round.questions.length - correct;
  return `<section class="panel summary"><div class="summary-icon">${pixel('cat', 77)}</div>
  <h2 tabindex="-1" id="round-focus">Round complete!</h2><p>You matched <strong>${correct} of ${round.questions.length}</strong> characters.</p>
  <div class="result-stats"><div>${pixel('coin', 26)}<b>+${correct * xpPerHit} XP</b></div><div>${icon('flame', 23)}<b>${best} best streak</b></div></div>
  <div class="summary-actions"><button class="primary-btn" data-action="again">${icon('restart', 17)} Play again</button>
  ${missed ? `<button class="secondary-btn" data-action="review">Review missed (${missed})</button>` : ''}</div></section>`;
}

function quiz(round) {
  const q = round.questions[round.index];
  const answered = round.answers.length > round.index;
  const choice = round.answers[round.index];
  const correct = choice === q.romaji;
  const current = round.index + 1;
  const feedback = !answered ? 'Which sound is this?' : correct ? 'Correct! You got it.' : `The sound is "${q.romaji}".`;
  return `<section class="panel quiz" aria-label="Recognition practice">
  <div class="quiz-head">${panelHeading(pixel('joystick', 32), 'Character match')}<span class="question-number">Question <b>${current}</b> / ${round.questions.length}</span></div>
  <div class="round-track" role="progressbar" aria-label="Round progress" aria-valuenow="${round.answers.length}" aria-valuemin="0" aria-valuemax="${round.questions.length}">${round.questions.map((_, i) => `<i class="${i < round.answers.length ? 'filled' : i === round.index ? 'current' : ''}"></i>`).join('')}</div>
  <div class="character-board" tabindex="-1" id="round-focus" aria-label="${decks[q.script].name} character ${bySound.get(q.romaji)[q.script]}">
    <i class="corner tl"></i><i class="corner tr"></i><i class="corner bl"></i><i class="corner br"></i>
    <span class="script-label">${decks[q.script].name}</span>
    <span class="character" lang="ja">${bySound.get(q.romaji)[q.script]}</span>
  </div>
  <h3 class="prompt ${answered ? (correct ? 'positive' : 'correction') : ''}">${answered ? icon(correct ? 'check' : 'deck', 17) : ''}${feedback}</h3>
  <div class="answers">${q.options.map((option, i) => {
    const status = !answered ? '' : option === q.romaji ? 'right' : option === choice ? 'wrong' : 'quiet';
    return `<button class="answer ${status}" data-answer="${i}" ${answered ? 'disabled' : ''}><kbd>${i + 1}</kbd><span>${option}</span>${status === 'right' || status === 'wrong' ? icon(status === 'right' ? 'check' : 'close', 17) : ''}</button>`;
  }).join('')}</div>
  <div class="quiz-footer"><span class="key-tip">${icon('keyboard', 17)} ${answered ? 'Enter to continue' : 'Use keys 1–4 to answer'}</span>
  ${answered ? `<button class="next-btn" data-action="next">${current === round.questions.length ? 'See results' : 'Next character'} ${icon('arrow', 15)}</button>` :
    `<button class="skip-btn" data-action="skip">Skip ${icon('skip', 14)}</button>`}</div></section>`;
}

export function practice(game) {
  return `<div class="practice-layout">${game.round.complete ? summary(game.round) : quiz(game.round)}
    <aside>${practiceSet(game)}${statsPanel(game.round)}</aside></div>`;
}

export function chartTiles(script, query) {
  const term = query.trim().toLowerCase();
  const matches = item => item.romaji.includes(term) || item.hiragana.includes(term) || item.katakana.includes(term);
  const tile = item => `<button class="kana-tile" data-kana="${item.romaji}" aria-label="${item[script]}, ${item.romaji}, show both scripts"><span lang="ja">${item[script]}</span><small>${item.romaji}</small></button>`;
  if (term) {
    const found = kana.filter(matches);
    return found.length ? found.map(tile).join('') : '<p class="empty-search">No matches. Try a kana or a sound like "shi".</p>';
  }
  return chart.flat().map(item => item ? tile(item) : '<span class="empty-tile" aria-hidden="true"></span>').join('');
}

export function chartView(script) {
  return `<section class="panel chart-panel"><div class="chart-toolbar">
    <div class="switcher" role="group" aria-label="Chart script">${['hiragana','katakana'].map(s => `<button data-chart="${s}" aria-pressed="${script === s}">${decks[s].name}</button>`).join('')}</div>
    <label class="chart-search">${icon('search',17)}<input type="search" id="search" aria-label="Search kana or romaji" placeholder="Search kana or romaji"></label>
  </div><div id="chart-grid" class="chart-grid">${chartTiles(script,'')}</div></section>`;
}

export function detail(romaji, script) {
  const item = bySound.get(romaji);
  return `<button class="dialog-close" data-action="close" aria-label="Close character details">${icon('close')}</button><h2 id="modal-title">The sound "${romaji}"</h2>
  <div class="pair">${['hiragana','katakana'].map(s => `<div><span lang="ja">${item[s]}</span><strong>${decks[s].name}</strong></div>`).join('')}</div>
  <button class="primary-btn" data-practice-script="${script}">${icon('gamepad', 18)} Practice ${decks[script].name}</button>`;
}

export function progress(game) {
  const { stats, history } = game;
  const metrics = [['coin','Total XP', stats.correct * xpPerHit], ['flame','Best streak', stats.bestStreak], ['trophy','Rounds finished',stats.rounds], ['grid','Kana practiced',Object.keys(stats.characters).length + ' / 92']];
  return `<div class="progress-view"><div class="metric-grid">${metrics.map(([symbol, label, value]) => `<div class="panel metric"><span>${symbol === 'coin' ? pixel('coin',22) : icon(symbol,21)} ${label}</span><strong>${value}</strong></div>`).join('')}</div>
  <section class="panel history-panel">${panelHeading(icon('gamepad'), 'Recent rounds')}${history.length ?
    `<ul class="history-list">${history.map(item => `<li><span class="history-deck"><span class="history-glyph" lang="ja">${decks[item.deck].symbol}</span><strong>${decks[item.deck].name}</strong></span><span>${new Date(item.date).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</span><b>${item.correct} / ${item.total}</b></li>`).join('')}</ul>` :
    `<div class="empty-state">${pixel('joystick',48)}<h3>Your first round starts in the dojo.</h3><p>Finish a round to see your score here.</p><a class="primary-btn" href="#practice">Go to practice</a></div>`}
  </section></div>`;
}
