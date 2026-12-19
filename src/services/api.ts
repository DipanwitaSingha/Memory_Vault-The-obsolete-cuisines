import type {
  RecipeRecord,
  ContributionRecord,
  SystemStatus,
  ExtractedRecipeDraft,
  ChatMessage,
} from '../types';

async function jsonRequest<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  getStatus: () => jsonRequest<SystemStatus>('/api/status'),

  getRecipes: (params?: { q?: string; state?: string; status?: string; includePrivate?: boolean }) => {
    const sp = new URLSearchParams();
    if (params?.q) sp.set('q', params.q);
    if (params?.state) sp.set('state', params.state);
    if (params?.status) sp.set('status', params.status);
    if (params?.includePrivate) sp.set('includePrivate', 'true');
    const qs = sp.toString();
    return jsonRequest<{ recipes: RecipeRecord[]; total: number; storageMode: string }>(
      `/api/recipes${qs ? `?${qs}` : ''}`
    );
  },

  createRecipe: (payload: Partial<RecipeRecord>) =>
    jsonRequest<{ recipe: RecipeRecord; storageMode: string }>('/api/recipes', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteRecipe: (id: string) =>
    jsonRequest<{ deleted: string }>(`/api/recipes/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getContributions: () =>
    jsonRequest<{ contributions: ContributionRecord[] }>('/api/contributions'),

  createContribution: (payload: Omit<ContributionRecord, 'contributionId' | 'status' | 'createdAt'>) =>
    jsonRequest<{ contribution: ContributionRecord }>('/api/contributions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateContributionStatus: (id: string, status: ContributionRecord['status']) =>
    jsonRequest<{ contribution: ContributionRecord }>(
      `/api/contributions/${encodeURIComponent(id)}/status`,
      { method: 'PATCH', body: JSON.stringify({ status }) }
    ),

  presignUpload: (payload: {
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    mediaKind: 'video' | 'audio' | 'image';
  }) =>
    jsonRequest<{
      mode: 'aws-live' | 'demo';
      s3ObjectKey: string;
      message: string;
      validated?: boolean;
    }>('/api/studio/presign', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  transcribeAudio: (payload: { audioBase64: string; mimeType: string; language: string }) =>
    jsonRequest<{ transcript: string; mode: string; engineLabel: string }>(
      '/api/studio/transcribe',
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  extractRecipe: (payload: {
    transcript: string;
    dishName: string;
    storytellerName: string;
    state: string;
    language: string;
    familyStory: string;
  }) =>
    jsonRequest<{ draft: ExtractedRecipeDraft; mode: string; engineLabel: string }>(
      '/api/studio/extract',
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  chat: (payload: {
    message: string;
    history: Array<{ role: 'user' | 'assistant'; content: string }>;
  }) =>
    jsonRequest<{
      reply: string;
      sources: ChatMessage['sources'];
      engineLabel: string;
    }>('/api/chat', { method: 'POST', body: JSON.stringify(payload) }),

  getAwsSetup: () =>
    jsonRequest<{
      region: string;
      tables: Array<{ name: string; pk: string; sk: string; gsi?: string; attributes: string }>;
      pipeline: string[];
      envTemplate: string;
    }>('/api/aws-setup'),
};
