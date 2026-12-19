import React, { useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Play,
  Share2,
  Edit3,
  AlertCircle,
  ChefHat,
  Camera,
} from 'lucide-react';
import type { RecipeRecord } from '../types';
import { AlpanaDivider, RecipePlateMedia } from './AlpanaMotif';

interface RecipeDetailViewProps {
  recipe: RecipeRecord;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onBack: () => void;
  onContributeForRecipe: (recipe: RecipeRecord, type: 'Correction' | 'Family Recipe') => void;
  onOpenKitchen: () => void;
  onUploadPhoto?: (recipeId: string, dataUrl: string) => void;
}

export function RecipeDetailView({
  recipe,
  isSaved,
  onToggleSave,
  onBack,
  onContributeForRecipe,
  onOpenKitchen,
  onUploadPhoto,
}: RecipeDetailViewProps) {
  const [cookMode, setCookMode] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [shareFeedback, setShareFeedback] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onUploadPhoto) return;
    setPhotoError(null);
    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose a valid image file (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setPhotoError('Image must be under 4 MB for browser archive storage.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUploadPhoto(recipe.recipeId, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const toggleStep = (idx: number) => {
    setCompletedSteps((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleShare = () => {
    const shareText = `${recipe.dishName} (${recipe.state}) — preserved in ANDAAZ SE: ${window.location.href}`;
    navigator.clipboard?.writeText(shareText).catch(() => {});
    setShareFeedback(true);
    setTimeout(() => setShareFeedback(false), 2600);
  };

  return (
    <article className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Back breadcrumb */}
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#5C4738] hover:text-[#9A3B26] transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Archive
      </button>

      {/* Accession Header */}
      <header className="mt-6 border-b border-[#261811]/12 pb-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#7B6655]">
          <span className="font-mono text-[#9A3B26]">{recipe.accessionNo}</span>
          <span aria-hidden="true">·</span>
          <span>{recipe.state}</span>
          <span aria-hidden="true">·</span>
          <span>{recipe.authenticityStatus}</span>
          {recipe.recordedByGrandma && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#3B5941]">Recorded by Grandma</span>
            </>
          )}
          {recipe.isFusion && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#9A3B26]">Modern Creation · Fusion</span>
            </>
          )}
        </div>

        <h1 className="mt-3 font-serif text-4xl font-medium leading-tight text-[#261811] sm:text-5xl">
          {recipe.dishName}
        </h1>
        {recipe.regionalName && recipe.regionalName !== recipe.dishName && (
          <p className="mt-2 font-serif text-xl italic text-[#7B6655]">{recipe.regionalName}</p>
        )}
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#5C4738]">{recipe.summary}</p>

        {/* Action buttons */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onToggleSave(recipe.recipeId)}
            className={`inline-flex items-center gap-2 rounded-sm px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
              isSaved
                ? 'bg-[#9A3B26] text-[#FAF6F0]'
                : 'border border-[#261811]/20 bg-[#FFFDF9] text-[#261811] hover:bg-[#F2EBE0]'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
            {isSaved ? 'Saved' : 'Save Recipe'}
          </button>

          {recipe.recordedByGrandma && (
            <button
              type="button"
              onClick={onOpenKitchen}
              className="inline-flex items-center gap-2 rounded-sm border border-[#261811]/20 bg-[#FFFDF9] px-4 py-2 text-sm font-medium text-[#261811] hover:bg-[#F2EBE0] cursor-pointer"
            >
              <Play className="h-4 w-4 text-[#9A3B26]" />
              Watch Grandma Cook
            </button>
          )}

          {!recipe.awaitingInstructions && recipe.steps.length > 0 && (
            <button
              type="button"
              onClick={() => setCookMode((p) => !p)}
              className={`inline-flex items-center gap-2 rounded-sm px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                cookMode
                  ? 'bg-[#3B5941] text-[#FAF6F0]'
                  : 'border border-[#261811]/20 bg-[#FFFDF9] text-[#261811] hover:bg-[#F2EBE0]'
              }`}
            >
              <ChefHat className="h-4 w-4" />
              {cookMode ? 'Exit Cook Mode' : 'Recreate This Dish'}
            </button>
          )}

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 rounded-sm border border-[#261811]/20 bg-[#FFFDF9] px-4 py-2 text-sm font-medium text-[#261811] hover:bg-[#F2EBE0] cursor-pointer"
          >
            {shareFeedback ? <Check className="h-4 w-4 text-[#3B5941]" /> : <Share2 className="h-4 w-4" />}
            {shareFeedback ? 'Link copied' : 'Share With Family'}
          </button>

          <button
            type="button"
            onClick={() =>
              onContributeForRecipe(
                recipe,
                recipe.awaitingInstructions ? 'Family Recipe' : 'Correction'
              )
            }
            className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-[#9A3B26] hover:underline cursor-pointer"
          >
            <Edit3 className="h-4 w-4" />
            {recipe.awaitingInstructions ? 'Contribute Recipe' : 'Submit a Correction'}
          </button>
        </div>
      </header>

      {/* Main Plate + Accession Metadata Grid */}
      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-sm border border-[#261811]/12 bg-[#EDE5D9]">
            <RecipePlateMedia recipe={recipe} aspectClass="aspect-[4/3]" />
          </div>
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            {recipe.imageCaption ? (
              <p className="font-serif text-xs italic text-[#7B6655]">{recipe.imageCaption}</p>
            ) : (
              <span className="text-xs text-[#7B6655]">No photograph attached yet.</span>
            )}
            {onUploadPhoto && (
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A3B26] hover:underline cursor-pointer">
                <Camera className="h-3.5 w-3.5" />
                {recipe.imageUrl ? 'Replace photo' : 'Upload dish photo'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />
              </label>
            )}
          </div>
          {photoError && <p className="mt-1 text-xs text-[#9A3B26]">{photoError}</p>}
        </div>

        <aside className="lg:col-span-5">
          <h2 className="font-serif text-xl font-medium text-[#261811] border-b border-[#261811]/12 pb-3">
            Accession Metadata
          </h2>
          <dl className="divide-y divide-[#261811]/10 text-sm">
            {[
              ['Origin & Community', `${recipe.state} · ${recipe.community}`],
              ['Historical Period', recipe.historicalPeriod || 'Documented household lineage'],
              ['Dietary Classification', recipe.dietary],
              ['Preparation Time', recipe.preparationTime || 'Not specified'],
              ['Cooking Time', recipe.cookingTime || 'Not specified'],
              ['Difficulty / Craft', recipe.difficulty || 'Not specified'],
              ['Servings', recipe.servings || 'Not specified'],
              ['Contributor', recipe.contributorName],
              ['Consent / Privacy', recipe.consentStatus],
            ].map(([label, val]) => (
              <div key={label} className="flex justify-between gap-4 py-3">
                <dt className="text-[#7B6655] shrink-0">{label}</dt>
                <dd className="text-right font-medium text-[#261811] capitalize">{val}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>

      {/* Fusion context panel if modern creation */}
      {recipe.isFusion && (
        <section className="mt-10 border border-[#9A3B26]/25 bg-[#F2EBE0]/60 p-6 sm:p-8 rounded-sm">
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#9A3B26]">
            Old Roots, New Plates — Modern Creation Notice
          </p>
          <p className="mt-2 text-sm text-[#5C4738]">
            This dish is a contemporary culinary interpretation inspired by traditional Indian
            ingredients—not a historical recipe.
          </p>
          <div className="mt-5 grid gap-6 sm:grid-cols-3 text-sm">
            <div>
              <h3 className="font-serif font-medium text-[#261811]">Traditional Inspiration</h3>
              <p className="mt-1 text-[#5C4738]">{recipe.traditionalInspiration}</p>
            </div>
            <div>
              <h3 className="font-serif font-medium text-[#261811]">Modern Technique</h3>
              <p className="mt-1 text-[#5C4738]">{recipe.modernTechnique}</p>
            </div>
            <div>
              <h3 className="font-serif font-medium text-[#261811]">What Makes It Unique</h3>
              <p className="mt-1 text-[#5C4738]">{recipe.whatMakesItUnique}</p>
            </div>
          </div>
        </section>
      )}

      <AlpanaDivider className="my-12" />

      {/* Two-column editorial essay + recipe instructions */}
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-8">
          <section>
            <h2 className="font-serif text-2xl font-medium text-[#261811]">Historical Context</h2>
            <p className="drop-cap mt-4 text-base leading-relaxed text-[#5C4738]">
              {recipe.historicalContext}
            </p>
          </section>

          {recipe.whyRare && (
            <section className="border-t border-[#261811]/12 pt-6">
              <h3 className="font-serif text-lg font-medium text-[#261811]">
                Why This Dish Is Becoming Rare
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5C4738]">{recipe.whyRare}</p>
            </section>
          )}

          {recipe.ingredients.length > 0 && (
            <section className="border-t border-[#261811]/12 pt-6">
              <h2 className="font-serif text-2xl font-medium text-[#261811]">Ingredients</h2>
              <ul className="mt-4 divide-y divide-[#261811]/10">
                {recipe.ingredients.map((item, i) => (
                  <li key={`${item.name}-${i}`} className="flex items-baseline justify-between gap-4 py-2.5 text-sm">
                    <div>
                      <span className="text-[#261811]">{item.name}</span>
                      {item.notes && (
                        <span className="block text-xs text-[#7B6655] italic">{item.notes}</span>
                      )}
                    </div>
                    <span className="shrink-0 font-mono text-xs text-[#5C4738] tabular-nums">
                      {item.quantity}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {recipe.traditionalUtensils.length > 0 && (
            <section className="border-t border-[#261811]/12 pt-6">
              <h3 className="font-serif text-lg font-medium text-[#261811]">
                Traditional Utensils
              </h3>
              <ul className="mt-3 space-y-1.5 text-sm text-[#5C4738]">
                {recipe.traditionalUtensils.map((u) => (
                  <li key={u}>— {u}</li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="lg:col-span-7 space-y-8">
          {recipe.awaitingInstructions || recipe.steps.length === 0 ? (
            <section className="border border-[#B57C1D]/35 bg-[#F5EAD2]/40 p-7 rounded-sm">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-[#9B6815] shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-serif text-2xl font-medium text-[#261811]">
                    {recipe.recipeId === 'khargosh-ka-mokal'
                      ? 'Historical Reference Record Only'
                      : 'Authentic Instructions Awaiting Verification'}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#5C4738]">
                    {recipe.contributionPrompt ||
                      'In keeping with ANDAAZ SE’s authenticity policy, we never fabricate or approximate missing ancestral recipes. If your family preserves this tradition, please contribute the verified steps.'}
                  </p>
                  {recipe.recipeId !== 'khargosh-ka-mokal' && (
                    <button
                      type="button"
                      onClick={() => onContributeForRecipe(recipe, 'Family Recipe')}
                      className="mt-5 inline-flex items-center gap-2 rounded-sm bg-[#9A3B26] px-5 py-2.5 text-sm font-medium text-[#FAF6F0] hover:bg-[#7D2D1C] cursor-pointer"
                    >
                      Contribute This Family Recipe
                    </button>
                  )}
                </div>
              </div>
            </section>
          ) : (
            <section>
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-medium text-[#261811]">
                  Preparation Method
                </h2>
                {cookMode && (
                  <span className="text-xs font-mono text-[#3B5941] tabular-nums">
                    {completedSteps.length}/{recipe.steps.length} steps complete
                  </span>
                )}
              </div>

              <ol className="mt-5 space-y-5">
                {recipe.steps.map((step, i) => {
                  const done = completedSteps.includes(i);
                  return (
                    <li
                      key={i}
                      onClick={() => cookMode && toggleStep(i)}
                      className={`flex gap-4 border-b border-[#261811]/10 pb-5 ${
                        cookMode ? 'cursor-pointer select-none' : ''
                      }`}
                    >
                      <span
                        className={`font-mono text-sm font-medium shrink-0 mt-0.5 tabular-nums ${
                          done ? 'text-[#3B5941] line-through' : 'text-[#9A3B26]'
                        }`}
                      >
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <p
                        className={`text-base leading-relaxed ${
                          done ? 'text-[#7B6655] line-through' : 'text-[#261811]'
                        }`}
                      >
                        {step}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </section>
          )}

          {recipe.originalTranscript && (
            <section className="border-t border-[#261811]/12 pt-6">
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7B6655]">
                Original Spoken Transcript · {recipe.originalLanguage || 'Oral Recording'}
              </p>
              <blockquote className="mt-3 border border-[#261811]/12 bg-[#F2EBE0]/65 p-5 font-serif text-base italic leading-relaxed text-[#261811]">
                {recipe.originalTranscript}
              </blockquote>
            </section>
          )}

          {recipe.grandmaTips && recipe.grandmaTips.length > 0 && (
            <section className="border-t border-[#261811]/12 pt-6">
              <h3 className="font-serif text-xl font-medium text-[#261811]">
                Grandma’s Special Tips
              </h3>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#5C4738]">
                {recipe.grandmaTips.map((tip, i) => (
                  <li key={i}>• {tip}</li>
                ))}
              </ul>
            </section>
          )}

          {recipe.variations && recipe.variations.length > 0 && (
            <section className="border-t border-[#261811]/12 pt-6">
              <h3 className="font-serif text-xl font-medium text-[#261811]">
                Household & Regional Variations
              </h3>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#5C4738]">
                {recipe.variations.map((v, i) => (
                  <li key={i}>• {v}</li>
                ))}
              </ul>
            </section>
          )}

          {recipe.foodSafetyNotes && (
            <section className="border-t border-[#261811]/12 pt-6">
              <h3 className="font-serif text-base font-medium text-[#261811]">
                Food Safety & Ethical Sourcing Note
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5C4738]">{recipe.foodSafetyNotes}</p>
            </section>
          )}

          <footer className="border-t border-[#261811]/12 pt-6 text-xs leading-relaxed text-[#7B6655]">
            <strong className="text-[#261811]">Source & Attribution:</strong>{' '}
            {recipe.sourceReferences}
          </footer>
        </div>
      </div>
    </article>
  );
}
