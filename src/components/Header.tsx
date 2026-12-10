import { Link, useLocation } from 'react-router-dom';
import { Flame, Sun } from 'lucide-react';
import { useVisualWorld } from '../context/ThemeContext';

interface HeaderProps {
  floating?: boolean;
  networkUrl?: string;
}

export function Header({
  floating = false,
  networkUrl = '',
}: HeaderProps) {
  const { world, toggleWorld } = useVisualWorld();
  const location = useLocation();
  const isHearth = world === 'hearthlight';
  const activeNetworkUrl = networkUrl.trim();

  if (floating) {
    return (
      <header className="pointer-events-none absolute left-0 right-0 top-0 z-40 px-4 py-3.5 sm:px-7 sm:py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-end">
          <nav
            aria-label="Primary"
            className="pointer-events-auto flex items-center gap-2 sm:gap-2.5"
          >
            <a
              href={activeNetworkUrl || undefined}
              target={activeNetworkUrl ? '_blank' : undefined}
              rel={activeNetworkUrl ? 'noopener noreferrer' : undefined}
              aria-disabled={!activeNetworkUrl || undefined}
              onClick={!activeNetworkUrl ? (e) => e.preventDefault() : undefined}
              className="inline-flex items-center rounded-full border border-[#7cc8ee]/35 bg-[#0a0c18]/55 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#7cc8ee] backdrop-blur-md transition hover:border-[#7cc8ee]/75 hover:bg-[#0a0c18]/75"
            >
              Common Network
            </a>

            <Link
              to="/tour"
              className="inline-flex items-center rounded-full border border-[#fbf3e4]/20 bg-[#0a0c18]/55 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#fbf3e4]/90 backdrop-blur-md transition hover:border-[#ffc65c]/60 hover:text-[#ffc65c]"
            >
              Virtual Tour
            </Link>
          </nav>
        </div>
      </header>
    );
  }

  return (
    <header className="theme-surface sticky top-0 z-40 border-b border-daylight-stone/80 bg-daylight-bg/90 backdrop-blur-md dark:border-hearthlight-border/80 dark:bg-hearthlight-bg/90">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3.5 sm:px-8">
        <Link
          to="/"
          className="group flex items-center gap-3 focus:outline-none"
          aria-label="Common Unity Home"
        >
          <img
            src="/brand/common-unity-mark.svg"
            alt=""
            className="h-8 w-8 transition-transform duration-300 group-hover:scale-105"
          />
          <span className="font-serif text-lg font-medium tracking-tight text-daylight-ink dark:text-hearthlight-ink">
            Common Unity
          </span>
        </Link>

        <div className="flex items-center gap-3 sm:gap-5">
          <nav className="hidden items-center gap-5 text-sm font-medium sm:flex">
            <Link
              to="/"
              className={`transition-colors ${
                location.pathname === '/'
                  ? 'text-daylight-pine dark:text-hearthlight-amber'
                  : 'text-daylight-muted hover:text-daylight-ink dark:text-hearthlight-muted dark:hover:text-hearthlight-ink'
              }`}
            >
              Front Porch
            </Link>
            <Link
              to="/tour"
              className={`transition-colors ${
                location.pathname.startsWith('/tour')
                  ? 'text-daylight-pine dark:text-hearthlight-amber'
                  : 'text-daylight-muted hover:text-daylight-ink dark:text-hearthlight-muted dark:hover:text-hearthlight-ink'
              }`}
            >
              Virtual Tour
            </Link>
          </nav>

          <button
            type="button"
            onClick={toggleWorld}
            aria-label={isHearth ? 'Switch to Daylight' : 'Switch to Hearthlight'}
            title={isHearth ? 'Step into Daylight' : 'Gather in Hearthlight'}
            className="theme-surface inline-flex items-center gap-2 rounded-full border border-daylight-stone bg-daylight-surface px-3.5 py-1.5 text-xs font-semibold tracking-wide text-daylight-ink shadow-sm transition hover:border-daylight-amber/60 dark:border-hearthlight-border dark:bg-hearthlight-surface dark:text-hearthlight-ink dark:hover:border-hearthlight-amber/70"
          >
            {isHearth ? (
              <>
                <Flame className="h-3.5 w-3.5 text-hearthlight-amber" />
                <span>Hearthlight</span>
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5 text-daylight-amber" />
                <span>Daylight</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
