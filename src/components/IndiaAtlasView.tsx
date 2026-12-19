import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { STATE_PROFILES } from '../data/states';
import type { RecipeRecord } from '../types';
import { RecipeCard } from './RecipeCard';

interface IndiaAtlasViewProps {
  recipes: RecipeRecord[];
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onSelectRecipe: (recipe: RecipeRecord) => void;
  initialState?: string;
}

export function IndiaAtlasView({
  recipes,
  savedIds,
  onToggleSave,
  onSelectRecipe,
  initialState = 'West Bengal',
}: IndiaAtlasViewProps) {
  const [selectedStateName, setSelectedStateName] = useState(
    STATE_PROFILES.some((s) => s.name === initialState) ? initialState : 'West Bengal'
  );
  const [searchTerm, setSearchTerm] = useState('');

  const filteredStates = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return STATE_PROFILES;
    return STATE_PROFILES.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.keyIngredients.some((k) => k.toLowerCase().includes(q)) ||
        s.culinarySubtitle.toLowerCase().includes(q)
    );
  }, [searchTerm]);

  const activeProfile =
    STATE_PROFILES.find((s) => s.name === selectedStateName) || STATE_PROFILES[0];

  const stateRecipes = useMemo(
    () => recipes.filter((r) => r.state === activeProfile.name && !r.isFusion),
    [recipes, activeProfile.name]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#261811]/12 pb-8">
        <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#3B5941]">
          Interactive Culinary Cartography
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#261811] sm:text-5xl">
          Explore India Through Food
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5C4738] sm:text-base">
          Select any region on the heritage map to uncover indigenous ingredients, preservation
          methods, seasonal traditions, and documented family recipes.
        </p>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        {/* Stylized Interactive SVG Map of India */}
        <div className="lg:col-span-6">
          <div className="rounded-sm border border-[#261811]/12 bg-[#F2EBE0]/65 p-4 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#5C4738]">
                Click a regional marker to inspect its collection
              </span>
              <div className="relative w-44 sm:w-56">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7B6655]" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Find state or ingredient"
                  className="w-full rounded-sm border border-[#261811]/18 bg-[#FFFDF9] py-1.5 pl-8 pr-2 text-xs text-[#261811] focus:border-[#9A3B26] focus:outline-none"
                />
              </div>
            </div>

            <svg
              viewBox="0 0 560 580"
              className="mx-auto w-full max-w-[460px] select-none"
              role="img"
              aria-label="Interactive culinary map of India with clickable regional markers"
            >
              {/* Soft cartographic compass rings */}
              <circle cx="280" cy="290" r="245" fill="none" stroke="rgba(38,24,17,0.06)" strokeDasharray="4 6" />
              <circle cx="280" cy="290" r="175" fill="none" stroke="rgba(38,24,17,0.05)" />

              {/* Dignified stylized silhouette of India */}
              <path
                d="M172 34 L212 36 L246 68 L242 96 L272 132 L268 158 L302 184 L350 198 L388 188 L426 168 L474 166 L516 178 L528 206 L496 226 L466 232 L456 276 L432 284 L416 244 L394 236 L380 264 L366 304 L344 334 L318 362 L292 406 L276 446 L262 496 L236 534 L208 548 L194 532 L176 488 L156 442 L134 390 L118 340 L94 316 L76 286 L102 252 L116 218 L142 188 L156 146 L146 106 L160 66 Z"
                fill="#FFFDF9"
                stroke="#261811"
                strokeOpacity="0.28"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />

              {/* Subtle regional grid lines */}
              <line x1="80" y1="260" x2="490" y2="260" stroke="rgba(38,24,17,0.06)" strokeDasharray="2 5" />
              <line x1="230" y1="40" x2="230" y2="540" stroke="rgba(38,24,17,0.06)" strokeDasharray="2 5" />

              {/* Regional markers */}
              {filteredStates.map((st) => {
                const isSelected = st.name === activeProfile.name;
                return (
                  <g
                    key={st.id}
                    onClick={() => setSelectedStateName(st.name)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`Select ${st.name}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedStateName(st.name);
                      }
                    }}
                  >
                    <circle
                      cx={st.mapX}
                      cy={st.mapY}
                      r={isSelected ? 15 : 9}
                      fill={isSelected ? '#9A3B26' : '#3B5941'}
                      fillOpacity={isSelected ? 0.18 : 0.1}
                      className="transition-all duration-200"
                    />
                    <circle
                      cx={st.mapX}
                      cy={st.mapY}
                      r={isSelected ? 6.5 : 4.5}
                      fill={isSelected ? '#9A3B26' : '#FAF6F0'}
                      stroke={isSelected ? '#261811' : '#5C4738'}
                      strokeWidth={isSelected ? 1.8 : 1.3}
                    />
                    {isSelected && (
                      <text
                        x={st.mapX}
                        y={st.mapY - 14}
                        textAnchor="middle"
                        className="fill-[#261811] text-[11px] font-semibold font-sans"
                      >
                        {st.name}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Quick clickable region index below map */}
            <div className="mt-5 flex flex-wrap gap-1.5 border-t border-[#261811]/10 pt-4">
              {filteredStates.map((st) => {
                const active = st.name === activeProfile.name;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setSelectedStateName(st.name)}
                    className={`rounded-sm px-2.5 py-1 text-xs transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#9A3B26] text-[#FAF6F0] font-medium'
                        : 'bg-[#FFFDF9] text-[#5C4738] border border-[#261811]/10 hover:border-[#9A3B26]/50'
                    }`}
                  >
                    {st.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Selected State Curatorial Dossier */}
        <div className="lg:col-span-6 space-y-6">
          <div className="border-b border-[#261811]/12 pb-6">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#9A3B26]">
              {activeProfile.region} India · Regional Dossier
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[#261811] sm:text-4xl">
              {activeProfile.name}
            </h2>
            <p className="mt-2 font-serif italic text-base text-[#5C4738]">
              {activeProfile.culinarySubtitle}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#5C4738]">
              {activeProfile.culturalBackground}
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 border-b border-[#261811]/12 pb-6 text-sm">
            <div>
              <h3 className="font-serif text-base font-medium text-[#261811]">
                Key Indigenous Ingredients
              </h3>
              <ul className="mt-2.5 space-y-1.5 text-[#5C4738]">
                {activeProfile.keyIngredients.map((item) => (
                  <li key={item}>— {item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-serif text-base font-medium text-[#261811]">
                Traditional Techniques
              </h3>
              <ul className="mt-2.5 space-y-1.5 text-[#5C4738]">
                {activeProfile.traditionalTechniques.map((tech) => (
                  <li key={tech}>— {tech}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="text-sm text-[#5C4738]">
            <strong className="font-serif font-medium text-[#261811]">Seasonal Highlight:</strong>{' '}
            {activeProfile.seasonalHighlight}
          </div>

          <div className="pt-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-xl font-medium text-[#261811]">
                Documented Recipes ({stateRecipes.length})
              </h3>
            </div>

            {stateRecipes.length === 0 ? (
              <p className="text-sm text-[#7B6655] italic">
                No heritage entries indexed yet for this state. Contribute a family recipe to open
                this regional collection.
              </p>
            ) : (
              <div className="space-y-4">
                {stateRecipes.map((r) => (
                  <button
                    key={r.recipeId}
                    type="button"
                    onClick={() => onSelectRecipe(r)}
                    className="group flex w-full items-center justify-between gap-4 border border-[#261811]/12 bg-[#FFFDF9] p-4 text-left rounded-sm hover:border-[#9A3B26] transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-[#7B6655]">
                        {r.authenticityStatus} · {r.dietary}
                      </p>
                      <h4 className="mt-1 font-serif text-lg font-medium text-[#261811] group-hover:text-[#9A3B26] truncate">
                        {r.dishName}
                      </h4>
                      <p className="mt-1 text-xs text-[#5C4738] line-clamp-1">{r.summary}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#7B6655] group-hover:text-[#9A3B26]" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick visual grid of selected state recipes */}
      {stateRecipes.length > 0 && (
        <section className="mt-16 border-t border-[#261811]/12 pt-10">
          <h3 className="font-serif text-2xl font-medium text-[#261811] mb-6">
            Specimen Plates from {activeProfile.name}
          </h3>
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {stateRecipes.map((recipe) => (
              <RecipeCard
                key={recipe.recipeId}
                recipe={recipe}
                isSaved={savedIds.includes(recipe.recipeId)}
                onToggleSave={onToggleSave}
                onSelect={onSelectRecipe}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
