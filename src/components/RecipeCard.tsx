import React from 'react';
import { motion } from 'framer-motion';
import { Bookmark } from 'lucide-react';
import type { RecipeRecord } from '../types';
import { RecipePlateMedia } from './AlpanaMotif';

interface RecipeCardProps {
  recipe: RecipeRecord;
  isSaved?: boolean;
  onToggleSave?: (id: string) => void;
  onSelect: (recipe: RecipeRecord) => void;
}

export function RecipeCard({ recipe, isSaved, onToggleSave, onSelect }: RecipeCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col border border-[#261811]/12 bg-[#FFFDF9] rounded-sm overflow-hidden transition-shadow duration-200 hover:shadow-[0_8px_24px_-12px_rgba(38,24,17,0.18)]"
    >
      <button
        type="button"
        onClick={() => onSelect(recipe)}
        className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A3B26] cursor-pointer"
      >
        <RecipePlateMedia recipe={recipe} />
      </button>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#7B6655]">
          <span className="truncate">
            {recipe.state} · {recipe.authenticityStatus}
          </span>
          {onToggleSave && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleSave(recipe.recipeId);
              }}
              aria-label={isSaved ? `Remove ${recipe.dishName} from saved` : `Save ${recipe.dishName}`}
              className="shrink-0 p-1 text-[#7B6655] hover:text-[#9A3B26] transition-colors cursor-pointer"
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-[#9A3B26] text-[#9A3B26]' : ''}`} />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onSelect(recipe)}
          className="mt-2 text-left cursor-pointer focus-visible:outline-none focus-visible:underline"
        >
          <h3 className="font-serif text-xl font-medium leading-snug text-[#261811] group-hover:text-[#9A3B26] transition-colors">
            {recipe.dishName}
          </h3>
        </button>

        {recipe.regionalName && recipe.regionalName !== recipe.dishName && (
          <p className="mt-1 text-xs font-serif italic text-[#7B6655] truncate">
            {recipe.regionalName}
          </p>
        )}

        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#5C4738]">
          {recipe.summary}
        </p>

        <div className="mt-auto pt-4 flex items-center justify-between border-t border-[#261811]/8 text-xs text-[#7B6655]">
          <span className="truncate">
            {recipe.isFusion
              ? 'Modern Creation'
              : recipe.awaitingInstructions
                ? 'Awaiting family recipe'
                : `${recipe.cookingTime || 'Not specified'} · ${recipe.dietary}`}
          </span>
          <button
            type="button"
            onClick={() => onSelect(recipe)}
            className="shrink-0 font-medium text-[#9A3B26] hover:text-[#7D2D1C] cursor-pointer whitespace-nowrap"
          >
            {recipe.awaitingInstructions ? 'Contribute' : 'Read entry'}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
