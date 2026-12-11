import { Icon } from '../components/Icons';
import { basicGroupSet, groups, groupsForDeck } from '../kana';
import type { Deck, Group } from '../kana';

interface PracticeGroupsProps {
  deck: Deck;
  selected: readonly Group[];
  onChange: (groups: readonly Group[]) => void;
}

export function PracticeGroups({ deck, selected, onChange }: PracticeGroupsProps) {
  const available = groupsForDeck(deck);
  const availableSet = new Set(available);
  const selectedSet = new Set(selected);
  const visible = groups.filter(group => availableSet.has(group.id));
  const script = deck === 'katakana' ? 'katakana' : 'hiragana';
  const sections = [
    { title: 'Basic', items: visible.filter(group => basicGroupSet.has(group.id)) },
    { title: 'Additional sounds', items: visible.filter(group => !basicGroupSet.has(group.id)) },
  ];

  function toggle(group: Group) {
    onChange(selectedSet.has(group) ? selected.filter(id => id !== group) : [...selected, group]);
  }

  return (
    <section className="practice-groups" aria-labelledby="kana-groups-heading">
      <div className="groups-heading">
        <h3 id="kana-groups-heading">Kana groups</h3>
        <span aria-live="polite">{selected.length} of {available.length} selected</span>
      </div>
      {sections.map(({ title, items }) => (
        <div className="group-section" key={title}>
          <h4>{title}</h4>
          <div className="group-tiles">
            {items.map(group => {
              const firstKana = group.kana[0];
              const sampleGlyph = firstKana[script] ?? firstKana.katakana;
              return (
                <button key={group.id} type="button" className="group-tile" aria-pressed={selectedSet.has(group.id)}
                  aria-label={group.name} title={group.romajiList} onClick={() => toggle(group.id)}>
                  <span className="group-mark"><Icon name="check" size={10} /></span>
                  <span className="group-kana" lang="ja">{sampleGlyph}</span>
                  <span className="group-label">{group.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <div className="group-actions">
        <button type="button" disabled={selected.length === available.length} onClick={() => onChange(available)}>
          Select all
        </button>
        <button type="button" disabled={selected.length === 0} onClick={() => onChange([])}>
          Deselect all
        </button>
      </div>
    </section>
  );
}
