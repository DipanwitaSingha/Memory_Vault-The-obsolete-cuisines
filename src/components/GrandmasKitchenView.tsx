import React, { useRef, useState } from 'react';
import {
  Mic,
  Square,
  Upload,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Plus,
  Trash2,
  FileAudio,
  Video,
  ArrowRight,
} from 'lucide-react';
import { api } from '../services/api';
import type { ExtractedRecipeDraft, RecipeRecord, SystemStatus } from '../types';
import { STATE_PROFILES } from '../data/states';

interface GrandmasKitchenViewProps {
  status: SystemStatus | null;
  onRecipeSaved: (recipe: RecipeRecord) => void;
  onOpenAwsGuide: () => void;
}

const DEMO_TRANSCRIPT = `Beta, winter red carrots have finally come to the market. Today I am making my mother's Gajar Ka Halwa in the old brass kadai. Wash and peel one kilo of sweet desi red carrots and grate them by hand—never use the mixer, or it becomes mush. Warm two spoons of homemade desi ghee in the heavy kadai and fry the carrots gently until the kitchen smells sweet. Pour in one litre of full-fat milk and let it cook slowly on low flame. Keep scraping the sides so the milk turns into little soft flecks of khoya by itself. Don't put sugar early or the carrots turn hard. Once the milk dries up completely—it takes around forty minutes—add sugar to taste and a little more ghee. Crush six green cardamom pods fresh in the mortar right at the end and scatter toasted cashews and pistachios. Remember, patience is the only secret ingredient.`;

export function GrandmasKitchenView({
  status,
  onRecipeSaved,
  onOpenAwsGuide,
}: GrandmasKitchenViewProps) {
  // Metadata fields
  const [storytellerName, setStorytellerName] = useState('Dida');
  const [contributorName, setContributorName] = useState('');
  const [dishName, setDishName] = useState('');
  const [selectedState, setSelectedState] = useState('West Bengal');
  const [language, setLanguage] = useState('Bengali / Hindi / English');
  const [familyStory, setFamilyStory] = useState('');
  const [consentStatus, setConsentStatus] = useState<'public' | 'family' | 'private'>('public');

  // Media upload / recording state
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoName, setVideoName] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [presignNote, setPresignNote] = useState<{ mode: string; s3ObjectKey: string; message: string } | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingError, setRecordingError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Transcript & AI extraction state
  const [transcript, setTranscript] = useState('');
  const [transcribing, setTranscribing] = useState(false);
  const [transcribeNotice, setTranscribeNotice] = useState<string | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [engineUsed, setEngineUsed] = useState<string | null>(null);

  // Structured draft editable preview
  const [draft, setDraft] = useState<ExtractedRecipeDraft | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedRecipe, setSavedRecipe] = useState<RecipeRecord | null>(null);

  const loadHackathonDemo = () => {
    setStorytellerName('Dida (Maternal Grandmother)');
    setContributorName('Dipanwita Singha');
    setDishName('Family-Style Gajar Ka Halwa');
    setSelectedState('Punjab & Haryana');
    setLanguage('English / Bengali / Hindi');
    setFamilyStory('Every winter evening when the brass kadai came down from the shelf, the whole house smelled of warm milk and freshly crushed green cardamom.');
    setTranscript(DEMO_TRANSCRIPT);
    setPresignNote({
      mode: 'demo',
      s3ObjectKey: 'uploads/video/demo-dida_gajar_halwa_3min.mp4',
      message: 'Demo Sample Loaded: Transcript ready for structured recipe extraction.',
    });
    setExtractError(null);
    setTranscribeNotice(null);
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'video' | 'audio'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setExtractError(null);
    setRecordingError(null);

    try {
      const presign = await api.presignUpload({
        fileName: file.name,
        mimeType: file.type || (kind === 'video' ? 'video/mp4' : 'audio/mpeg'),
        sizeBytes: file.size,
        mediaKind: kind,
      });
      setPresignNote(presign);

      const objectUrl = URL.createObjectURL(file);
      if (kind === 'video') {
        setVideoUrl(objectUrl);
        setVideoName(file.name);
      } else {
        setAudioUrl(objectUrl);
        setAudioFile(file);
      }
    } catch (err) {
      setExtractError(err instanceof Error ? err.message : 'File validation failed.');
    }
  };

  const startRecording = async () => {
    setRecordingError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const recordedFile = new File([blob], `grandma-recording-${Date.now()}.webm`, {
          type: 'audio/webm',
        });
        setAudioFile(recordedFile);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch {
      setRecordingError(
        'Microphone access was denied or unavailable. You can upload an audio/video file or paste a transcript directly.'
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleTranscribeAudio = async () => {
    if (!audioFile) return;
    setTranscribing(true);
    setTranscribeNotice(null);
    setExtractError(null);

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = String(reader.result || '');
          resolve(result.includes(',') ? result.split(',')[1] : result);
        };
        reader.onerror = () => reject(new Error('Could not read audio file.'));
        reader.readAsDataURL(audioFile);
      });

      const validMime =
        ['audio/webm', 'audio/mp3', 'audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4', 'audio/m4a'].find(
          (m) => audioFile.type === m
        ) || 'audio/webm';

      const res = await api.transcribeAudio({
        audioBase64: base64,
        mimeType: validMime,
        language,
      });

      setTranscript(res.transcript);
      setTranscribeNotice(`Completed via: ${res.engineLabel}`);
    } catch (err) {
      setExtractError(err instanceof Error ? err.message : 'Transcription failed.');
    } finally {
      setTranscribing(false);
    }
  };

  const handleExtract = async () => {
    if (transcript.trim().length < 10) {
      setExtractError('Please enter or transcribe at least a few sentences of cooking instructions first.');
      return;
    }
    setExtracting(true);
    setExtractError(null);
    setSavedRecipe(null);

    try {
      const res = await api.extractRecipe({
        transcript,
        dishName,
        storytellerName: storytellerName || 'Grandmother',
        state: selectedState,
        language,
        familyStory,
      });
      setDraft(res.draft);
      setEngineUsed(res.engineLabel);
    } catch (err) {
      setExtractError(err instanceof Error ? err.message : 'Recipe extraction failed.');
    } finally {
      setExtracting(false);
    }
  };

  const handleSaveToArchive = async () => {
    if (!draft) return;
    setSaving(true);
    setExtractError(null);

    try {
      const res = await api.createRecipe({
        dishName: draft.dishName || dishName || 'Untitled Family Recipe',
        regionalName: draft.regionalName || draft.dishName,
        state: draft.state || selectedState,
        community: draft.community || 'Family Kitchen Tradition',
        dietary: 'Vegetarian',
        category: ['Family-Secret'],
        preparationTime: draft.preparationTime || 'Not specified',
        cookingTime: draft.cookingTime || 'Not specified',
        servings: draft.servings || 'Not specified',
        summary: `Preserved oral recording narrated by ${draft.storytellerName || storytellerName}.`,
        historicalContext: draft.culturalBackground !== 'Not specified'
          ? draft.culturalBackground
          : draft.regionalContext !== 'Not specified'
            ? draft.regionalContext
            : 'Preserved directly from family oral history inside Grandma’s Kitchen.',
        ingredients: draft.ingredients,
        steps: draft.steps,
        traditionalUtensils: draft.traditionalUtensils,
        grandmaTips: draft.secretTips,
        contributorName: contributorName.trim() || `${storytellerName} & Family`,
        recordedByGrandma: true,
        originalLanguage: draft.originalLanguage || language,
        originalTranscript: transcript,
        familyStory: draft.familyStory || familyStory,
        consentStatus,
        authenticityStatus: 'Family-Recorded',
      });
      setSavedRecipe(res.recipe);
      onRecipeSaved(res.recipe);
    } catch (err) {
      setExtractError(err instanceof Error ? err.message : 'Could not save recipe.');
    } finally {
      setSaving(false);
    }
  };

  const updateIngredient = (idx: number, field: 'name' | 'quantity', value: string) => {
    if (!draft) return;
    const next = [...draft.ingredients];
    next[idx] = { ...next[idx], [field]: value };
    setDraft({ ...draft, ingredients: next });
  };

  const updateStep = (idx: number, value: string) => {
    if (!draft) return;
    const next = [...draft.steps];
    next[idx] = value;
    setDraft({ ...draft, steps: next });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Studio Header */}
      <div className="border-b border-[#261811]/12 pb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#9A3B26]">
            Oral History & AI Preservation Studio
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-[#261811] sm:text-5xl">
            Grandma’s Kitchen — Record a Memory
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5C4738] sm:text-base">
            Preserve cooking videos and spoken instructions into structured archival recipes.
            Missing details are always marked <span className="font-mono text-xs">Not specified</span>—never invented.
          </p>
        </div>

        <button
          type="button"
          onClick={loadHackathonDemo}
          className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#9A3B26] px-4 py-2.5 text-sm font-medium text-[#9A3B26] hover:bg-[#9A3B26] hover:text-[#FAF6F0] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Load Gajar Ka Halwa Demo
        </button>
      </div>

      {/* Transparent Runtime Notice */}
      {status && (
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-[#261811]/12 bg-[#F2EBE0]/80 px-5 py-3.5 text-xs text-[#5C4738] rounded-sm">
          <div className="space-y-0.5">
            <p className="font-medium text-[#261811]">
              {status.mode === 'aws-live'
                ? `Live AWS Mode (${status.awsRegion})`
                : 'Demo Mode — AWS credentials not configured'}
            </p>
            <p>
              Storage: {status.storageLabel} · AI Engine: {status.aiEngineLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAwsGuide}
            className="text-left sm:text-right font-medium text-[#9A3B26] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            AWS Setup Guide
          </button>
        </div>
      )}

      {/* Main Studio Grid */}
      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        {/* LEFT COLUMN: Recording, Metadata & Transcript */}
        <div className="lg:col-span-6 space-y-8">
          {/* Step 1: Storyteller Metadata */}
          <section className="border border-[#261811]/12 bg-[#FFFDF9] p-6 rounded-sm space-y-4">
            <h2 className="font-serif text-xl font-medium text-[#261811]">
              01. Storyteller & Consent Details
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#5C4738] mb-1">
                  Person Cooking (Grandma / Elder)
                </label>
                <input
                  type="text"
                  value={storytellerName}
                  onChange={(e) => setStorytellerName(e.target.value)}
                  placeholder="e.g., Dida, Nani, Amma"
                  className="w-full rounded-sm border border-[#261811]/18 bg-[#FAF6F0] px-3 py-2 text-sm text-[#261811] focus:border-[#9A3B26] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5C4738] mb-1">
                  Contributor Name
                </label>
                <input
                  type="text"
                  value={contributorName}
                  onChange={(e) => setContributorName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-sm border border-[#261811]/18 bg-[#FAF6F0] px-3 py-2 text-sm text-[#261811] focus:border-[#9A3B26] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5C4738] mb-1">
                  Dish Name
                </label>
                <input
                  type="text"
                  value={dishName}
                  onChange={(e) => setDishName(e.target.value)}
                  placeholder="e.g., Gajar Ka Halwa"
                  className="w-full rounded-sm border border-[#261811]/18 bg-[#FAF6F0] px-3 py-2 text-sm text-[#261811] focus:border-[#9A3B26] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5C4738] mb-1">
                  State / Region
                </label>
                <select
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="w-full rounded-sm border border-[#261811]/18 bg-[#FAF6F0] px-3 py-2 text-sm text-[#261811] focus:border-[#9A3B26] focus:outline-none"
                >
                  {STATE_PROFILES.map((st) => (
                    <option key={st.id} value={st.name}>
                      {st.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5C4738] mb-1">
                  Spoken Language
                </label>
                <input
                  type="text"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  placeholder="Bengali, Hindi, Tamil, Marathi…"
                  className="w-full rounded-sm border border-[#261811]/18 bg-[#FAF6F0] px-3 py-2 text-sm text-[#261811] focus:border-[#9A3B26] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5C4738] mb-1">
                  Sharing Permission (Consent)
                </label>
                <select
                  value={consentStatus}
                  onChange={(e) => setConsentStatus(e.target.value as 'public' | 'family' | 'private')}
                  className="w-full rounded-sm border border-[#261811]/18 bg-[#FAF6F0] px-3 py-2 text-sm text-[#261811] focus:border-[#9A3B26] focus:outline-none"
                >
                  <option value="public">Public Archive</option>
                  <option value="family">Family Only</option>
                  <option value="private">Private Draft</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C4738] mb-1">
                Optional Family Story
              </label>
              <textarea
                rows={2}
                value={familyStory}
                onChange={(e) => setFamilyStory(e.target.value)}
                placeholder="Share a memory of who taught this dish or which season it marks…"
                className="w-full rounded-sm border border-[#261811]/18 bg-[#FAF6F0] px-3 py-2 text-sm text-[#261811] focus:border-[#9A3B26] focus:outline-none"
              />
            </div>
          </section>

          {/* Step 2: Upload / Browser Recording */}
          <section className="border border-[#261811]/12 bg-[#FFFDF9] p-6 rounded-sm space-y-4">
            <h2 className="font-serif text-xl font-medium text-[#261811]">
              02. Upload or Record Cooking Media
            </h2>

            <div className="grid gap-3 sm:grid-cols-3">
              <label className="flex flex-col items-center justify-center gap-2 border border-dashed border-[#261811]/25 bg-[#FAF6F0] p-4 text-center rounded-sm hover:border-[#9A3B26] cursor-pointer transition-colors">
                <Video className="h-5 w-5 text-[#9A3B26]" />
                <span className="text-xs font-medium text-[#261811]">Upload Video</span>
                <input
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e, 'video')}
                />
              </label>

              <label className="flex flex-col items-center justify-center gap-2 border border-dashed border-[#261811]/25 bg-[#FAF6F0] p-4 text-center rounded-sm hover:border-[#9A3B26] cursor-pointer transition-colors">
                <Upload className="h-5 w-5 text-[#9A3B26]" />
                <span className="text-xs font-medium text-[#261811]">Upload Audio</span>
                <input
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e, 'audio')}
                />
              </label>

              <button
                type="button"
                onClick={isRecording ? stopRecording : startRecording}
                className={`flex flex-col items-center justify-center gap-2 border p-4 text-center rounded-sm transition-colors cursor-pointer ${
                  isRecording
                    ? 'border-[#9A3B26] bg-[#9A3B26] text-[#FAF6F0]'
                    : 'border-dashed border-[#261811]/25 bg-[#FAF6F0] text-[#261811] hover:border-[#9A3B26]'
                }`}
              >
                {isRecording ? <Square className="h-5 w-5" /> : <Mic className="h-5 w-5 text-[#9A3B26]" />}
                <span className="text-xs font-medium">
                  {isRecording ? 'Stop Recording' : 'Record Voice'}
                </span>
              </button>
            </div>

            {recordingError && (
              <p className="text-xs text-[#9A3B26]">{recordingError}</p>
            )}

            {presignNote && (
              <div className="border-t border-[#261811]/10 pt-3 text-xs text-[#5C4738] space-y-1">
                <p className="font-mono text-[11px] text-[#7B6655] break-all">
                  Key: {presignNote.s3ObjectKey}
                </p>
                <p>{presignNote.message}</p>
              </div>
            )}

            {videoUrl && (
              <div className="space-y-1.5">
                <p className="text-xs text-[#7B6655]">Preview: {videoName}</p>
                <video src={videoUrl} controls className="w-full max-h-56 rounded-sm bg-[#1A100A]" />
              </div>
            )}

            {audioUrl && (
              <div className="space-y-3 border-t border-[#261811]/10 pt-3">
                <audio src={audioUrl} controls className="w-full" />
                <button
                  type="button"
                  onClick={handleTranscribeAudio}
                  disabled={transcribing}
                  className="inline-flex items-center gap-2 rounded-sm bg-[#261811] px-4 py-2 text-xs font-medium text-[#FAF6F0] hover:bg-[#9A3B26] disabled:opacity-50 cursor-pointer"
                >
                  {transcribing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileAudio className="h-3.5 w-3.5" />}
                  {transcribing ? 'Transcribing audio…' : 'Transcribe Audio Recording'}
                </button>
                {transcribeNotice && (
                  <p className="text-xs text-[#3B5941]">{transcribeNotice}</p>
                )}
              </div>
            )}
          </section>

          {/* Step 3: Transcript Review & Extract */}
          <section className="border border-[#261811]/12 bg-[#FFFDF9] p-6 rounded-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-medium text-[#261811]">
                03. Spoken Transcript (Editable)
              </h2>
              <span className="text-xs text-[#7B6655] tabular-nums">
                {transcript.trim().split(/\s+/).filter(Boolean).length} words
              </span>
            </div>
            <p className="text-xs text-[#5C4738]">
              Review or manually correct transcription errors for regional terms and measurements before extraction.
            </p>
            <textarea
              rows={7}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Grandma’s spoken instructions will appear here, or you can paste/type directly…"
              className="w-full rounded-sm border border-[#261811]/18 bg-[#FAF6F0] p-3 text-sm leading-relaxed text-[#261811] focus:border-[#9A3B26] focus:outline-none"
            />

            {extractError && (
              <div className="flex items-start gap-2 rounded-sm border border-[#9A3B26]/30 bg-[#9A3B26]/5 p-3 text-xs text-[#7D2D1C]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{extractError}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleExtract}
              disabled={extracting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-sm bg-[#9A3B26] px-5 py-3 text-sm font-medium text-[#FAF6F0] hover:bg-[#7D2D1C] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {extracting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              {extracting ? 'Extracting grounded recipe structure…' : 'Extract Structured Recipe'}
            </button>
          </section>
        </div>

        {/* RIGHT COLUMN: Editable Structured Recipe Preview */}
        <div className="lg:col-span-6">
          {savedRecipe ? (
            <div className="border border-[#3B5941]/30 bg-[#E2E8DF]/40 p-8 rounded-sm space-y-4">
              <div className="flex items-center gap-2 text-[#3B5941]">
                <CheckCircle2 className="h-5 w-5" />
                <h2 className="font-serif text-2xl font-medium">Saved to Heritage Archive</h2>
              </div>
              <p className="text-sm text-[#261811]">
                <strong>{savedRecipe.dishName}</strong> ({savedRecipe.accessionNo}) has been added with
                a <span className="font-medium">“Recorded by Grandma”</span> attribution under{' '}
                <span className="capitalize">{savedRecipe.consentStatus}</span> consent.
              </p>
              <p className="text-xs text-[#5C4738]">
                Storage: {status?.storageLabel || 'Demo Store (DynamoDB-compatible schema)'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setDraft(null);
                  setSavedRecipe(null);
                }}
                className="rounded-sm bg-[#261811] px-4 py-2 text-xs font-medium text-[#FAF6F0] cursor-pointer"
              >
                Record Another Memory
              </button>
            </div>
          ) : !draft ? (
            <div className="h-full border border-dashed border-[#261811]/20 bg-[#F2EBE0]/45 p-10 flex flex-col items-center justify-center text-center rounded-sm">
              <h2 className="font-serif text-2xl font-medium text-[#261811]">
                Structured Recipe Preview
              </h2>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#5C4738]">
                Once you run extraction on Grandma’s transcript, the editable DynamoDB-aligned
                recipe draft will appear here alongside any fields marked{' '}
                <span className="font-mono text-xs">Not specified</span> for your family to verify.
              </p>
              <button
                type="button"
                onClick={loadHackathonDemo}
                className="mt-6 text-sm font-medium text-[#9A3B26] underline cursor-pointer"
              >
                Load sample Gajar Ka Halwa transcript
              </button>
            </div>
          ) : (
            <div className="border border-[#261811]/12 bg-[#FFFDF9] p-6 sm:p-8 rounded-sm space-y-6">
              <div className="border-b border-[#261811]/12 pb-4">
                <p className="text-xs text-[#7B6655]">
                  {engineUsed || 'Structured Extraction Preview'} · Review before publishing
                </p>
                <input
                  type="text"
                  value={draft.dishName}
                  onChange={(e) => setDraft({ ...draft, dishName: e.target.value })}
                  className="mt-2 w-full bg-transparent font-serif text-2xl font-medium text-[#261811] border-b border-transparent focus:border-[#9A3B26] focus:outline-none"
                />
                <p className="mt-1 text-xs font-medium text-[#3B5941]">
                  Credit: Recorded by {draft.storytellerName || storytellerName}
                </p>
              </div>

              {draft.missingInformationNotes.length > 0 && (
                <div className="border border-[#B57C1D]/35 bg-[#F5EAD2]/45 p-4 rounded-sm text-xs text-[#3A280A]">
                  <p className="font-semibold mb-1">Missing Details (Not Invented):</p>
                  <ul className="space-y-0.5 list-disc list-inside">
                    {draft.missingInformationNotes.map((note, i) => (
                      <li key={i}>{note}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-[#7B6655] mb-1">Prep Time</label>
                  <input
                    value={draft.preparationTime}
                    onChange={(e) => setDraft({ ...draft, preparationTime: e.target.value })}
                    className="w-full rounded-sm border border-[#261811]/15 bg-[#FAF6F0] px-2.5 py-1.5 text-[#261811]"
                  />
                </div>
                <div>
                  <label className="block text-[#7B6655] mb-1">Cook Time</label>
                  <input
                    value={draft.cookingTime}
                    onChange={(e) => setDraft({ ...draft, cookingTime: e.target.value })}
                    className="w-full rounded-sm border border-[#261811]/15 bg-[#FAF6F0] px-2.5 py-1.5 text-[#261811]"
                  />
                </div>
                <div>
                  <label className="block text-[#7B6655] mb-1">Servings</label>
                  <input
                    value={draft.servings}
                    onChange={(e) => setDraft({ ...draft, servings: e.target.value })}
                    className="w-full rounded-sm border border-[#261811]/15 bg-[#FAF6F0] px-2.5 py-1.5 text-[#261811]"
                  />
                </div>
              </div>

              {/* Editable Ingredients */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-serif text-lg font-medium text-[#261811]">Ingredients</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        ingredients: [...draft.ingredients, { name: '', quantity: 'Not specified' }],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#9A3B26] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                </div>
                <div className="space-y-2">
                  {draft.ingredients.map((ing, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <input
                        value={ing.name}
                        onChange={(e) => updateIngredient(idx, 'name', e.target.value)}
                        className="flex-1 rounded-sm border border-[#261811]/15 bg-[#FAF6F0] px-2.5 py-1.5 text-xs text-[#261811]"
                        placeholder="Ingredient"
                      />
                      <input
                        value={ing.quantity}
                        onChange={(e) => updateIngredient(idx, 'quantity', e.target.value)}
                        className="w-32 rounded-sm border border-[#261811]/15 bg-[#FAF6F0] px-2.5 py-1.5 text-xs font-mono text-[#5C4738]"
                        placeholder="Quantity"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            ingredients: draft.ingredients.filter((_, i) => i !== idx),
                          })
                        }
                        aria-label="Remove ingredient"
                        className="p-1 text-[#7B6655] hover:text-[#9A3B26] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Editable Steps */}
              <div>
                <h3 className="font-serif text-lg font-medium text-[#261811] mb-2">
                  Cooking Instructions
                </h3>
                <div className="space-y-2">
                  {draft.steps.map((step, idx) => (
                    <div key={idx} className="flex gap-2 items-start">
                      <span className="font-mono text-xs text-[#9A3B26] pt-2 w-5 shrink-0">
                        {idx + 1}.
                      </span>
                      <textarea
                        rows={2}
                        value={step}
                        onChange={(e) => updateStep(idx, e.target.value)}
                        className="flex-1 rounded-sm border border-[#261811]/15 bg-[#FAF6F0] px-2.5 py-1.5 text-xs text-[#261811]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {draft.traditionalUtensils.length > 0 && (
                <div className="text-xs text-[#5C4738]">
                  <strong className="text-[#261811]">Utensils noted:</strong>{' '}
                  {draft.traditionalUtensils.join(', ')}
                </div>
              )}

              {draft.secretTips.length > 0 && (
                <div className="text-xs text-[#5C4738]">
                  <strong className="text-[#261811]">Family tips noted:</strong>{' '}
                  {draft.secretTips.join(' · ')}
                </div>
              )}

              <button
                type="button"
                onClick={handleSaveToArchive}
                disabled={saving}
                className="w-full inline-flex items-center justify-center gap-2 rounded-sm bg-[#3B5941] px-5 py-3 text-sm font-medium text-[#FAF6F0] hover:bg-[#2F4734] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                {saving ? 'Saving to archive…' : 'Approve & Save to Archive'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
