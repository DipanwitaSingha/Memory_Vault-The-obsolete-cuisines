# ANDAAZ SE — The Forgotten Flavours of India

> *"From Grandma's Kitchen to Tomorrow's Generations."*

ANDAAZ SE is a digital museum and AI-assisted preservation archive dedicated to safeguarding traditional Indian recipes, forgotten regional dishes, ancestral techniques, indigenous ingredients, and family culinary stories.

## Features

- **Curated Heritage Archive** — Searchable collection spanning 19 Indian regional traditions (Bengal, Kashmir, Odisha, Bihar & Jharkhand, Parsi & Bene Israel, Rajasthan, Gujarat, Bhopal, Sikkim & Northeast, Assam, Maharashtra, Kerala, Tamil Nadu, Andhra Pradesh, Telangana & Hyderabad, Puducherry, Punjab & Haryana, Uttar Pradesh, Himachal & Uttarakhand).
- **Strict Authenticity Rules** — Every entry carries an explicit provenance status (`Verified`, `Family-Recorded`, `Community-Submitted`, or `Awaiting Verification`). Obscure or historically documented dishes without confirmed household ratios are preserved as open archival entries inviting family submissions—never fabricated.
- **Grandma's Kitchen Recording Studio** — Upload video/audio or record directly in the browser (with permission), validate uploads against S3 presigned metadata rules, capture/edit spoken transcripts, extract strictly grounded structured JSON recipes (marking missing fields `"Not specified"`), edit side-by-side, and publish with consent controls (`public`, `family`, `private`).
- **Interactive Culinary Map of India** — Explore regional food lineages, key indigenous ingredients, techniques, and seasonal traditions across 19 zones.
- **Old Roots, New Plates (Fusion Kitchen)** — Clearly labeled modern creations inspired by traditional Indian ingredients.
- **Andaz AI Companion** — Grounded conversational heritage guide citing exact archive records and authenticity labels.
- **Community Contributions & Family Dashboard** — Saved recipes, uploaded recordings, contribution approval queue, and family archive permissions.

## AWS Architecture & Demo Mode Transparency

This codebase detects AWS environment variables on the server (`server.ts`) and reports its runtime mode honestly via `/api/status`:

- **Live AWS Mode** (when `AWS_REGION`, `S3_BUCKET_NAME`, `DYNAMODB_TABLE_RECIPES`, `BEDROCK_MODEL_ID`, and IAM credentials are configured).
- **Demo Mode** (default when AWS credentials are absent) using a DynamoDB-compatible in-memory store with zero fake claims of live AWS S3, Transcribe, or Bedrock execution. If `GEMINI_API_KEY` is configured on the server, Grandma's Kitchen extraction and Andaz AI run through a transparently labeled server-side **Demo AI Preview** engine.

### Target AWS Services

1. **AWS Amplify** — Frontend hosting and CI/CD deployment.
2. **Amazon S3** — Encrypted private storage for videos, audio recordings, handwritten recipe photos, and utensil photographs using short-lived presigned URLs.
3. **Amazon Transcribe** — Speech-to-text conversion for Indian languages and regional accents.
4. **AWS Lambda** — Event-driven orchestration triggered by S3 uploads and Transcribe completion.
5. **Amazon Bedrock** — Grounded structured recipe extraction, summarization, and conversational archival companion.
6. **Amazon DynamoDB** — Structured storage across `recipes`, `media`, `transcriptions`, `contributors`, and `stories` tables.
7. **Amazon API Gateway & Cognito** — Authenticated API endpoints and optional family accounts.
8. **Amazon CloudWatch** — Error logging, job latency tracking, and operational alarms.

## Environment Variables

Copy `.env.example` and configure variables on your server/hosting platform (never expose secrets in `VITE_*` client variables):

```bash
AWS_REGION=ap-south-1
S3_BUCKET_NAME=andaaz-se-media-private
DYNAMODB_TABLE_RECIPES=andaaz-se-recipes
DYNAMODB_TABLE_MEDIA=andaaz-se-media
DYNAMODB_TABLE_TRANSCRIPTIONS=andaaz-se-transcriptions
DYNAMODB_TABLE_CONTRIBUTORS=andaaz-se-contributors
DYNAMODB_TABLE_STORIES=andaaz-se-stories
BEDROCK_MODEL_ID=anthropic.claude-3-5-sonnet-20241022-v2:0
TRANSCRIBE_JOB_ROLE_ARN=arn:aws:iam::<ACCOUNT_ID>:role/AndaazSeTranscribeRole
CLOUDWATCH_LOG_GROUP=/andaaz-se/backend
```

## API Endpoints

- `GET /api/status` — Live AWS vs Demo runtime mode detection (no secrets leaked)
- `GET /api/recipes` — Search/filter archive (`?q=&state=&status=&includePrivate=`)
- `GET /api/recipes/:id` — Retrieve single accession record
- `POST /api/recipes` — Persist structured recipe from Grandma's Kitchen
- `DELETE /api/recipes/:id` — Remove user-added record (consent revocation workflow)
- `GET / POST /api/contributions` & `PATCH /api/contributions/:id/status` — Community submissions and review queue
- `POST /api/studio/presign` — Validate media upload & prepare S3 object key
- `POST /api/studio/transcribe` — Audio transcription endpoint
- `POST /api/studio/extract` — Grounded JSON recipe extraction from transcript
- `POST /api/chat` — Andaz AI companion grounded in the archive
- `GET /api/aws-setup` — Schema and architecture blueprint
