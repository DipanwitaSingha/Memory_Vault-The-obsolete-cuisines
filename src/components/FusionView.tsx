import React from 'react';
import type { RecipeRecord } from '../types';
import { RecipeCard } from './RecipeCard';

interface FusionViewProps {
  recipes: RecipeRecord[];
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onSelectRecipe: (recipe: RecipeRecord) => void;
}

export function FusionView({ recipes, savedIds, onToggleSave, onSelectRecipe }: FusionViewProps) {
  const fusionRecipes = recipes.filter((r) => r.isFusion);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#261811]/12 pb-8">
        <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#9A3B26]">
          Modern Creations · Clearly Distinguished from Historical Records
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#261811] sm:text-5xl">
          Old Roots, New Plates
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5C4738] sm:text-base">
          Contemporary dishes pairing indigenous Indian ingredients—nolen gur, fermented bamboo
          shoot, black sesame, heirloom millets, and chhena—with modern culinary techniques. Every
          entry below is labeled as a modern creation rather than a historical recipe.
        </p>
      </div>

      <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {fusionRecipes.map((recipe) => (
          <RecipeCard
            key={recipe.recipeId}
            recipe={recipe}
            isSaved={savedIds.includes(recipe.recipeId)}
            onToggleSave={onToggleSave}
            onSelect={onSelectRecipe}
          />
        ))}
      </div>

      {/* Editorial comparison strip */}
      <section className="mt-14 border-t border-[#261811]/12 pt-10">
        <h2 className="font-serif text-2xl font-medium text-[#261811] mb-6">
          How Traditional Ingredients Meet Modern Technique
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          {fusionRecipes.map((item) => (
            <div
              key={item.recipeId}
              className="border-b border-[#261811]/10 pb-5 flex flex-col gap-1.5"
            >
              <button
                type="button"
                onClick={() => onSelectRecipe(item)}
                className="text-left font-serif text-xl font-medium text-[#261811] hover:text-[#9A3B26] cursor-pointer"
              >
                {item.dishName}
              </button>
              <p className="text-xs text-[#7B6655]">
                Root: <span className="text-[#261811]">{item.traditionalInspiration}</span> ·
                Technique: <span className="text-[#261811]">{item.modernTechnique}</span>
              </p>
              <p className="text-sm leading-relaxed text-[#5C4738]">{item.whatMakesItUnique}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
