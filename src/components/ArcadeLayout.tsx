import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router';
import { Icon, Pixel } from './Icons';
import type { IconName } from './Icons';
import { ThemeToggle } from './ThemeToggle';

const pages = {
  practice: {
    title: 'Practice', icon: 'gamepad', mode: 'Practice mode',
    heading: 'Practice dojo', description: 'Get ten right in a row to add another kana.',
  },
  chart: {
    title: 'Kana chart', icon: 'grid', mode: 'Reference',
    heading: 'Kana chart', description: 'Look up basic kana, marked sounds, and combinations.',
  },
  progress: {
    title: 'Progress', icon: 'stats', mode: 'Player record',
    heading: 'Your progress', description: 'Your best level, streaks, and characters practiced.',
  },
  shop: {
    title: 'Shop', icon: 'shop', mode: 'Player rewards',
    heading: 'Arcade shop', description: 'Spend XP on a new look for your practice board.',
  },
} satisfies Record<string, { title: string; icon: IconName; mode: string; heading: string; description: string }>;

type PageId = keyof typeof pages;
interface HeaderProps {
  sound: boolean;
  xp: number;
  onToggleSound: () => void;
}

export function Header({ sound, xp, onToggleSound }: HeaderProps) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link className="brand" to="/practice" aria-label="HiraKata home">
          <Pixel name="cat" size={39} /><span>HiraKata</span>
        </Link>
        <nav aria-label="Main navigation">
          {Object.entries(pages).map(([id, tab]) => (
            <NavLink key={id} to={`/${id}`} end>
              <Icon name={tab.icon} size={18} />{tab.title}
            </NavLink>
          ))}
        </nav>
        <div className="player-tools">
          <button type="button" className="sound-btn" aria-label="Sound effects"
            aria-pressed={sound} title={`Sound effects ${sound ? 'on' : 'off'}`} onClick={onToggleSound}>
            <Icon name={sound ? 'volume' : 'mute'} />
          </button>
          <ThemeToggle />
          <span className="tool-divider" aria-hidden="true" />
          <Link className="xp-badge" to="/shop" aria-label={`Open shop, ${xp} XP available`}>
            <Pixel name="coin" size={21} /> {xp.toLocaleString()} XP
          </Link>
        </div>
      </div>
    </header>
  );
}

export function Page({ page, children }: { page: PageId; children: ReactNode }) {
  const { heading, icon, mode, description } = pages[page];
  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <span className="mode"><Icon name={icon} size={15} /> {mode}</span>
          <h1>{heading}</h1>
          <p>{description}</p>
        </div>
      </section>
      {children}
    </main>
  );
}

export function PanelHeading({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return <h2 className="panel-heading">{icon}<span>{children}</span></h2>;
}
