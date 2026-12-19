import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type { AuthenticityStatus, RecipeCategory, RecipeRecord } from '../types';
import { RecipeCard } from './RecipeCard';

interface ArchiveViewProps {
  recipes: RecipeRecord[];
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onSelectRecipe: (recipe: RecipeRecord) => void;
  initialStateFilter?: string;
}

const CATEGORIES: Array<RecipeCategory | 'All'> = [
  'All',
  'Traditional Sweets',
  'Breakfast & Snacks',
  'Main Courses',
  'Seasonal Dishes',
  'Fermented Foods',
  'Preserved Foods',
  'Indigenous Ingredients',
  'Forgotten Royal Recipes',
  'Festival & Ceremonial',
  'Family-Secret',
  'Modern Fusion',
];

const STATUS_OPTIONS: Array<AuthenticityStatus | 'All'> = [
  'All',
  'Verified',
  'Family-Recorded',
  'Community-Submitted',
  'Awaiting Verification',
];

export function ArchiveView({
  recipes,
  savedIds,
  onToggleSave,
  onSelectRecipe,
  initialStateFilter = 'All',
}: ArchiveViewProps) {
  const [query, setQuery] = useState('');
  const [selectedState, setSelectedState] = useState(initialStateFilter);
  const [selectedCategory, setSelectedCategory] = useState<RecipeCategory | 'All'>('All');
  const [selectedStatus, setSelectedStatus] = useState<AuthenticityStatus | 'All'>('All');
  const [selectedDietary, setSelectedDietary] = useState<string>('All');
  const [showFilters, setShowFilters] = useState(false);

  const states = useMemo(
    () => ['All', ...Array.from(new Set(recipes.map((r) => r.state))).sort()],
    [recipes]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return recipes.filter((r) => {
      if (selectedState !== 'All' && r.state !== selectedState) return false;
      if (selectedCategory !== 'All' && !r.category.includes(selectedCategory)) return false;
      if (selectedStatus !== 'All' && r.authenticityStatus !== selectedStatus) return false;
      if (selectedDietary !== 'All' && r.dietary !== selectedDietary) return false;
      if (q) {
        const hay = [
          r.dishName,
          r.regionalName,
          r.state,
          r.region,
          r.community,
          r.summary,
          r.season || '',
          r.category.join(' '),
          r.ingredients.map((i) => i.name).join(' '),
          r.traditionalUtensils.join(' '),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [recipes, query, selectedState, selectedCategory, selectedStatus, selectedDietary]);

  const hasActiveFilters =
    query.trim() !== '' ||
    selectedState !== 'All' ||
    selectedCategory !== 'All' ||
    selectedStatus !== 'All' ||
    selectedDietary !== 'All';

  const resetAll = () => {
    setQuery('');
    setSelectedState('All');
    setSelectedCategory('All');
    setSelectedStatus('All');
    setSelectedDietary('All');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#261811]/12 pb-8">
        <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#9A3B26]">
          Searchable Culinary Museum
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#261811] sm:text-5xl">
          The Forgotten Food Archive
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5C4738] sm:text-base">
          Browse documented regional dishes, indigenous ingredients, family-recorded oral histories,
          and open archival entries awaiting community verification.
        </p>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="mt-8 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B6655]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by dish, state, ingredient, community, or technique…"
              className="w-full rounded-sm border border-[#261811]/18 bg-[#FFFDF9] py-2.5 pl-10 pr-4 text-sm text-[#261811] placeholder:text-[#7B6655]/80 focus:border-[#9A3B26] focus:outline-none focus:ring-1 focus:ring-[#9A3B26]"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((p) => !p)}
            className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#261811]/18 bg-[#FFFDF9] px-4 py-2.5 text-sm font-medium text-[#261811] hover:bg-[#F2EBE0] cursor-pointer whitespace-nowrap"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-medium text-[#9A3B26] hover:underline cursor-pointer whitespace-nowrap"
            >
              <X className="h-4 w-4" />
              Reset
            </button>
          )}
        </div>

        {/* Interactive filter tab bar */}
        <div className="flex flex-wrap gap-1.5 border-b border-[#261811]/10 pb-4">
          {STATUS_OPTIONS.map((status) => {
            const active = selectedStatus === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setSelectedStatus(status)}
                className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#261811] text-[#FAF6F0]'
                    : 'bg-[#F2EBE0] text-[#5C4738] hover:text-[#261811]'
                }`}
              >
                {status === 'All' ? 'All Entries' : status}
              </button>
            );
          })}
        </div>

        {/* Expanded multi-facet filter controls */}
        {showFilters && (
          <div className="grid gap-4 border border-[#261811]/12 bg-[#F2EBE0]/65 p-5 sm:grid-cols-3 rounded-sm">
            <div>
              <label className="block text-xs font-medium text-[#5C4738] mb-1.5">
                State / Region
              </label>
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full rounded-sm border border-[#261811]/18 bg-[#FFFDF9] px-3 py-2 text-sm text-[#261811] focus:border-[#9A3B26] focus:outline-none"
              >
                {states.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C4738] mb-1.5">
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as RecipeCategory | 'All')}
                className="w-full rounded-sm border border-[#261811]/18 bg-[#FFFDF9] px-3 py-2 text-sm text-[#261811] focus:border-[#9A3B26] focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C4738] mb-1.5">
                Dietary Category
              </label>
              <select
                value={selectedDietary}
                onChange={(e) => setSelectedDietary(e.target.value)}
                className="w-full rounded-sm border border-[#261811]/18 bg-[#FFFDF9] px-3 py-2 text-sm text-[#261811] focus:border-[#9A3B26] focus:outline-none"
              >
                {['All', 'Vegetarian', 'Vegan', 'Non-Vegetarian', 'Eggetarian'].map((diet) => (
                  <option key={diet} value={diet}>
                    {diet}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-[#7B6655]">
          <span className="tabular-nums">
            Showing {filtered.length} of {recipes.length} catalogued entries
          </span>
          {selectedState !== 'All' && <span>Filtered by region: {selectedState}</span>}
        </div>
      </div>

      {/* Results grid */}
      {filtered.length === 0 ? (
        <div className="mt-12 border border-[#261811]/12 bg-[#FFFDF9] p-12 text-center rounded-sm">
          <p className="font-serif text-2xl text-[#261811]">No matching archival entries found</p>
          <p className="mt-2 text-sm text-[#5C4738]">
            Try broadening your search terms or reset the active filters.
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="mt-5 rounded-sm bg-[#9A3B26] px-4 py-2 text-sm font-medium text-[#FAF6F0] cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((recipe) => (
            <RecipeCard
              key={recipe.recipeId}
              recipe={recipe}
              isSaved={savedIds.includes(recipe.recipeId)}
              onToggleSave={onToggleSave}
              onSelect={onSelectRecipe}
            />
          ))}
        </div>
      )}
    </div>
  );
}
