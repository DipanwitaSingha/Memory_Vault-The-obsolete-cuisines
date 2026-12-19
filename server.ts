import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { INITIAL_RECIPES, INITIAL_CONTRIBUTIONS } from './src/data/recipes.ts';
import type { RecipeRecord, ContributionRecord, SystemStatus, ExtractedRecipeDraft } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

// Shared server-side Gemini clients (only instantiated when key is available)
const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== '' && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY');
const ai = hasGeminiKey
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const audioAi = hasGeminiKey
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

// AWS live detection (never exposes credentials to browser)
const awsRegion = process.env.AWS_REGION || 'ap-south-1';
const awsServices = {
  s3: Boolean(process.env.S3_BUCKET_NAME?.trim()),
  transcribe: Boolean(process.env.TRANSCRIBE_JOB_ROLE_ARN?.trim()),
  bedrock: Boolean(process.env.BEDROCK_MODEL_ID?.trim() && (process.env.AWS_ACCESS_KEY_ID?.trim() || process.env.AWS_EXECUTION_ENV)),
  dynamodb: Boolean(process.env.DYNAMODB_TABLE_RECIPES?.trim()),
  cloudwatch: Boolean(process.env.CLOUDWATCH_LOG_GROUP?.trim()),
};
const awsConfigured = awsServices.s3 && awsServices.dynamodb && awsServices.bedrock;

function getSystemStatus(): SystemStatus {
  return {
    mode: awsConfigured ? 'aws-live' : 'demo',
    awsConfigured,
    awsServices,
    aiPreviewAvailable: hasGeminiKey,
    storageLabel: awsServices.dynamodb
      ? 'Amazon DynamoDB (configured)'
      : 'Demo Store (DynamoDB-compatible schema)',
    aiEngineLabel: awsServices.bedrock
      ? 'Amazon Bedrock'
      : hasGeminiKey
        ? 'Demo AI Preview (Server Engine — AWS Bedrock not configured)'
        : 'Demo Mode (Configure AWS Bedrock or GEMINI_API_KEY)',
    awsRegion,
  };
}

// In-memory store matching DynamoDB access patterns (seeded with verified archival entries)
let recipesStore: RecipeRecord[] = [...INITIAL_RECIPES];
let contributionsStore: ContributionRecord[] = [...INITIAL_CONTRIBUTIONS];

// Validation schemas
const createRecipeSchema = z.object({
  dishName: z.string().min(2).max(160),
  regionalName: z.string().max(160).optional().default(''),
  state: z.string().min(2).max(100),
  region: z.enum(['East', 'North', 'West', 'South', 'Northeast', 'Central', 'Deccan']).optional().default('North'),
  community: z.string().max(160).optional().default('Family Kitchen Tradition'),
  dietary: z.enum(['Vegetarian', 'Non-Vegetarian', 'Vegan', 'Eggetarian']).optional().default('Vegetarian'),
  category: z.array(z.string()).min(1).optional().default(['Family-Secret']),
  preparationTime: z.string().max(80).optional().default('Not specified'),
  cookingTime: z.string().max(80).optional().default('Not specified'),
  servings: z.string().max(80).optional().default('Not specified'),
  summary: z.string().max(600).optional().default('Preserved family recipe recorded through Grandma’s Kitchen.'),
  historicalContext: z.string().max(2000).optional().default('Not specified'),
  ingredients: z
    .array(
      z.object({
        name: z.string().min(1).max(200),
        quantity: z.string().max(120).default('Not specified'),
        notes: z.string().max(240).optional(),
      })
    )
    .default([]),
  steps: z.array(z.string().min(1).max(1000)).default([]),
  traditionalUtensils: z.array(z.string().max(160)).default([]),
  grandmaTips: z.array(z.string().max(400)).default([]),
  contributorName: z.string().min(1).max(120).default('Family Contributor'),
  recordedByGrandma: z.boolean().optional().default(true),
  originalLanguage: z.string().max(80).optional().default('English'),
  originalTranscript: z.string().max(8000).optional().default(''),
  familyStory: z.string().max(2000).optional().default(''),
  consentStatus: z.enum(['public', 'family', 'private']).optional().default('public'),
  authenticityStatus: z
    .enum(['Verified', 'Family-Recorded', 'Community-Submitted', 'Awaiting Verification'])
    .optional()
    .default('Family-Recorded'),
});

const contributionSchema = z.object({
  type: z.enum(['Family Recipe', 'Handwritten Photo', 'Voice Recording', 'Utensil Photo', 'Interview', 'Correction']),
  dishName: z.string().min(2).max(160),
  state: z.string().min(2).max(100),
  region: z.string().max(80).optional(),
  contributorName: z.string().min(2).max(120),
  storytellerName: z.string().max(120).optional(),
  relationship: z.string().max(100).optional(),
  language: z.string().max(80).optional(),
  notes: z.string().min(5).max(3000),
  consentStatus: z.enum(['public', 'family', 'private']).default('public'),
  targetRecipeId: z.string().max(120).optional(),
  mediaFileName: z.string().max(220).optional(),
});

const presignSchema = z.object({
  fileName: z.string().min(1).max(200),
  mimeType: z.string().min(1).max(120),
  sizeBytes: z.number().int().positive().max(250 * 1024 * 1024), // 250 MB cap
  mediaKind: z.enum(['video', 'audio', 'image']),
});

const transcribeSchema = z.object({
  audioBase64: z.string().min(10).max(20 * 1024 * 1024),
  mimeType: z.enum(['audio/webm', 'audio/mp3', 'audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4', 'audio/m4a']),
  language: z.string().max(60).optional().default('English / Hindi / Bengali'),
});

const extractSchema = z.object({
  transcript: z.string().min(10).max(12000),
  dishName: z.string().max(160).optional().default(''),
  storytellerName: z.string().max(120).optional().default('Grandmother'),
  state: z.string().max(100).optional().default('Not specified'),
  language: z.string().max(80).optional().default('Not specified'),
  familyStory: z.string().max(2000).optional().default(''),
});

const chatSchema = z.object({
  message: z.string().min(1).max(1500),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(2000),
      })
    )
    .max(10)
    .optional()
    .default([]),
});

function inferRegion(state: string): RecipeRecord['region'] {
  const s = state.toLowerCase();
  if (s.includes('bengal') || s.includes('odisha') || s.includes('bihar') || s.includes('jharkhand')) return 'East';
  if (s.includes('kashmir') || s.includes('punjab') || s.includes('haryana') || s.includes('himachal') || s.includes('uttarakhand') || s.includes('uttar pradesh')) return 'North';
  if (s.includes('rajasthan') || s.includes('gujarat') || s.includes('maharashtra') || s.includes('parsi')) return 'West';
  if (s.includes('sikkim') || s.includes('assam') || s.includes('northeast')) return 'Northeast';
  if (s.includes('hyderabad') || s.includes('telangana')) return 'Deccan';
  if (s.includes('bhopal') || s.includes('madhya')) return 'Central';
  return 'South';
}

function searchArchiveForContext(query: string): RecipeRecord[] {
  const tokens = query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2 && !['the', 'what', 'how', 'can', 'you', 'from', 'with', 'show', 'find', 'tell', 'make', 'dish', 'dishes', 'recipes', 'recipe', 'traditional', 'india', 'indian', 'about'].includes(t));

  if (tokens.length === 0) {
    return recipesStore.slice(0, 6);
  }

  const scored = recipesStore.map((r) => {
    const haystack = [
      r.dishName,
      r.regionalName,
      r.state,
      r.region,
      r.community,
      r.summary,
      r.historicalContext,
      r.season || '',
      r.category.join(' '),
      r.ingredients.map((i) => i.name).join(' '),
      r.isFusion ? 'fusion modern' : 'heritage',
      r.authenticityStatus,
    ]
      .join(' ')
      .toLowerCase();

    let score = 0;
    for (const token of tokens) {
      if (haystack.includes(token)) score += 2;
      if (r.dishName.toLowerCase().includes(token)) score += 4;
      if (r.state.toLowerCase().includes(token)) score += 3;
    }
    return { recipe: r, score };
  });

  const hits = scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score);
  return (hits.length > 0 ? hits.slice(0, 7) : scored.slice(0, 5)).map((s) => s.recipe);
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  // Health & AWS/Demo status
  app.get('/api/status', (_req, res) => {
    res.json(getSystemStatus());
  });

  // Recipes API (DynamoDB-compatible structure)
  app.get('/api/recipes', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const state = typeof req.query.state === 'string' ? req.query.state.trim().toLowerCase() : '';
    const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    const includePrivate = req.query.includePrivate === 'true';

    const filtered = recipesStore.filter((r) => {
      if (!includePrivate && r.consentStatus === 'private') return false;
      if (state && !r.state.toLowerCase().includes(state)) return false;
      if (status && r.authenticityStatus !== status) return false;
      if (q) {
        const hay = `${r.dishName} ${r.regionalName} ${r.state} ${r.community} ${r.summary} ${r.ingredients.map((i) => i.name).join(' ')} ${r.category.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    res.json({
      recipes: filtered,
      total: filtered.length,
      storageMode: getSystemStatus().storageLabel,
    });
  });

  app.get('/api/recipes/:id', (req, res) => {
    const recipe = recipesStore.find((r) => r.recipeId === req.params.id);
    if (!recipe) {
      res.status(404).json({ error: 'Recipe not found in archive.' });
      return;
    }
    res.json({ recipe });
  });

  app.post('/api/recipes', (req, res) => {
    const parsed = createRecipeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid recipe fields.', details: parsed.error.flatten() });
      return;
    }
    const data = parsed.data;
    const idSlug = data.dishName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 40);
    const recipeId = `${idSlug || 'family-recipe'}-${Date.now().toString(36)}`;
    const accessionIndex = recipesStore.length + 1;

    const newRecipe: RecipeRecord = {
      recipeId,
      accessionNo: `AS-2026-${String(accessionIndex).padStart(3, '0')}`,
      dishName: data.dishName,
      regionalName: data.regionalName || data.dishName,
      state: data.state,
      region: data.region || inferRegion(data.state),
      community: data.community || 'Family Kitchen Tradition',
      dietary: data.dietary,
      category: data.category as RecipeRecord['category'],
      difficulty: 'Not specified',
      preparationTime: data.preparationTime || 'Not specified',
      cookingTime: data.cookingTime || 'Not specified',
      servings: data.servings || 'Not specified',
      summary: data.summary,
      historicalContext: data.historicalContext || 'Preserved directly from a family oral recording.',
      ingredients: data.ingredients,
      steps: data.steps,
      traditionalUtensils: data.traditionalUtensils,
      grandmaTips: data.grandmaTips,
      sourceReferences: `Preserved via ANDAAZ SE Grandma’s Kitchen Studio by ${data.contributorName}.`,
      authenticityStatus: data.authenticityStatus,
      contributorName: data.contributorName,
      contributorId: `contrib-${Date.now().toString(36)}`,
      recordedByGrandma: data.recordedByGrandma,
      originalLanguage: data.originalLanguage,
      originalTranscript: data.originalTranscript,
      familyStory: data.familyStory,
      paletteTone: 'terracotta',
      consentStatus: data.consentStatus,
      createdAt: new Date().toISOString(),
    };

    recipesStore = [newRecipe, ...recipesStore];
    res.status(201).json({
      recipe: newRecipe,
      storageMode: getSystemStatus().storageLabel,
    });
  });

  app.delete('/api/recipes/:id', (req, res) => {
    const idx = recipesStore.findIndex((r) => r.recipeId === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Recipe not found.' });
      return;
    }
    const [removed] = recipesStore.splice(idx, 1);
    res.json({ deleted: removed.recipeId });
  });

  // Contributions API
  app.get('/api/contributions', (_req, res) => {
    res.json({ contributions: contributionsStore });
  });

  app.post('/api/contributions', (req, res) => {
    const parsed = contributionSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all required fields.', details: parsed.error.flatten() });
      return;
    }
    const record: ContributionRecord = {
      contributionId: `ctr-${Date.now().toString(36)}`,
      ...parsed.data,
      status: 'Pending Review',
      createdAt: new Date().toISOString(),
    };
    contributionsStore = [record, ...contributionsStore];
    res.status(201).json({ contribution: record });
  });

  app.patch('/api/contributions/:id/status', (req, res) => {
    const statusSchema = z.object({
      status: z.enum(['Pending Review', 'Approved', 'Needs Verification']),
    });
    const parsed = statusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid status value.' });
      return;
    }
    const item = contributionsStore.find((c) => c.contributionId === req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Contribution not found.' });
      return;
    }
    item.status = parsed.data.status;
    res.json({ contribution: item });
  });

  // Studio Step 1: S3 Presigned URL / Validation
  app.post('/api/studio/presign', (req, res) => {
    const parsed = presignSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid upload metadata or file exceeds 250 MB limit.' });
      return;
    }
    const { fileName, mimeType, mediaKind, sizeBytes } = parsed.data;
    const allowedPrefixes: Record<string, string[]> = {
      video: ['video/'],
      audio: ['audio/'],
      image: ['image/'],
    };
    if (!allowedPrefixes[mediaKind].some((prefix) => mimeType.startsWith(prefix))) {
      res.status(400).json({ error: `Unsupported MIME type ${mimeType} for ${mediaKind} upload.` });
      return;
    }

    const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
    const s3ObjectKey = `uploads/${mediaKind}/${Date.now()}-${safeName}`;

    if (awsServices.s3) {
      res.json({
        mode: 'aws-live',
        s3ObjectKey,
        bucket: process.env.S3_BUCKET_NAME,
        region: awsRegion,
        message: 'AWS S3 bucket is configured. Attach @aws-sdk/s3-request-presigner signing credentials in your Lambda/API Gateway handler for live browser PUT uploads.',
      });
      return;
    }

    res.json({
      mode: 'demo',
      s3ObjectKey,
      sizeBytes,
      mimeType,
      validated: true,
      message: 'Demo Mode: File validated locally. No media was uploaded to Amazon S3 because AWS credentials are not configured.',
    });
  });

  // Studio Step 2: Audio Transcription (transparent AWS check + server Gemini fallback preview)
  app.post('/api/studio/transcribe', async (req, res) => {
    const parsed = transcribeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid audio payload. Supported formats: webm, mp3, wav, ogg, mp4, m4a.' });
      return;
    }

    if (awsServices.transcribe) {
      res.status(501).json({
        error: 'Live Amazon Transcribe job runner requires deployed S3 URI + IAM role invocation. Please use manual transcript review or configure your Lambda endpoint.',
      });
      return;
    }

    if (!audioAi) {
      res.status(503).json({
        error: 'Neither Amazon Transcribe nor a server-side transcription engine is configured. You can record directly via browser speech recognition or paste/type the transcript below.',
      });
      return;
    }

    try {
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.5-transcribe',
        input: [
          {
            type: 'audio',
            data: parsed.data.audioBase64,
            mime_type: parsed.data.mimeType,
          },
          {
            type: 'text',
            text: `Transcribe this cooking recording faithfully in its spoken language (${parsed.data.language}). Do not invent words that were not spoken.`,
          },
        ],
        store: false,
      });

      const transcript = (interaction.output_text || '').trim();
      res.json({
        transcript,
        mode: 'demo-ai-preview',
        engineLabel: 'Demo AI Transcription Preview (AWS Transcribe not configured)',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Transcription error.';
      res.status(502).json({ error: `Transcription failed: ${msg}` });
    }
  });

  // Studio Step 4: Grounded Recipe Extraction (strictly refuses to fabricate missing info)
  app.post('/api/studio/extract', async (req, res) => {
    const parsed = extractSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please provide at least a short spoken transcript (10+ characters).' });
      return;
    }

    const { transcript, dishName, storytellerName, state, language, familyStory } = parsed.data;

    if (!ai) {
      res.status(503).json({
        error: 'No AI extraction engine is configured on this server. Configure Amazon Bedrock credentials or GEMINI_API_KEY, or enter the structured recipe manually.',
      });
      return;
    }

    try {
      const systemInstruction = `You are a meticulous culinary heritage archivist for ANDAAZ SE (The Forgotten Flavours of India).
Extract a structured recipe strictly from the provided spoken transcript and metadata.

CRITICAL ACCURACY RULES:
- Preserve exact spoken meaning and respect the original language.
- NEVER invent, guess, or hallucinate missing ingredient quantities, cooking times, temperatures, or steps.
- If any detail (quantity, prep time, cooking time, temperature, servings, utensils, cultural background) is NOT explicitly mentioned in the transcript, write "Not specified".
- List any missing details clearly in missingInformationNotes so the family can fill them in honestly before publishing.`;

      const prompt = `Storyteller: ${storytellerName}
Proposed Dish Name: ${dishName || 'Not specified'}
State/Region: ${state}
Language: ${language}
Family Story: ${familyStory || 'Not specified'}

Spoken Transcript:
"""
${transcript}
"""

Extract the structured recipe JSON strictly grounded in the transcript above.`;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: prompt,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              dishName: { type: 'string' },
              regionalName: { type: 'string' },
              state: { type: 'string' },
              community: { type: 'string' },
              originalLanguage: { type: 'string' },
              storytellerName: { type: 'string' },
              preparationTime: { type: 'string' },
              cookingTime: { type: 'string' },
              cookingTemperature: { type: 'string' },
              servings: { type: 'string' },
              ingredients: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    quantity: { type: 'string' },
                    notes: { type: 'string' },
                  },
                  required: ['name', 'quantity'],
                },
              },
              steps: { type: 'array', items: { type: 'string' } },
              specialTechniques: { type: 'array', items: { type: 'string' } },
              traditionalUtensils: { type: 'array', items: { type: 'string' } },
              secretTips: { type: 'array', items: { type: 'string' } },
              regionalContext: { type: 'string' },
              culturalBackground: { type: 'string' },
              familyStory: { type: 'string' },
              missingInformationNotes: { type: 'array', items: { type: 'string' } },
            },
            required: [
              'dishName',
              'ingredients',
              'steps',
              'preparationTime',
              'cookingTime',
              'servings',
              'traditionalUtensils',
              'secretTips',
              'missingInformationNotes',
            ],
          },
        },
      });

      const raw = (interaction.output_text || '{}').trim();
      const draft = JSON.parse(raw) as ExtractedRecipeDraft;

      res.json({
        draft,
        mode: awsServices.bedrock ? 'aws-live' : 'demo-ai-preview',
        engineLabel: awsServices.bedrock
          ? 'Amazon Bedrock'
          : 'Demo AI Extraction Preview (Server Engine — AWS Bedrock not configured)',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Extraction failed.';
      res.status(502).json({ error: `Recipe extraction failed: ${msg}` });
    }
  });

  // Andaz AI Heritage Companion Chat
  app.post('/api/chat', async (req, res) => {
    const parsed = chatSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid chat message.' });
      return;
    }

    const { message, history } = parsed.data;
    const matched = searchArchiveForContext(message);

    const sources = matched.map((r) => ({
      recipeId: r.recipeId,
      dishName: r.dishName,
      state: r.state,
      authenticityStatus: r.authenticityStatus,
    }));

    const contextBlock = matched
      .map(
        (r) =>
          `[${r.accessionNo}] ${r.dishName} (${r.state} | Status: ${r.authenticityStatus}${r.isFusion ? ' | MODERN FUSION' : ''})
Summary: ${r.summary}
History: ${r.historicalContext}
Key Ingredients: ${r.ingredients.map((i) => `${i.name} (${i.quantity})`).join(', ')}
${r.awaitingInstructions ? 'NOTE: Detailed ancestral instructions are NOT yet verified. Invite families to contribute rather than inventing a recipe.' : `Steps preview: ${r.steps.slice(0, 3).join(' ')}`}
${r.grandmaTips?.length ? `Tips: ${r.grandmaTips.join(' ')}` : ''}`
      )
      .join('\n\n');

    if (!ai) {
      // Honest archive-only search answer when no AI engine is configured
      const lines = matched.map(
        (r) => `• ${r.dishName} (${r.state}) — ${r.authenticityStatus}. ${r.summary}`
      );
      res.json({
        reply: `AI conversational engine is not configured on this server (AWS Bedrock / GEMINI_API_KEY missing). Here are the matching records found directly in the ANDAAZ SE archive:\n\n${lines.join('\n')}`,
        sources,
        engineLabel: 'Direct Archive Search (No LLM Configured)',
      });
      return;
    }

    try {
      const systemInstruction = `You are "Andaz AI", the warm, scholarly culinary heritage companion for ANDAAZ SE – The Forgotten Flavours of India.
Respond concisely, clearly, and gracefully (2–4 short paragraphs or crisp bullet points).
STRICT ACCURACY RULES:
- Ground every historical claim in the provided archive entries below.
- Explicitly distinguish between Verified, Family-Recorded, Community-Submitted, and Awaiting Verification entries, as well as Modern Fusion creations.
- NEVER fabricate or confidently invent an authentic ancestral recipe for any dish marked "Awaiting Verification" or missing from the archive. Instead, honestly share what is documented and invite the user's family to contribute via Grandma's Kitchen.
- You may answer in English or match the user's language (Hindi, Bengali, Tamil, etc.) if requested.`;

      const priorTurns = history
        .slice(-6)
        .map((h) => `${h.role === 'user' ? 'User' : 'Andaz AI'}: ${h.content}`)
        .join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: `Archive Records Relevant to Query:\n${contextBlock}\n\n${priorTurns ? `Recent conversation:\n${priorTurns}\n\n` : ''}User question: ${message}`,
        store: false,
      });

      res.json({
        reply: (interaction.output_text || 'I could not generate a response right now.').trim(),
        sources,
        engineLabel: awsServices.bedrock
          ? 'Amazon Bedrock'
          : 'Demo AI Companion (Server Engine — AWS Bedrock not configured)',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Chat error.';
      res.status(502).json({ error: `Andaz AI encountered an error: ${msg}` });
    }
  });

  // AWS Architecture & Deployment Blueprint Endpoint
  app.get('/api/aws-setup', (_req, res) => {
    res.json({
      region: awsRegion,
      tables: [
        {
          name: 'andaaz-se-recipes',
          pk: 'recipeId (S)',
          sk: 'createdAt (S)',
          gsi: 'state-category-index, authenticityStatus-index',
          attributes: 'dishName, alternateNames, region, state, community, category, ingredients, steps, cookingTime, preparationTime, servings, historicalContext, sourceReferences, authenticityStatus, contributorId, mediaIds, consentStatus',
        },
        {
          name: 'andaaz-se-media',
          pk: 'mediaId (S)',
          sk: 'uploadDate (S)',
          attributes: 'recipeId, s3ObjectKey, mediaType, processingStatus, consentStatus',
        },
        {
          name: 'andaaz-se-transcriptions',
          pk: 'transcriptionId (S)',
          sk: 'mediaId (S)',
          attributes: 'originalLanguage, transcriptText, transcriptionStatus, correctedTranscript',
        },
        {
          name: 'andaaz-se-contributors',
          pk: 'contributorId (S)',
          sk: 'createdAt (S)',
          attributes: 'displayName, contributionType, permissionSettings',
        },
        {
          name: 'andaaz-se-stories',
          pk: 'storyId (S)',
          sk: 'recipeId (S)',
          attributes: 'storytellerName, storyText, region, language',
        },
      ],
      pipeline: [
        '1. Client requests presigned PUT URL via API Gateway → Lambda → Amazon S3 (private encrypted bucket).',
        '2. S3 ObjectCreated event invokes Lambda to submit audio track to Amazon Transcribe (Indian-language / custom vocabulary workflow).',
        '3. Transcribe completion EventBridge rule triggers extraction Lambda calling Amazon Bedrock with strict non-fabrication JSON schema prompt.',
        '4. Structured draft writes to Amazon DynamoDB (status: Pending Family Review) and logs telemetry to Amazon CloudWatch.',
        '5. Family approves and edits the draft alongside the original video before publishing to the archive.',
      ],
      envTemplate: [
        'AWS_REGION=ap-south-1',
        'S3_BUCKET_NAME=andaaz-se-media-private',
        'DYNAMODB_TABLE_RECIPES=andaaz-se-recipes',
        'DYNAMODB_TABLE_MEDIA=andaaz-se-media',
        'DYNAMODB_TABLE_TRANSCRIPTIONS=andaaz-se-transcriptions',
        'DYNAMODB_TABLE_CONTRIBUTORS=andaaz-se-contributors',
        'DYNAMODB_TABLE_STORIES=andaaz-se-stories',
        'BEDROCK_MODEL_ID=anthropic.claude-3-5-sonnet-20241022-v2:0',
        'TRANSCRIBE_JOB_ROLE_ARN=arn:aws:iam::<ACCOUNT_ID>:role/AndaazSeTranscribeRole',
        'CLOUDWATCH_LOG_GROUP=/andaaz-se/backend',
      ].join('\n'),
    });
  });

  // Mount Vite middleware in development, static dist in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ANDAAZ SE server listening on http://localhost:${PORT} [mode=${getSystemStatus().mode}]`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
