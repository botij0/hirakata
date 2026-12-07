import { useLayoutEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icons.jsx';
import { chart, decks, kana } from '../kana.js';

const scripts = ['hiragana', 'katakana'];

function CharacterDialog({ item, script, onClose, onPractice }) {
  const dialogRef = useRef(null);
  useLayoutEffect(() => {
    if (item && !dialogRef.current.open) dialogRef.current.showModal();
  }, [item]);

  function handleBackdropClick(event) {
    if (event.target !== event.currentTarget) return;
    const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      dialogRef.current.close();
    }
  }

  function practice() {
    dialogRef.current.close();
    onPractice(script);
  }

  return (
    <dialog id="dialog" ref={dialogRef} aria-labelledby="modal-title" onClose={onClose} onClick={handleBackdropClick}>
      {item && (
        <>
          <button className="dialog-close" data-action="close" aria-label="Close character details"
            onClick={() => dialogRef.current.close()}>
            <Icon name="close" />
          </button>
          <h2 id="modal-title">The sound "{item.romaji}"</h2>
          <div className="pair">
            {scripts.map(s => (
              <div key={s}><span lang="ja">{item[s]}</span><strong>{decks[s].name}</strong></div>
            ))}
          </div>
          <button className="primary-btn" data-practice-script={script} onClick={practice}>
            <Icon name="gamepad" size={18} /> Practice {decks[script].name}
          </button>
        </>
      )}
    </dialog>
  );
}

export function KanaChart({ script, onScriptChange, onPractice }) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const term = query.trim().toLowerCase();
  const tiles = term
    ? kana.filter(item => item.romaji.includes(term) || item.hiragana.includes(term) || item.katakana.includes(term))
    : chart.flat();

  return (
    <section className="panel chart-panel">
      <div className="chart-toolbar">
        <div className="switcher" role="group" aria-label="Chart script">
          {scripts.map(s => (
            <button key={s} data-chart={s} aria-pressed={script === s} onClick={() => onScriptChange(s)}>{decks[s].name}</button>
          ))}
        </div>
        <label className="chart-search">
          <Icon name="search" size={17} />
          <input type="search" id="search" aria-label="Search kana or romaji" placeholder="Search kana or romaji"
            value={query} onChange={event => setQuery(event.target.value)} />
        </label>
      </div>
      <div id="chart-grid" className="chart-grid">
        {tiles.map((item, index) => item ? (
          <button key={item.romaji} className="kana-tile" data-kana={item.romaji} onClick={() => setSelected(item)}
            aria-label={`${item[script]}, ${item.romaji}, show both scripts`}>
            <span lang="ja">{item[script]}</span><small>{item.romaji}</small>
          </button>
        ) : <span key={index} className="empty-tile" aria-hidden="true" />)}
        {tiles.length === 0 && <p className="empty-search">No matches. Try a kana or a sound like "shi".</p>}
      </div>
      <CharacterDialog item={selected} script={script} onClose={() => setSelected(null)} onPractice={onPractice} />
    </section>
  );
}
