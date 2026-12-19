export type AuthenticityStatus =
  | 'Verified'
  | 'Family-Recorded'
  | 'Community-Submitted'
  | 'Awaiting Verification';

export type DietaryType = 'Vegetarian' | 'Non-Vegetarian' | 'Vegan' | 'Eggetarian';

export type RecipeCategory =
  | 'Traditional Sweets'
  | 'Breakfast & Snacks'
  | 'Main Courses'
  | 'Seasonal Dishes'
  | 'Fermented Foods'
  | 'Preserved Foods'
  | 'Indigenous Ingredients'
  | 'Forgotten Royal Recipes'
  | 'Festival & Ceremonial'
  | 'Family-Secret'
  | 'Modern Fusion';

export interface IngredientItem {
  name: string;
  quantity: string;
  notes?: string;
}

export interface RecipeRecord {
  recipeId: string;
  accessionNo: string;
  dishName: string;
  regionalName: string;
  alternateNames?: string[];
  state: string;
  region: 'East' | 'North' | 'West' | 'South' | 'Northeast' | 'Central' | 'Deccan';
  community: string;
  historicalPeriod?: string;
  dietary: DietaryType;
  category: RecipeCategory[];
  season?: string;
  difficulty?: 'Simple' | 'Moderate' | 'Heirloom Craft' | 'Not specified';
  preparationTime?: string;
  cookingTime?: string;
  servings?: string;
  summary: string;
  historicalContext: string;
  whyRare?: string;
  ingredients: IngredientItem[];
  steps: string[];
  traditionalUtensils: string[];
  grandmaTips?: string[];
  variations?: string[];
  culturalSignificance?: string;
  foodSafetyNotes?: string;
  sourceReferences: string;
  authenticityStatus: AuthenticityStatus;
  contributorName: string;
  contributorId: string;
  recordedByGrandma?: boolean;
  originalLanguage?: string;
  originalTranscript?: string;
  familyStory?: string;
  imageUrl?: string;
  imageCaption?: string;
  paletteTone: 'terracotta' | 'turmeric' | 'cardamom' | 'walnut' | 'indigo' | 'copper';
  consentStatus: 'public' | 'family' | 'private';
  createdAt: string;
  // Fusion-only fields
  isFusion?: boolean;
  traditionalInspiration?: string;
  modernTechnique?: string;
  whatMakesItUnique?: string;
  // Archival incomplete flag (for obscure dishes awaiting community documentation)
  awaitingInstructions?: boolean;
  contributionPrompt?: string;
}

export interface ContributionRecord {
  contributionId: string;
  type: 'Family Recipe' | 'Handwritten Photo' | 'Voice Recording' | 'Utensil Photo' | 'Interview' | 'Correction';
  dishName: string;
  state: string;
  region?: string;
  contributorName: string;
  storytellerName?: string;
  relationship?: string;
  language?: string;
  notes: string;
  consentStatus: 'public' | 'family' | 'private';
  status: 'Pending Review' | 'Approved' | 'Needs Verification';
  targetRecipeId?: string;
  mediaFileName?: string;
  createdAt: string;
}

export interface StateProfile {
  id: string;
  name: string;
  region: RecipeRecord['region'];
  culinarySubtitle: string;
  keyIngredients: string[];
  traditionalTechniques: string[];
  culturalBackground: string;
  seasonalHighlight: string;
  mapX: number;
  mapY: number;
}

export interface SystemStatus {
  mode: 'aws-live' | 'demo';
  awsConfigured: boolean;
  awsServices: {
    s3: boolean;
    transcribe: boolean;
    bedrock: boolean;
    dynamodb: boolean;
    cloudwatch: boolean;
  };
  aiPreviewAvailable: boolean;
  storageLabel: string;
  aiEngineLabel: string;
  awsRegion: string;
}

export interface ExtractedRecipeDraft {
  dishName: string;
  regionalName: string;
  state: string;
  community: string;
  originalLanguage: string;
  storytellerName: string;
  preparationTime: string;
  cookingTime: string;
  cookingTemperature: string;
  servings: string;
  ingredients: IngredientItem[];
  steps: string[];
  specialTechniques: string[];
  traditionalUtensils: string[];
  secretTips: string[];
  regionalContext: string;
  culturalBackground: string;
  familyStory: string;
  missingInformationNotes: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: Array<{
    recipeId: string;
    dishName: string;
    state: string;
    authenticityStatus: AuthenticityStatus;
  }>;
  engineLabel?: string;
  timestamp: string;
}

export type AppView =
  | 'home'
  | 'archive'
  | 'detail'
  | 'kitchen'
  | 'atlas'
  | 'fusion'
  | 'contribute'
  | 'dashboard'
  | 'aws-guide'
  | 'showcase';
