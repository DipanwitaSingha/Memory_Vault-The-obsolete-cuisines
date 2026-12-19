import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Mic, BookOpen, MapPin, Sparkles } from 'lucide-react';
import type { AppView, RecipeRecord } from '../types';
import { IMG_HERO_GRANDMA } from '../data/recipes';
import { AlpanaDivider, AlpanaRosette, RecipePlateMedia } from './AlpanaMotif';
import { RecipeCard } from './RecipeCard';

interface HomeViewProps {
  recipes: RecipeRecord[];
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onSelectRecipe: (recipe: RecipeRecord) => void;
  onNavigate: (view: AppView) => void;
  onJumpToState: (stateName: string) => void;
}

const REGION_HIGHLIGHTS = [
  { name: 'West Bengal', note: 'Poush Parbon pithas & nolen gur craft' },
  { name: 'Kashmir', note: 'Sun-dried Hokh Syun & lake nadru' },
  { name: 'Odisha', note: 'Temple chhena sweets & turmeric leaves' },
  { name: 'Sikkim & Northeast', note: 'Fermented gundruk & wild sisnu broths' },
  { name: 'Rajasthan', note: 'Desert ker sangri & royal manuscripts' },
  { name: 'Kerala', note: 'Onam ada pradhaman & coconut emulsions' },
];

export function HomeView({
  recipes,
  savedIds,
  onToggleSave,
  onSelectRecipe,
  onNavigate,
  onJumpToState,
}: HomeViewProps) {
  const recipeOfDay = recipes.find((r) => r.recipeId === 'gajar-ka-halwa-family') || recipes[0];
  const archiveShowcase = recipes
    .filter((r) => !r.isFusion && r.recipeId !== recipeOfDay?.recipeId)
    .slice(0, 6);
  const fusionShowcase = recipes.filter((r) => r.isFusion).slice(0, 3);
  const awaitingCount = recipes.filter((r) => r.awaitingInstructions).length;
  const familyCount = recipes.filter((r) => r.recordedByGrandma).length;

  return (
    <div className="w-full">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#1F130D] text-[#FAF6F0]">
        <div className="absolute inset-0">
          <img
            src={IMG_HERO_GRANDMA}
            alt="Elderly Indian grandmother gently stirring food in a hammered brass kadai inside a sunlit traditional kitchen"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1A100A]/92 via-[#1A100A]/68 to-[#1A100A]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A100A]/80 via-transparent to-[#1A100A]/25" />
        </div>

        {/* Subtle animated botanical alpana accent */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, rotate: -6 }}
          animate={{ opacity: 0.14, rotate: 0 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute -right-12 top-16 hidden lg:block text-[#F5EAD2]"
        >
          <AlpanaRosette size={240} />
        </motion.div>

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8 lg:py-36">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl"
          >
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#E6C99B]">
              Digital Museum of Indian Culinary Heritage
            </p>
            <h1 className="mt-5 font-serif text-4xl font-medium leading-[1.08] tracking-tight text-[#FAF6F0] sm:text-5xl lg:text-6xl">
              Some Recipes Are Too Precious to Be Forgotten.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#E9DFD3] sm:text-lg">
              Every grandmother has a recipe worth remembering. Every kitchen holds a story worth
              preserving. Let’s save them before they disappear.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('archive')}
                className="inline-flex items-center gap-2 rounded-sm bg-[#FAF6F0] px-5 py-3 text-sm font-semibold text-[#261811] transition-colors hover:bg-[#EAE0D2] cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="h-4 w-4" />
                Explore Forgotten Recipes
              </button>
              <button
                type="button"
                onClick={() => onNavigate('showcase')}
                className="inline-flex items-center gap-2 rounded-sm border border-[#FAF6F0]/45 bg-[#261811]/35 px-5 py-3 text-sm font-medium text-[#FAF6F0] backdrop-blur-xs transition-colors hover:bg-[#FAF6F0]/15 cursor-pointer whitespace-nowrap"
              >
                Watch Dish Showcase
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contribute')}
                className="inline-flex items-center gap-2 px-3 py-3 text-sm font-medium text-[#FAF6F0]/90 underline-offset-4 hover:underline cursor-pointer whitespace-nowrap"
              >
                Preserve a Family Recipe
              </button>
              <button
                type="button"
                onClick={() => onNavigate('kitchen')}
                className="inline-flex items-center gap-2 px-3 py-3 text-sm font-medium text-[#E6C99B] underline-offset-4 hover:underline cursor-pointer whitespace-nowrap"
              >
                <Mic className="h-4 w-4" />
                Enter Grandma’s Kitchen
              </button>
            </div>
          </motion.div>
        </div>

        {/* Quiet archival metrics strip */}
        <div className="relative border-t border-[#FAF6F0]/15 bg-[#1A100A]/75 backdrop-blur-xs">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-5 sm:grid-cols-4 sm:px-6 lg:px-8">
            <div>
              <p className="font-mono text-2xl font-medium text-[#FAF6F0] tabular-nums">{recipes.length}</p>
              <p className="mt-0.5 text-xs text-[#D3C4B4]">Catalogued Archive Entries</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-medium text-[#FAF6F0] tabular-nums">19</p>
              <p className="mt-0.5 text-xs text-[#D3C4B4]">Regional Culinary Traditions</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-medium text-[#FAF6F0] tabular-nums">{familyCount}</p>
              <p className="mt-0.5 text-xs text-[#D3C4B4]">Family-Recorded Heirlooms</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-medium text-[#FAF6F0] tabular-nums">{awaitingCount}</p>
              <p className="mt-0.5 text-xs text-[#D3C4B4]">Open Calls Awaiting Families</p>
            </div>
          </div>
        </div>
      </section>

      {/* A. RECIPE OF THE DAY */}
      {recipeOfDay && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid items-stretch gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 flex flex-col">
              <button
                type="button"
                onClick={() => onSelectRecipe(recipeOfDay)}
                className="group h-full overflow-hidden rounded-sm border border-[#261811]/12 bg-[#EDE5D9] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A3B26]"
              >
                <RecipePlateMedia recipe={recipeOfDay} aspectClass="aspect-[4/3] lg:h-full" />
              </button>
              {recipeOfDay.imageCaption && (
                <p className="mt-2.5 font-serif text-xs italic text-[#7B6655]">
                  {recipeOfDay.imageCaption}
                </p>
              )}
            </div>

            <div className="lg:col-span-5 flex flex-col justify-center">
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#9A3B26]">
                Recipe of the Day · {recipeOfDay.accessionNo}
              </p>
              <h2 className="mt-3 font-serif text-3xl font-medium leading-tight text-[#261811] sm:text-4xl">
                {recipeOfDay.dishName}
              </h2>
              <p className="mt-2 text-sm text-[#7B6655]">
                {recipeOfDay.state} · {recipeOfDay.authenticityStatus} · {recipeOfDay.cookingTime}
              </p>

              <p className="drop-cap mt-6 text-base leading-relaxed text-[#5C4738]">
                {recipeOfDay.historicalContext}
              </p>

              {recipeOfDay.familyStory && (
                <blockquote className="mt-6 border-t border-b border-[#261811]/12 py-4 font-serif text-base italic leading-relaxed text-[#261811]">
                  “{recipeOfDay.familyStory}”
                  <footer className="mt-2 not-italic font-sans text-xs text-[#7B6655]">
                    — {recipeOfDay.contributorName}
                  </footer>
                </blockquote>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onSelectRecipe(recipeOfDay)}
                  className="inline-flex items-center gap-2 rounded-sm bg-[#261811] px-5 py-2.5 text-sm font-medium text-[#FAF6F0] transition-colors hover:bg-[#9A3B26] cursor-pointer"
                >
                  Open Archival Entry
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('kitchen')}
                  className="text-sm font-medium text-[#9A3B26] hover:underline cursor-pointer"
                >
                  Try 3-min Demo Studio
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AlpanaDivider />
      </div>

      {/* B. THE FORGOTTEN FOOD ARCHIVE */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#7B6655]">
              Curated Specimen Collection
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[#261811] sm:text-4xl">
              The Forgotten Food Archive
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#5C4738]">
              Documented regional recipes alongside open archival records inviting families to
              preserve endangered culinary knowledge before it fades.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('archive')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9A3B26] hover:text-[#7D2D1C] cursor-pointer whitespace-nowrap shrink-0"
          >
            Browse full archive ({recipes.filter((r) => !r.isFusion).length})
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {archiveShowcase.map((recipe) => (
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

      {/* C. GRANDMA'S KITCHEN CALLOUT */}
      <section className="my-10 border-y border-[#261811]/12 bg-[#F2EBE0] alpana-bg">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#9A3B26]">
              Oral History Recording Studio
            </p>
            <h2 className="mt-3 font-serif text-3xl font-medium leading-tight text-[#261811] sm:text-4xl">
              Grandma’s Kitchen — Record a Memory
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#5C4738]">
              Capture your grandmother’s hands, voice, and kitchen wisdom right in the browser or
              upload an existing cooking video. Our workflow preserves the original recording,
              converts speech to editable text, and extracts a structured recipe without inventing
              missing quantities or shortcuts.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('kitchen')}
                className="inline-flex items-center gap-2 rounded-sm bg-[#9A3B26] px-5 py-3 text-sm font-medium text-[#FAF6F0] transition-colors hover:bg-[#7D2D1C] cursor-pointer"
              >
                <Mic className="h-4 w-4" />
                Open Recording Studio
              </button>
              <button
                type="button"
                onClick={() => onNavigate('aws-guide')}
                className="inline-flex items-center gap-2 rounded-sm border border-[#261811]/25 px-5 py-3 text-sm font-medium text-[#261811] hover:bg-[#261811]/5 cursor-pointer"
              >
                View AWS Architecture
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <ol className="space-y-4 border-t border-[#261811]/12 pt-5">
              {[
                { num: '01', title: 'Upload or Record', desc: 'Secure media capture with explicit consent controls (public, family, or private) via S3-ready validation.' },
                { num: '02', title: 'Transcribe & Review', desc: 'Convert spoken instructions across Indian languages into editable transcripts with manual correction.' },
                { num: '03', title: 'Grounded Extraction', desc: 'Extract ingredients, utensils, tips, and steps into DynamoDB-aligned JSON—marking unknowns as “Not specified”.' },
                { num: '04', title: 'Family Approval', desc: 'Inspect side by side with the original recording and publish with a “Recorded by Grandma” credit.' },
              ].map((step) => (
                <li key={step.num} className="grid grid-cols-12 gap-4 border-b border-[#261811]/10 pb-4">
                  <span className="col-span-2 font-mono text-xs font-medium text-[#9A3B26] pt-1">
                    {step.num}
                  </span>
                  <div className="col-span-10">
                    <h3 className="font-serif text-lg font-medium text-[#261811]">{step.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#5C4738]">{step.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* D. EXPLORE INDIA THROUGH FOOD */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#7B6655]">
              Interactive Regional Atlas
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[#261811] sm:text-4xl">
              Explore India Through Food
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#5C4738]">
              From Himalayan fermented wild nettle soups to sun-dried desert pods and Poush Parbon
              rice-paste pithas, click any region to explore indigenous ingredients and preserved
              techniques.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('atlas')}
              className="mt-6 inline-flex items-center gap-2 rounded-sm bg-[#3B5941] px-5 py-2.5 text-sm font-medium text-[#FAF6F0] hover:bg-[#2F4734] transition-colors cursor-pointer"
            >
              <MapPin className="h-4 w-4" />
              Open Interactive Map
            </button>
          </div>

          <div className="lg:col-span-8 grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {REGION_HIGHLIGHTS.map((reg) => (
              <button
                key={reg.name}
                type="button"
                onClick={() => onJumpToState(reg.name)}
                className="group flex items-baseline justify-between gap-4 border-b border-[#261811]/12 pb-4 text-left hover:border-[#9A3B26] transition-colors cursor-pointer"
              >
                <div>
                  <h3 className="font-serif text-xl font-medium text-[#261811] group-hover:text-[#9A3B26] transition-colors">
                    {reg.name}
                  </h3>
                  <p className="mt-1 text-sm text-[#5C4738]">{reg.note}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#7B6655] group-hover:text-[#9A3B26] transition-transform group-hover:translate-x-1" />
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AlpanaDivider />
      </div>

      {/* E. THE FUSION KITCHEN */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#7B6655]">
              Modern Creations · Clearly Distinguished from Historical Records
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[#261811] sm:text-4xl">
              Old Roots, New Plates
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#5C4738]">
              Contemporary Indo-Western plates honouring ancestral ingredients like nolen gur,
              khorisa, black sesame, and heirloom millets.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('fusion')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9A3B26] hover:underline cursor-pointer whitespace-nowrap"
          >
            Explore Fusion Kitchen
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {fusionShowcase.map((recipe) => (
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

      {/* F & G. PRESERVE A MEMORY & OUR MISSION */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 border border-[#261811]/12 bg-[#FFFDF9] p-8 sm:p-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#9A3B26]">
              Our Mission · Preserve a Memory
            </p>
            <h2 className="mt-3 font-serif text-3xl font-medium text-[#261811] sm:text-4xl">
              Keeping Ancestral Kitchens Alive for Tomorrow’s Generations
            </h2>
            <p className="mt-4 max-w-prose text-base leading-relaxed text-[#5C4738]">
              Across India, thousands of hyper-local dishes, seasonal drying traditions, handwritten
              notebooks, and oral cooking rhythms vanish quietly each decade. ANDAAZ SE combines
              museum-grade documentation with approachable AI tools so families can preserve their
              own heritage accurately, respectfully, and on their own privacy terms.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('contribute')}
                className="inline-flex items-center gap-2 rounded-sm bg-[#261811] px-5 py-2.5 text-sm font-medium text-[#FAF6F0] hover:bg-[#9A3B26] transition-colors cursor-pointer"
              >
                Submit a Family Recipe
              </button>
              <button
                type="button"
                onClick={() => onNavigate('archive')}
                className="inline-flex items-center gap-2 rounded-sm border border-[#261811]/25 px-5 py-2.5 text-sm font-medium text-[#261811] hover:bg-[#F2EBE0] transition-colors cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-[#9A3B26]" />
                View Open Archival Calls
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-center border-t lg:border-t-0 lg:border-l border-[#261811]/12 pt-8 lg:pt-0 lg:pl-10">
            <p className="font-serif text-2xl italic leading-snug text-[#261811]">
              “Technology should not replace our traditions. It should preserve them.”
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#7B6655]">
              Every archival entry clearly declares its source, community attribution, and
              verification state—ensuring cultural memory is honoured without guesswork.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
