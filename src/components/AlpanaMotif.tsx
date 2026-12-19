import React, { useState } from 'react';
import type { RecipeRecord } from '../types';

export function AlpanaDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 my-6 ${className}`} aria-hidden="true">
      <span className="h-px flex-1 bg-[#261811]/12" />
      <svg width="44" height="18" viewBox="0 0 44 18" fill="none" className="text-[#9A3B26]/60 shrink-0">
        <path d="M2 9C9 9 12 3 22 3C32 3 35 9 42 9" stroke="currentColor" strokeWidth="1" />
        <path d="M2 9C9 9 12 15 22 15C32 15 35 9 42 9" stroke="currentColor" strokeWidth="1" />
        <circle cx="22" cy="9" r="2.2" fill="#B57C1D" />
        <circle cx="10" cy="9" r="1.2" fill="currentColor" />
        <circle cx="34" cy="9" r="1.2" fill="currentColor" />
      </svg>
      <span className="h-px flex-1 bg-[#261811]/12" />
    </div>
  );
}

export function AlpanaRosette({ size = 84, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="50" cy="50" r="46" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 3" />
      <circle cx="50" cy="50" r="34" stroke="currentColor" strokeWidth="0.7" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
        <path
          key={angle}
          d="M50 50 C43 33 43 22 50 14 C57 22 57 33 50 50Z"
          stroke="currentColor"
          strokeWidth="0.8"
          transform={`rotate(${angle} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="7" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="50" cy="50" r="2.5" fill="currentColor" />
    </svg>
  );
}

const TONE_MAP: Record<RecipeRecord['paletteTone'], { bg: string; accent: string; ink: string }> = {
  terracotta: { bg: 'from-[#F1E2D7] via-[#E8D2C3] to-[#DFC4B1]', accent: '#9A3B26', ink: '#3B1D14' },
  turmeric: { bg: 'from-[#F5EAD2] via-[#ECE0BF] to-[#E1CF9E]', accent: '#9B6815', ink: '#3A280A' },
  cardamom: { bg: 'from-[#E2E8DF] via-[#D4DFCF] to-[#C6D5BF]', accent: '#3B5941', ink: '#1D2E20' },
  walnut: { bg: 'from-[#EAE1D8] via-[#DDD1C4] to-[#CFC0B0]', accent: '#6B4D35', ink: '#2B1F16' },
  indigo: { bg: 'from-[#E1E5EA] via-[#D1D8E2] to-[#C2CCD8]', accent: '#2D4363', ink: '#172335' },
  copper: { bg: 'from-[#F2E3D4] via-[#E5CEB8] to-[#D9BBA0]', accent: '#8E4E24', ink: '#381E0E' },
};

export function RecipePlateMedia({
  recipe,
  aspectClass = 'aspect-[4/3]',
  className = '',
}: {
  recipe: RecipeRecord;
  aspectClass?: string;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const tone = TONE_MAP[recipe.paletteTone] || TONE_MAP.terracotta;

  if (recipe.imageUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#EDE5D9] ${aspectClass} ${className}`}>
        <img
          src={recipe.imageUrl}
          alt={recipe.dishName}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  // Bespoke museum specimen plate for archive entries without studio photography
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${tone.bg} ${aspectClass} ${className} flex flex-col justify-between p-5`}
    >
      <div
        className="pointer-events-none absolute -right-8 -bottom-8 opacity-[0.14]"
        style={{ color: tone.accent }}
      >
        <AlpanaRosette size={156} />
      </div>

      <div className="relative flex items-center justify-between text-[11px] font-mono tracking-wider uppercase" style={{ color: tone.accent }}>
        <span>{recipe.accessionNo}</span>
        <span>{recipe.region} India</span>
      </div>

      <div className="relative my-auto py-3">
        <p className="font-serif text-xl sm:text-2xl font-medium leading-tight tracking-tight" style={{ color: tone.ink }}>
          {recipe.regionalName || recipe.dishName}
        </p>
        <div className="mt-2 h-px w-10" style={{ backgroundColor: tone.accent, opacity: 0.45 }} />
        <p className="mt-2 text-xs font-medium tracking-wide" style={{ color: tone.accent }}>
          {recipe.state}
        </p>
      </div>

      <div className="relative flex items-center justify-between text-[11px] tracking-wide" style={{ color: tone.ink, opacity: 0.72 }}>
        <span>{recipe.isFusion ? 'Modern Plate' : recipe.awaitingInstructions ? 'Open Archive Call' : 'Heritage Specimen'}</span>
        <span>{recipe.dietary}</span>
      </div>
    </div>
  );
}
