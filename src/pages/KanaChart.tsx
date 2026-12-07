import { useLayoutEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icons';
import type { MouseEvent } from 'react';
import { chart, decks, kana, scripts } from '../kana';
import type { Kana, Script } from '../kana';

interface KanaChartProps {
  script: Script;
  onScriptChange: (script: Script) => void;
  onPractice: (script: Script) => void;
}

interface CharacterDialogProps extends Pick<KanaChartProps, 'script' | 'onPractice'> {
  item: Kana | null;
  onClose: () => void;
}

function CharacterDialog({ item, script, onClose, onPractice }: CharacterDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (item && dialog && !dialog.open) dialog.showModal();
  }, [item]);

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return;
    const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      event.currentTarget.close();
    }
  }

  function practice() {
    dialogRef.current?.close();
    onPractice(script);
  }

  return (
    <dialog id="dialog" ref={dialogRef} aria-labelledby="modal-title" onClose={onClose} onClick={handleBackdropClick}>
      {item && (
        <>
          <button className="dialog-close" data-action="close" aria-label="Close character details"
            onClick={() => dialogRef.current?.close()}>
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

export function KanaChart({ script, onScriptChange, onPractice }: KanaChartProps) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Kana | null>(null);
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
