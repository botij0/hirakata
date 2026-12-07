import type { ReactNode } from 'react';
import { Icon, Pixel } from './Icons';
import type { IconName } from './Icons';

const pages = {
  practice: {
    title: 'Practice', icon: 'gamepad', mode: 'Practice mode',
    heading: 'Practice dojo', description: 'Match the kana to its sound, one round at a time.',
  },
  chart: {
    title: 'Kana chart', icon: 'grid', mode: 'Reference',
    heading: 'Kana chart', description: 'Explore the 46 basic sounds in both scripts.',
  },
  progress: {
    title: 'Progress', icon: 'stats', mode: 'Player record',
    heading: 'Your progress', description: 'Your rounds, streaks, and characters practiced.',
  },
} satisfies Record<string, { title: string; icon: IconName; mode: string; heading: string; description: string }>;

type Page = keyof typeof pages;
interface HeaderProps {
  page: Page;
  sound: boolean;
  xp: number;
  onToggleSound: () => void;
}

export function Header({ page, sound, xp, onToggleSound }: HeaderProps) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a className="brand" href="#practice" aria-label="Kana Arcade home">
          <Pixel name="cat" size={39} /><span>Kana Arcade</span>
        </a>
        <nav aria-label="Main navigation">
          {Object.entries(pages).map(([id, tab]) => (
            <a key={id} href={`#${id}`} aria-current={page === id ? 'page' : undefined}>
              <Icon name={tab.icon} size={18} />{tab.title}
            </a>
          ))}
        </nav>
        <div className="player-tools">
          <button className="sound-btn" data-action="sound" aria-label="Sound effects"
            aria-pressed={sound} title={`Sound effects ${sound ? 'on' : 'off'}`} onClick={onToggleSound}>
            <Icon name={sound ? 'volume' : 'mute'} />
          </button>
          <span className="tool-divider" />
          <span className="xp-badge" title="Experience earned from correct answers">
            <Pixel name="coin" size={21} /> {xp} XP
          </span>
        </div>
      </div>
    </header>
  );
}

export function Hero({ page }: { page: Page }) {
  const { heading, icon, mode, description } = pages[page];
  return (
    <section className="hero">
      <div className="hero-copy">
        <span className="mode"><Icon name={icon} size={15} /> {mode}</span>
        <h1>{heading}</h1>
        <p>{description}</p>
      </div>
    </section>
  );
}

export function PanelHeading({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return <h2 className="panel-heading">{icon}<span>{children}</span></h2>;
}
