import { Icon } from '../components/Icons';
import { basicGroups, groups, groupsForDeck } from '../kana';
import type { Deck, Group } from '../kana';

interface PracticeGroupsProps {
  deck: Deck;
  selected: readonly Group[];
  onChange: (groups: readonly Group[]) => void;
}

export function PracticeGroups({ deck, selected, onChange }: PracticeGroupsProps) {
  const available = groupsForDeck(deck);
  const visible = groups.filter(group => available.includes(group.id));
  const script = deck === 'katakana' ? 'katakana' : 'hiragana';

  function toggle(group: Group) {
    onChange(selected.includes(group) ? selected.filter(id => id !== group) : [...selected, group]);
  }

  return (
    <section className="practice-groups" aria-labelledby="kana-groups-heading">
      <div className="groups-heading">
        <h3 id="kana-groups-heading">Kana groups</h3>
        <span aria-live="polite">{selected.length} of {available.length} selected</span>
      </div>
      {[
        { title: 'Basic', items: visible.filter(group => basicGroups.includes(group.id)) },
        { title: 'Additional sounds', items: visible.filter(group => !basicGroups.includes(group.id)) },
      ].map(({ title, items }) => (
        <div className="group-section" key={title}>
          <h4>{title}</h4>
          <div className="group-tiles">
            {items.map(group => (
              <button key={group.id} type="button" className="group-tile" aria-pressed={selected.includes(group.id)}
                aria-label={group.name} title={group.kana.map(item => item.romaji).join(', ')}
                onClick={() => toggle(group.id)}>
                <span className="group-mark"><Icon name="check" size={10} /></span>
                <span className="group-kana" lang="ja">{group.kana[0][script]}</span>
                <span className="group-label">{group.label}</span>
              </button>
            ))}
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
