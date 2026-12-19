import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AppView } from '../types';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
}

const NAV_ITEMS: Array<{ view: AppView; label: string }> = [
  { view: 'showcase', label: 'Showcase' },
  { view: 'archive', label: 'Archive' },
  { view: 'atlas', label: 'Atlas' },
  { view: 'fusion', label: 'Fusion' },
  { view: 'dashboard', label: 'Dashboard' },
];

export function Header({ currentView, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#261811]/12 bg-[#FAF6F0]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          onClick={() => handleNav('home')}
          className="font-serif text-xl font-semibold tracking-[0.14em] text-[#261811] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A3B26] rounded-sm"
        >
          ANDAAZ SE
        </button>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const active =
              currentView === item.view ||
              (item.view === 'archive' && currentView === 'detail');
            return (
              <button
                key={item.view}
                onClick={() => handleNav(item.view)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A3B26] rounded-sm ${
                  active ? 'text-[#261811]' : 'text-[#5C4738] hover:text-[#261811]'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#9A3B26]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action button */}
        <div className="hidden md:flex items-center shrink-0">
          <button
            onClick={() => handleNav('kitchen')}
            className="rounded-sm bg-[#9A3B26] px-4 py-2 text-sm font-medium text-[#FAF6F0] transition-colors hover:bg-[#7D2D1C] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#261811] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF6F0]"
          >
            Record Memory
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex md:hidden items-center justify-center rounded-sm p-2 text-[#261811] hover:bg-[#261811]/5 cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation panel */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#261811]/10 bg-[#FAF6F0] px-4 py-4">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => {
              const active = currentView === item.view;
              return (
                <button
                  key={item.view}
                  onClick={() => handleNav(item.view)}
                  className={`flex items-center justify-between rounded-sm px-3 py-2.5 text-left text-sm font-medium cursor-pointer ${
                    active
                      ? 'bg-[#F2EBE0] text-[#9A3B26]'
                      : 'text-[#5C4738] hover:bg-[#F2EBE0]/60'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              onClick={() => handleNav('contribute')}
              className="flex items-center justify-between rounded-sm px-3 py-2.5 text-left text-sm font-medium text-[#5C4738] hover:bg-[#F2EBE0]/60 cursor-pointer"
            >
              <span>Contribute</span>
            </button>
            <button
              onClick={() => handleNav('kitchen')}
              className="mt-2 rounded-sm bg-[#9A3B26] px-4 py-2.5 text-center text-sm font-medium text-[#FAF6F0] cursor-pointer"
            >
              Record Memory
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
