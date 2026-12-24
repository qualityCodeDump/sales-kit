import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { UiIcon, type UiIconKey } from '../icons';

interface NavItem {
  to: string;
  label: string;
  icon: UiIconKey;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/favorites', label: 'Favorites', icon: 'star' },
  { to: '/settings', label: 'Settings', icon: 'settings' },
];

export function BrandMark() {
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-[1.5px] border-slate-900 bg-[#FFF0B3] text-slate-900">
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
      </svg>
    </span>
  );
}

interface AppNavProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export function AppNav({ searchQuery, onSearchChange }: AppNavProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleTopSearchChange = (value: string) => {
    onSearchChange(value);
    if (location.pathname !== '/' && location.pathname !== '/favorites') {
      navigate('/');
    }
  };

  return (
    <>
      {/* Tablet / Desktop top nav (≥640px) */}
      <header className="sticky top-0 z-30 hidden border-b-[1.5px] border-slate-900 bg-white sm:block">
        <div className="mx-auto flex h-14 max-w-3xl items-center gap-4 px-6 lg:max-w-5xl lg:px-8">
          <Link to="/" className="flex shrink-0 items-center gap-2 text-base font-bold tracking-tight text-slate-900">
            <BrandMark />
            <span>SalesKit</span>
          </Link>

          <nav aria-label="Main navigation" className="flex items-center gap-1.5">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-opacity duration-150 ${
                    isActive
                      ? 'border-[1.5px] border-indigo-600 bg-indigo-600 text-white'
                      : 'border-[1.5px] border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <UiIcon name={item.icon} className="h-4 w-4" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto w-full max-w-xs">
            <label htmlFor="top-tool-search" className="sr-only">
              Search tools
            </label>
            <div className="relative">
              <UiIcon
                name="search"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
              />
              <input
                id="top-tool-search"
                type="search"
                value={searchQuery}
                onChange={(event) => handleTopSearchChange(event.target.value)}
                placeholder="Search tools…"
                className="h-10 w-full rounded-full border-[1.5px] border-slate-900 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Phone bottom nav dock (360–639px) — crisp flat white, 1.5px top border, no blur */}
      <nav
        aria-label="Bottom navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t-[1.5px] border-slate-900 bg-white pb-[env(safe-area-inset-bottom)] sm:hidden"
      >
        <div className="grid h-14 grid-cols-3">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
                  isActive ? 'text-indigo-600' : 'text-slate-500'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`flex h-7 w-12 items-center justify-center rounded-full ${
                      isActive ? 'bg-indigo-600 text-white' : ''
                    }`}
                  >
                    <UiIcon name={item.icon} className="h-[18px] w-[18px]" />
                  </span>
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}
