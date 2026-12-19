import React, { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { api } from './services/api';
import { INITIAL_RECIPES, INITIAL_CONTRIBUTIONS } from './data/recipes';
import type { AppView, ContributionRecord, RecipeRecord, SystemStatus } from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { ArchiveView } from './components/ArchiveView';
import { RecipeDetailView } from './components/RecipeDetailView';
import { IndiaAtlasView } from './components/IndiaAtlasView';
import { FusionView } from './components/FusionView';
import { GrandmasKitchenView } from './components/GrandmasKitchenView';
import { ContributeView } from './components/ContributeView';
import { DashboardView } from './components/DashboardView';
import { AwsGuideView } from './components/AwsGuideView';
import { AndazAIChat } from './components/AndazAIChat';
import { DropBuildShowcase } from './components/DropBuildShowcase';

const SAVED_STORAGE_KEY = 'andaaz_se_saved_recipes_v1';
const PHOTOS_STORAGE_KEY = 'andaaz_se_custom_photos_v1';

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [recipes, setRecipes] = useState<RecipeRecord[]>(INITIAL_RECIPES);
  const [contributions, setContributions] = useState<ContributionRecord[]>(INITIAL_CONTRIBUTIONS);
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeRecord | null>(null);
  const [atlasInitialState, setAtlasInitialState] = useState<string>('West Bengal');
  const [contributeDefaults, setContributeDefaults] = useState<{
    dishName?: string;
    state?: string;
    type?: ContributionRecord['type'];
    targetRecipeId?: string;
  }>({});

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : ['gajar-ka-halwa-family', 'gokul-pitha'];
    } catch {
      return ['gajar-ka-halwa-family', 'gokul-pitha'];
    }
  });

  const [customPhotos, setCustomPhotos] = useState<Record<string, string>>(() => {
    try {
      const raw = localStorage.getItem(PHOTOS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // ignore storage quota failures
    }
  }, [savedIds]);

  const handleUploadPhoto = (recipeId: string, dataUrl: string) => {
    setCustomPhotos((prev) => {
      const next = { ...prev, [recipeId]: dataUrl };
      try {
        localStorage.setItem(PHOTOS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota exceeded
      }
      return next;
    });
    setRecipes((prev) =>
      prev.map((r) =>
        r.recipeId === recipeId
          ? { ...r, imageUrl: dataUrl, imageCaption: r.imageCaption || 'Family-uploaded archival photograph.' }
          : r
      )
    );
    setSelectedRecipe((prev) =>
      prev && prev.recipeId === recipeId
        ? { ...prev, imageUrl: dataUrl, imageCaption: prev.imageCaption || 'Family-uploaded archival photograph.' }
        : prev
    );
  };

  useEffect(() => {
    api.getStatus().then(setStatus).catch(() => {});
    api
      .getRecipes({ includePrivate: true })
      .then((res) => {
        if (res.recipes?.length) {
          setRecipes(
            res.recipes.map((r) =>
              customPhotos[r.recipeId]
                ? { ...r, imageUrl: customPhotos[r.recipeId] }
                : r
            )
          );
        }
      })
      .catch(() => {});
    api
      .getContributions()
      .then((res) => {
        if (res.contributions) setContributions(res.contributions);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const navigate = (nextView: AppView) => {
    if (nextView === 'contribute' && view !== 'detail') {
      setContributeDefaults({});
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectRecipe = (recipe: RecipeRecord) => {
    setSelectedRecipe(recipe);
    setView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToState = (stateName: string) => {
    setAtlasInitialState(stateName);
    setView('atlas');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContributeForRecipe = (
    recipe: RecipeRecord,
    type: 'Correction' | 'Family Recipe'
  ) => {
    setContributeDefaults({
      dishName: recipe.dishName,
      state: recipe.state,
      type,
      targetRecipeId: recipe.recipeId,
    });
    setView('contribute');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRecipeSaved = (newRecipe: RecipeRecord) => {
    setRecipes((prev) => [newRecipe, ...prev]);
    setSavedIds((prev) => (prev.includes(newRecipe.recipeId) ? prev : [newRecipe.recipeId, ...prev]));
  };

  const handleDeleteRecipe = async (id: string) => {
    try {
      await api.deleteRecipe(id);
      setRecipes((prev) => prev.filter((r) => r.recipeId !== id));
      setSavedIds((prev) => prev.filter((sid) => sid !== id));
    } catch {
      // Remove locally only if already absent
    }
  };

  const handleContributionSubmitted = (item: ContributionRecord) => {
    setContributions((prev) => [item, ...prev]);
  };

  const handleUpdateContributionStatus = async (
    id: string,
    nextStatus: ContributionRecord['status']
  ) => {
    try {
      const res = await api.updateContributionStatus(id, nextStatus);
      setContributions((prev) =>
        prev.map((c) => (c.contributionId === id ? res.contribution : c))
      );
    } catch {
      // leave state unchanged on error
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#FAF6F0] text-[#261811]">
        <Header currentView={view} onNavigate={navigate} />

        <main className="flex-1">
          {view === 'home' && (
            <HomeView
              recipes={recipes.filter((r) => r.consentStatus !== 'private')}
              savedIds={savedIds}
              onToggleSave={toggleSave}
              onSelectRecipe={handleSelectRecipe}
              onNavigate={navigate}
              onJumpToState={handleJumpToState}
            />
          )}

          {view === 'archive' && (
            <ArchiveView
              recipes={recipes.filter((r) => r.consentStatus !== 'private')}
              savedIds={savedIds}
              onToggleSave={toggleSave}
              onSelectRecipe={handleSelectRecipe}
            />
          )}

          {view === 'detail' && selectedRecipe && (
            <RecipeDetailView
              recipe={selectedRecipe}
              isSaved={savedIds.includes(selectedRecipe.recipeId)}
              onToggleSave={toggleSave}
              onBack={() => navigate('archive')}
              onContributeForRecipe={handleContributeForRecipe}
              onOpenKitchen={() => navigate('kitchen')}
              onUploadPhoto={handleUploadPhoto}
            />
          )}

          {view === 'showcase' && (
            <DropBuildShowcase
              recipes={recipes.filter((r) => r.consentStatus !== 'private')}
              savedIds={savedIds}
              onToggleSave={toggleSave}
              onSelectRecipe={handleSelectRecipe}
              onExit={() => navigate('home')}
            />
          )}

          {view === 'atlas' && (
            <IndiaAtlasView
              recipes={recipes.filter((r) => r.consentStatus !== 'private')}
              savedIds={savedIds}
              onToggleSave={toggleSave}
              onSelectRecipe={handleSelectRecipe}
              initialState={atlasInitialState}
            />
          )}

          {view === 'fusion' && (
            <FusionView
              recipes={recipes.filter((r) => r.consentStatus !== 'private')}
              savedIds={savedIds}
              onToggleSave={toggleSave}
              onSelectRecipe={handleSelectRecipe}
            />
          )}

          {view === 'kitchen' && (
            <GrandmasKitchenView
              status={status}
              onRecipeSaved={handleRecipeSaved}
              onOpenAwsGuide={() => navigate('aws-guide')}
            />
          )}

          {view === 'contribute' && (
            <ContributeView
              key={`${contributeDefaults.targetRecipeId || 'new'}-${contributeDefaults.type || 'family'}`}
              defaultDishName={contributeDefaults.dishName}
              defaultState={contributeDefaults.state}
              defaultType={contributeDefaults.type}
              targetRecipeId={contributeDefaults.targetRecipeId}
              onSubmitted={handleContributionSubmitted}
            />
          )}

          {view === 'dashboard' && (
            <DashboardView
              recipes={recipes}
              savedIds={savedIds}
              contributions={contributions}
              onToggleSave={toggleSave}
              onSelectRecipe={handleSelectRecipe}
              onDeleteRecipe={handleDeleteRecipe}
              onUpdateContributionStatus={handleUpdateContributionStatus}
              onNavigate={navigate}
            />
          )}

          {view === 'aws-guide' && <AwsGuideView status={status} />}
        </main>

        <Footer onNavigate={navigate} status={status} />

        {view !== 'showcase' && (
          <AndazAIChat recipes={recipes} onSelectRecipe={handleSelectRecipe} />
        )}
      </div>
    </MotionConfig>
  );
}
