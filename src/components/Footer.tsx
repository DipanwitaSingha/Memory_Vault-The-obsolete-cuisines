import React from 'react';
import type { AppView, SystemStatus } from '../types';

interface FooterProps {
  onNavigate: (view: AppView) => void;
  status: SystemStatus | null;
}

export function Footer({ onNavigate, status }: FooterProps) {
  const go = (v: AppView) => {
    onNavigate(v);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-20 border-t border-[#261811]/12 bg-[#F2EBE0]">
      <div className="textile-border w-full opacity-60" />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-serif text-2xl font-semibold tracking-[0.12em] text-[#261811]">
              ANDAAZ SE
            </p>
            <p className="mt-2 font-serif italic text-base text-[#5C4738]">
              From Grandma’s Kitchen to Tomorrow’s Generations.
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#5C4738]">
              “Technology should not replace our traditions. It should preserve them. With ANDAAZ SE,
              every generation gets to taste the memories of the generation before.”
            </p>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-serif text-sm font-semibold text-[#261811]">Collections</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#5C4738]">
              <li><button onClick={() => go('archive')} className="hover:text-[#9A3B26] cursor-pointer">Forgotten Archive</button></li>
              <li><button onClick={() => go('atlas')} className="hover:text-[#9A3B26] cursor-pointer">India Culinary Atlas</button></li>
              <li><button onClick={() => go('fusion')} className="hover:text-[#9A3B26] cursor-pointer">Old Roots, New Plates</button></li>
              <li><button onClick={() => go('kitchen')} className="hover:text-[#9A3B26] cursor-pointer">Grandma’s Kitchen</button></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-serif text-sm font-semibold text-[#261811]">Participate</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#5C4738]">
              <li><button onClick={() => go('contribute')} className="hover:text-[#9A3B26] cursor-pointer">Contribute a Recipe</button></li>
              <li><button onClick={() => go('dashboard')} className="hover:text-[#9A3B26] cursor-pointer">Family Dashboard</button></li>
              <li><button onClick={() => go('aws-guide')} className="hover:text-[#9A3B26] cursor-pointer">AWS Architecture Guide</button></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="font-serif text-sm font-semibold text-[#261811]">Authenticity Pledge</h4>
            <p className="mt-4 text-xs leading-relaxed text-[#5C4738]">
              Rare or historically documented recipes lacking verified family measurements are held
              open as archival records inviting community submissions—never fabricated or presented
              as authentic ancestral instructions.
            </p>
            {status && (
              <p className="mt-3 text-xs text-[#7B6655]">
                Runtime: {status.mode === 'aws-live' ? 'AWS Live Mode' : 'Demo Mode'} ·{' '}
                <button
                  onClick={() => go('aws-guide')}
                  className="underline hover:text-[#9A3B26] cursor-pointer"
                >
                  Setup guide
                </button>
              </p>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-[#261811]/10 pt-6 text-xs text-[#7B6655]">
          <p>© {new Date().getFullYear()} ANDAAZ SE — The Forgotten Flavours of India.</p>
          <p>Preserving ancestral recipes, oral histories, and regional ingredients.</p>
        </div>
      </div>
    </footer>
  );
}
