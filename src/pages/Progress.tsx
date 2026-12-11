import { Link } from 'react-router';
import { PanelHeading } from '../components/ArcadeLayout';
import { Icon, Pixel } from '../components/Icons';
import type { IconName } from '../components/Icons';
import { earnedXp } from '../shop';
import type { Game } from '../game';
import { decks } from '../kana';

const shortDateFormatter = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });

export function Progress({ stats, history }: Pick<Game, 'stats' | 'history'>) {
  const metrics: [IconName | 'coin', string, number | string][] = [
    ['coin', 'Lifetime XP', earnedXp(stats)],
    ['flame', 'Best streak', stats.bestStreak],
    ['trophy', 'Best level', stats.bestLevel],
    ['grid', 'Kana practiced', `${Object.keys(stats.characters).length} / ${decks.mixed.count}`],
  ];
  return (
    <div className="progress-view">
      <div className="metric-grid">
        {metrics.map(([symbol, label, value]) => (
          <div className="panel metric" key={label}>
            <span>
              {symbol === 'coin' ? <Pixel name="coin" size={22} /> : <Icon name={symbol} size={21} />} {label}
            </span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <section className="panel history-panel">
        {history.length > 0 ? (
          <>
            <PanelHeading icon={<Icon name="gamepad" />}>Past rounds</PanelHeading>
            <ul className="history-list">
              {history.map((item, index) => (
                <li key={`${item.date}-${index}`}>
                  <span className="history-deck">
                    <span className="history-glyph" lang="ja">{decks[item.deck].symbol}</span>
                    <strong>{decks[item.deck].name}</strong>
                  </span>
                  <span>{shortDateFormatter.format(item.date)}</span>
                  <b>{item.correct} / {item.total}</b>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="empty-state">
            <Pixel name="joystick" size={48} />
            <h3>{stats.answered ? 'Keep your streak going' : 'Your first guess starts in the dojo'}</h3>
            <Link className="primary-btn" to="/practice">Go to practice</Link>
          </div>
        )}
      </section>
    </div>
  );
}
