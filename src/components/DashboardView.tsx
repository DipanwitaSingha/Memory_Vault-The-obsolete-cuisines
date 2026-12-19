import React, { useState } from 'react';
import { Trash2, Check, AlertCircle } from 'lucide-react';
import type { AppView, ContributionRecord, RecipeRecord } from '../types';
import { RecipeCard } from './RecipeCard';

interface DashboardViewProps {
  recipes: RecipeRecord[];
  savedIds: string[];
  contributions: ContributionRecord[];
  onToggleSave: (id: string) => void;
  onSelectRecipe: (recipe: RecipeRecord) => void;
  onDeleteRecipe: (id: string) => void;
  onUpdateContributionStatus: (id: string, status: ContributionRecord['status']) => void;
  onNavigate: (view: AppView) => void;
}

type DashTab = 'saved' | 'family' | 'contributions';

export function DashboardView({
  recipes,
  savedIds,
  contributions,
  onToggleSave,
  onSelectRecipe,
  onDeleteRecipe,
  onUpdateContributionStatus,
  onNavigate,
}: DashboardViewProps) {
  const [tab, setTab] = useState<DashTab>('saved');

  const savedRecipes = recipes.filter((r) => savedIds.includes(r.recipeId));
  const familyRecipes = recipes.filter((r) => r.recordedByGrandma || r.consentStatus !== 'public');
  const pendingCount = contributions.filter((c) => c.status === 'Pending Review').length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#261811]/12 pb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#9A3B26]">
            Personal & Family Stewardship
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-[#261811] sm:text-5xl">
            My Culinary Archive
          </h1>
          <p className="mt-2 text-sm text-[#5C4738]">
            Manage saved heirloom recipes, family recordings, pending community approvals, and
            consent revocation.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('kitchen')}
          className="rounded-sm bg-[#9A3B26] px-4 py-2.5 text-sm font-medium text-[#FAF6F0] hover:bg-[#7D2D1C] cursor-pointer whitespace-nowrap"
        >
          Record New Memory
        </button>
      </div>

      {/* Overview metrics row */}
      <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4 border-b border-[#261811]/12 pb-8">
        <div>
          <p className="font-mono text-3xl font-medium text-[#261811] tabular-nums">
            {savedRecipes.length}
          </p>
          <p className="mt-1 text-xs text-[#7B6655]">Saved Recipes</p>
        </div>
        <div>
          <p className="font-mono text-3xl font-medium text-[#261811] tabular-nums">
            {familyRecipes.length}
          </p>
          <p className="mt-1 text-xs text-[#7B6655]">Family-Recorded Entries</p>
        </div>
        <div>
          <p className="font-mono text-3xl font-medium text-[#261811] tabular-nums">
            {contributions.length}
          </p>
          <p className="mt-1 text-xs text-[#7B6655]">Contribution History</p>
        </div>
        <div>
          <p className="font-mono text-3xl font-medium text-[#9A3B26] tabular-nums">
            {pendingCount}
          </p>
          <p className="mt-1 text-xs text-[#7B6655]">Pending Approvals</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-[#261811]/12 pb-4">
        {[
          { id: 'saved' as const, label: `Saved Recipes (${savedRecipes.length})` },
          { id: 'family' as const, label: `Family Archive (${familyRecipes.length})` },
          { id: 'contributions' as const, label: `Contributions & Review (${contributions.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-sm px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              tab === t.id
                ? 'bg-[#261811] text-[#FAF6F0]'
                : 'bg-[#F2EBE0] text-[#5C4738] hover:text-[#261811]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-8">
        {tab === 'saved' && (
          savedRecipes.length === 0 ? (
            <div className="border border-[#261811]/12 bg-[#FFFDF9] p-10 text-center rounded-sm">
              <p className="font-serif text-xl text-[#261811]">No saved recipes yet</p>
              <p className="mt-2 text-sm text-[#5C4738]">
                Bookmark any dish inside the Forgotten Food Archive to keep it ready for cooking.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('archive')}
                className="mt-4 rounded-sm bg-[#261811] px-4 py-2 text-xs font-medium text-[#FAF6F0] cursor-pointer"
              >
                Explore Archive
              </button>
            </div>
          ) : (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {savedRecipes.map((recipe) => (
                <RecipeCard
                  key={recipe.recipeId}
                  recipe={recipe}
                  isSaved
                  onToggleSave={onToggleSave}
                  onSelect={onSelectRecipe}
                />
              ))}
            </div>
          )
        )}

        {tab === 'family' && (
          <div className="space-y-4">
            {familyRecipes.map((recipe) => (
              <div
                key={recipe.recipeId}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#261811]/12 bg-[#FFFDF9] p-5 rounded-sm"
              >
                <div>
                  <p className="text-xs text-[#7B6655]">
                    <span className="font-mono text-[#9A3B26]">{recipe.accessionNo}</span> ·{' '}
                    {recipe.state} · Consent: <span className="capitalize">{recipe.consentStatus}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectRecipe(recipe)}
                    className="mt-1 font-serif text-xl font-medium text-[#261811] hover:text-[#9A3B26] text-left cursor-pointer"
                  >
                    {recipe.dishName}
                  </button>
                  <p className="mt-1 text-xs text-[#5C4738]">
                    Credit: {recipe.contributorName}
                  </p>
                </div>

                {recipe.recipeId !== 'gajar-ka-halwa-family' && (
                  <button
                    type="button"
                    onClick={() => onDeleteRecipe(recipe.recipeId)}
                    className="inline-flex items-center gap-1.5 rounded-sm border border-[#9A3B26]/30 px-3 py-1.5 text-xs font-medium text-[#9A3B26] hover:bg-[#9A3B26] hover:text-[#FAF6F0] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-center"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Revoke & Remove
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === 'contributions' && (
          <div className="space-y-4">
            {contributions.map((item) => (
              <div
                key={item.contributionId}
                className="border border-[#261811]/12 bg-[#FFFDF9] p-5 rounded-sm flex flex-col gap-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-xs text-[#7B6655]">
                      {item.type} · {item.state} · Consent:{' '}
                      <span className="capitalize">{item.consentStatus}</span> · Status:{' '}
                      <strong className="text-[#261811]">{item.status}</strong>
                    </p>
                    <h3 className="mt-1 font-serif text-xl font-medium text-[#261811]">
                      {item.dishName}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.status !== 'Approved' && (
                      <button
                        type="button"
                        onClick={() => onUpdateContributionStatus(item.contributionId, 'Approved')}
                        className="inline-flex items-center gap-1 rounded-sm bg-[#3B5941] px-3 py-1.5 text-xs font-medium text-[#FAF6F0] hover:bg-[#2F4734] cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approve
                      </button>
                    )}
                    {item.status !== 'Needs Verification' && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateContributionStatus(item.contributionId, 'Needs Verification')
                        }
                        className="inline-flex items-center gap-1 rounded-sm border border-[#261811]/20 px-3 py-1.5 text-xs font-medium text-[#5C4738] hover:bg-[#F2EBE0] cursor-pointer"
                      >
                        <AlertCircle className="h-3.5 w-3.5" />
                        Flag for Verification
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-[#5C4738]">{item.notes}</p>
                <p className="text-xs text-[#7B6655]">
                  Submitted by {item.contributorName}
                  {item.storytellerName ? ` · Storyteller: ${item.storytellerName}` : ''}
                  {item.mediaFileName ? ` · File: ${item.mediaFileName}` : ''}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
