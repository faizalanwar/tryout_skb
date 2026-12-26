import React from 'react';
import {
  Bookmark,
  BookOpen,
  ClipboardList,
  Home,
  MoreHorizontal,
} from 'lucide-react';

export type NavRoute =
  | 'home'
  | 'tryout'
  | 'learn'
  | 'bookmarks'
  | 'more'
  | 'history'
  | 'analytics'
  | 'flashcards'
  | 'bank'
  | 'goals'
  | 'settings'
  | 'lan';

interface LayoutProps {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  title?: string;
  children: React.ReactNode;
}

const BOTTOM_NAV: { id: NavRoute; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Beranda', icon: Home },
  { id: 'tryout', label: 'Tryout', icon: ClipboardList },
  { id: 'learn', label: 'Belajar', icon: BookOpen },
  { id: 'bookmarks', label: 'Ditandai', icon: Bookmark },
  { id: 'more', label: 'Lainnya', icon: MoreHorizontal },
];

const MORE_IDS = new Set<NavRoute>(['more', 'history', 'analytics', 'flashcards', 'bank', 'goals', 'settings', 'lan']);

export const Layout: React.FC<LayoutProps> = ({ activeRoute, onNavigate, children }) => {
  const handleNav = (id: NavRoute) => {
    window.scrollTo(0, 0);
    onNavigate(id);
  };

  return (
    <div className="min-h-screen w-full bg-md-surface text-md-on-surface lg:flex">
      {/* Widescreen Navigation Rail (Smart TV / Tablet Landscape / Desktop) */}
      <aside
        aria-label="Navigasi samping"
        className="hidden lg:flex lg:w-60 lg:shrink-0 lg:flex-col lg:sticky lg:top-0 lg:h-screen border-r border-md-outline-variant/60 bg-md-surface-container px-3 py-5 gap-2"
      >
        <div className="px-3 pb-4 border-b border-md-outline-variant/50">
          <div className="text-base font-bold tracking-tight text-md-on-surface">
            SKB Prakom 2026
          </div>
          <div className="text-xs text-md-on-surface-variant">
            CAT Offline · Prakom Ahli Pertama
          </div>
        </div>
        <div className="flex flex-col gap-1.5 pt-2">
          {BOTTOM_NAV.map((item) => {
            const Icon = item.icon;
            const active = item.id === 'more' ? MORE_IDS.has(activeRoute) : activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => handleNav(item.id)}
                className={`md-state flex w-full items-center gap-3.5 rounded-2xl px-4 py-3 text-left text-sm transition-colors ${
                  active
                    ? 'bg-md-secondary-container font-semibold text-md-on-secondary-container'
                    : 'font-medium text-md-on-surface-variant hover:bg-md-surface-container-highest hover:text-md-on-surface'
                }`}
              >
                <Icon className={`h-5 w-5 shrink-0 ${active ? 'stroke-[2.25]' : ''}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </aside>

      <main className="w-full flex-1 min-w-0 pt-[max(12px,var(--safe-top))] pb-[calc(84px+var(--safe-bottom))] lg:pb-8">
        <div className="tv-overscan mx-auto w-full max-w-[960px] lg:max-w-[1440px] px-4 py-3 sm:px-6 sm:py-5 lg:px-8 lg:py-6">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi utama"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-md-outline-variant/60 bg-md-surface-container safe-bottom lg:hidden"
      >
        <div className="mx-auto grid max-w-[640px] grid-cols-5 h-[68px]">
          {BOTTOM_NAV.map((item) => {
            const Icon = item.icon;
            const active = item.id === 'more' ? MORE_IDS.has(activeRoute) : activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => handleNav(item.id)}
                className="flex flex-col items-center justify-center gap-1 px-1 min-w-0"
              >
                <span
                  className={`flex h-8 w-14 max-w-full items-center justify-center rounded-full transition-colors ${
                    active
                      ? 'bg-md-secondary-container text-md-on-secondary-container'
                      : 'text-md-on-surface-variant'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${active ? 'stroke-[2.25]' : ''}`} />
                </span>
                <span
                  className={`truncate max-w-full text-[11px] leading-none ${
                    active ? 'font-semibold text-md-on-surface' : 'font-medium text-md-on-surface-variant'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
