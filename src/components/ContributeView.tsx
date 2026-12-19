import React, { useState } from 'react';
import { CheckCircle2, Upload, AlertCircle, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { STATE_PROFILES } from '../data/states';
import type { ContributionRecord } from '../types';

interface ContributeViewProps {
  defaultDishName?: string;
  defaultState?: string;
  defaultType?: ContributionRecord['type'];
  targetRecipeId?: string;
  onSubmitted: (item: ContributionRecord) => void;
}

const TYPES: ContributionRecord['type'][] = [
  'Family Recipe',
  'Handwritten Photo',
  'Voice Recording',
  'Utensil Photo',
  'Interview',
  'Correction',
];

export function ContributeView({
  defaultDishName = '',
  defaultState = 'West Bengal',
  defaultType = 'Family Recipe',
  targetRecipeId,
  onSubmitted,
}: ContributeViewProps) {
  const [type, setType] = useState<ContributionRecord['type']>(defaultType);
  const [dishName, setDishName] = useState(defaultDishName);
  const [state, setState] = useState(defaultState);
  const [contributorName, setContributorName] = useState('');
  const [storytellerName, setStorytellerName] = useState('');
  const [relationship, setRelationship] = useState('');
  const [language, setLanguage] = useState('');
  const [notes, setNotes] = useState('');
  const [consentStatus, setConsentStatus] = useState<'public' | 'family' | 'private'>('public');
  const [fileName, setFileName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedItem, setSubmittedItem] = useState<ContributionRecord | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!dishName.trim() || !contributorName.trim() || notes.trim().length < 5) {
      setError('Please enter the dish name, your name, and a brief description or recipe note.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createContribution({
        type,
        dishName: dishName.trim(),
        state,
        contributorName: contributorName.trim(),
        storytellerName: storytellerName.trim() || undefined,
        relationship: relationship.trim() || undefined,
        language: language.trim() || undefined,
        notes: notes.trim(),
        consentStatus,
        targetRecipeId,
        mediaFileName: fileName || undefined,
      });
      setSubmittedItem(res.contribution);
      onSubmitted(res.contribution);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#261811]/12 pb-8">
        <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#9A3B26]">
          Generational Archive Contributions
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#261811] sm:text-5xl">
          Preserve a Family Recipe or Memory
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5C4738] sm:text-base">
          Share handwritten notebook photographs, voice recordings, heirloom utensil stories, or
          corrections to existing archival entries. You control exactly who can view your family’s
          contribution.
        </p>
      </div>

      {submittedItem ? (
        <div className="mt-10 border border-[#3B5941]/30 bg-[#E2E8DF]/40 p-8 rounded-sm space-y-4">
          <div className="flex items-center gap-2 text-[#3B5941]">
            <CheckCircle2 className="h-5 w-5" />
            <h2 className="font-serif text-2xl font-medium">Contribution Received</h2>
          </div>
          <p className="text-sm text-[#261811]">
            Thank you, <strong>{submittedItem.contributorName}</strong>. Your{' '}
            {submittedItem.type.toLowerCase()} for <strong>{submittedItem.dishName}</strong> is now
            listed in the Pending Review queue inside the Family Dashboard under{' '}
            <span className="capitalize font-medium">{submittedItem.consentStatus}</span> consent.
          </p>
          <button
            type="button"
            onClick={() => {
              setSubmittedItem(null);
              setDishName('');
              setNotes('');
              setFileName('');
            }}
            className="rounded-sm bg-[#261811] px-4 py-2 text-xs font-medium text-[#FAF6F0] cursor-pointer"
          >
            Submit Another Entry
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-10 border border-[#261811]/12 bg-[#FFFDF9] p-6 sm:p-8 rounded-sm space-y-6"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#5C4738] mb-1.5">
                Contribution Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as ContributionRecord['type'])}
                className="w-full rounded-sm border border-[#261811]/18 bg-[#FAF6F0] px-3 py-2 text-sm text-[#261811] focus:border-[#9A3B26] focus:outline-none"
              >
                {TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C4738] mb-1.5">
                State / Region
              </label>
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full rounded-sm border border-[#261811]/18 bg-[#FAF6F0] px-3 py-2 text-sm text-[#261811] focus:border-[#9A3B26] focus:outline-none"
              >
                {STATE_PROFILES.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#5C4738] mb-1.5">
                Dish Name *
              </label>
              <input
                type="text"
                required
                value={dishName}
                onChange={(e) => setDishName(e.target.value)}
                placeholder="e.g., Pur Bhora Chalkumro, Saat Padri, or Grandmother's winter khichdi"
                className="w-full rounded-sm border border-[#261811]/18 bg-[#FAF6F0] px-3 py-2 text-sm text-[#261811] focus:border-[#9A3B26] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C4738] mb-1.5">
                Your Name (Contributor Credit) *
              </label>
              <input
                type="text"
                required
                value={contributorName}
                onChange={(e) => setContributorName(e.target.value)}
                className="w-full rounded-sm border border-[#261811]/18 bg-[#FAF6F0] px-3 py-2 text-sm text-[#261811] focus:border-[#9A3B26] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C4738] mb-1.5">
                Storyteller / Elder Name (Optional)
              </label>
              <input
                type="text"
                value={storytellerName}
                onChange={(e) => setStorytellerName(e.target.value)}
                placeholder="e.g., Thamma, Dadi, Ammamma"
                className="w-full rounded-sm border border-[#261811]/18 bg-[#FAF6F0] px-3 py-2 text-sm text-[#261811] focus:border-[#9A3B26] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C4738] mb-1.5">
                Family Relationship / Community
              </label>
              <input
                type="text"
                value={relationship}
                onChange={(e) => setRelationship(e.target.value)}
                placeholder="e.g., Granddaughter, Bankura household"
                className="w-full rounded-sm border border-[#261811]/18 bg-[#FAF6F0] px-3 py-2 text-sm text-[#261811] focus:border-[#9A3B26] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C4738] mb-1.5">
                Language
              </label>
              <input
                type="text"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                placeholder="e.g., Bengali, Marathi, Kashmiri"
                className="w-full rounded-sm border border-[#261811]/18 bg-[#FAF6F0] px-3 py-2 text-sm text-[#261811] focus:border-[#9A3B26] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5C4738] mb-1.5">
              Recipe Instructions, Technique Notes, or Correction *
            </label>
            <textarea
              required
              rows={5}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Include exact proportions only where known; note any regional variations or utensils used…"
              className="w-full rounded-sm border border-[#261811]/18 bg-[#FAF6F0] p-3 text-sm text-[#261811] focus:border-[#9A3B26] focus:outline-none"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#5C4738] mb-1.5">
                Optional Attachment (Photo / Audio / Scan)
              </label>
              <label className="flex items-center gap-2 border border-dashed border-[#261811]/25 bg-[#FAF6F0] px-3 py-2.5 text-xs text-[#5C4738] hover:border-[#9A3B26] rounded-sm cursor-pointer">
                <Upload className="h-4 w-4 text-[#9A3B26]" />
                <span className="truncate">{fileName || 'Attach handwritten page, utensil photo, or audio'}</span>
                <input
                  type="file"
                  accept="image/*,audio/*,video/*"
                  className="hidden"
                  onChange={(e) => setFileName(e.target.files?.[0]?.name || '')}
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C4738] mb-1.5">
                Consent & Visibility
              </label>
              <select
                value={consentStatus}
                onChange={(e) => setConsentStatus(e.target.value as 'public' | 'family' | 'private')}
                className="w-full rounded-sm border border-[#261811]/18 bg-[#FAF6F0] px-3 py-2.5 text-sm text-[#261811] focus:border-[#9A3B26] focus:outline-none"
              >
                <option value="public">Public (Share inside the open museum)</option>
                <option value="family">Family Only (Restricted household circle)</option>
                <option value="private">Private (Personal archive draft)</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-sm border border-[#9A3B26]/30 bg-[#9A3B26]/5 p-3 text-xs text-[#7D2D1C]">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#9A3B26] px-6 py-3 text-sm font-medium text-[#FAF6F0] hover:bg-[#7D2D1C] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Submit Contribution for Review
          </button>
        </form>
      )}
    </div>
  );
}
