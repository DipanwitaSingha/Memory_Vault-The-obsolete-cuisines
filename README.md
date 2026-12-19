# 🍲 ANDAAZ SE — The Forgotten Flavours of India

### Preserving Yesterday's Flavours for Tomorrow's Generations.
<p align="center">
  <a href="https://andaaz-se-the-forgotten-flavours-of-india.ai.studio">
    🌐 VISIT LIVE WEBSITE
  </a>
</p>


<p align="center">
  <b>An AI-powered digital archive for preserving India's forgotten recipes, ancestral cooking techniques, regional cuisines and culinary memories.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/AWS-Cloud%20Powered-orange?logo=amazonaws" />
  <img src="https://img.shields.io/badge/AI-Amazon%20Bedrock-purple" />
  <img src="https://img.shields.io/badge/Frontend-React-blue?logo=react" />
  <img src="https://img.shields.io/badge/Database-DynamoDB-red?logo=amazondynamodb" />
  <img src="https://img.shields.io/badge/Status-Hackathon%20Project-success" />
</p>

---

## 🌿 About The Project

**ANDAAZ SE** is an AI-powered culinary heritage preservation platform developed with the vision of protecting India's traditional food culture from disappearing over generations.

India has an incredibly diverse culinary history. From traditional Bengali pithas and forgotten Kashmiri winter preparations to indigenous Northeast Indian ingredients and historical royal-kitchen recipes, countless dishes carry generations of knowledge, memories and cultural identity.

However, many of these recipes are passed down orally through grandparents and family members. As lifestyles modernize, traditional cooking practices are gradually being forgotten.

ANDAAZ SE aims to bridge this generational gap by combining **Artificial Intelligence, Cloud Computing and Digital Archiving**.

The platform allows users to record their grandparents cooking, upload videos and audio, automatically transcribe their instructions, extract structured recipes using generative AI and securely preserve everything in an AWS-powered digital archive.

> "Every grandmother has a recipe worth remembering. Every kitchen holds a story worth preserving."

## 🎯 Problem Statement

Traditional culinary knowledge faces several challenges:

- **Loss of ancestral knowledge:** Traditional recipes are often transmitted verbally and may disappear when older generations are no longer able to pass them down.
- **Modern lifestyle changes:** Younger generations increasingly have limited exposure to traditional cooking techniques.
- **Lack of digital documentation:** Many rare regional recipes have no easily accessible, structured digital documentation.
- **Regional food invisibility:** Lesser-known dishes from indigenous communities and rural households receive limited digital representation.
- **Language barriers:** Traditional cooking instructions are frequently shared in regional languages and dialects.
- **Loss of cooking techniques:** Seasonal preservation, fermentation, indigenous ingredients and traditional preparation methods are often overlooked.

## 💡 Our Solution

ANDAAZ SE transforms traditional cooking knowledge into a searchable, accessible and digitally preserved culinary heritage archive.

Using AWS services and AI-powered processing, the platform converts real cooking recordings into structured recipes while retaining the original storyteller's voice, words and cultural context.

### How It Works

1. Record a grandparent or family member preparing a traditional dish.
2. Upload the cooking video or audio recording.
3. Store the original media securely in Amazon S3.
4. Convert spoken cooking instructions into text using Amazon Transcribe.
5. Process the transcript using Amazon Bedrock.
6. Extract ingredients, measurements, preparation steps and culinary stories.
7. Process the information through AWS Lambda.
8. Store the structured recipe and associated metadata in Amazon DynamoDB.
9. Display the preserved recipe in the digital culinary archive.

**The objective is not to replace traditional knowledge with AI, but to use AI to preserve it.**

---

## ✨ Key Features

### 1. 👵 Grandma's Kitchen — AI Recipe Recording Studio

The heart of ANDAAZ SE.

Users can upload cooking videos or audio recordings of their grandparents preparing traditional dishes.

Features include:
- Cooking video and audio uploads.
- Voice-to-text transcription.
- AI-powered recipe extraction.
- Ingredient and quantity identification.
- Automatic step-by-step recipe generation.
- Preservation of original cooking instructions.
- Family storyteller attribution.
- Original recording playback.

### 2. 🏺 Forgotten Food Archive

A digital collection of traditional, rare and lesser-known Indian recipes.

Explore dishes by:
- State and region.
- Cultural community.
- Ingredients.
- Cooking methods.
- Traditional sweets.
- Seasonal preparations.
- Indigenous food practices.
- Historical and family-recorded recipes.

Every recipe can include its regional origin, cultural background, ingredients, preparation instructions and authenticity status.

### 3. 🗺️ Interactive Culinary Map of India

Discover India's culinary diversity through an interactive regional map.

Select a state to explore its traditional food culture, local ingredients, forgotten recipes and indigenous cooking methods.

Examples:
- West Bengal — Gokul Pitha, Patishapta, Dudh Puli.
- Kashmir — Hokh Syun and traditional sun-dried vegetables.
- Odisha — Rasabali, Enduri Pitha and Manda Pitha.
- Bihar — Gular Chokha and traditional rural preparations.
- Sikkim — Sisnu Ko Jhol and traditional bamboo shoot dishes.

### 4. 🤖 Andaz AI — Culinary Heritage Assistant

An AI-powered conversational assistant using Amazon Bedrock.

Users can ask questions such as:

- Which forgotten Bengali dishes use coconut?
- How is traditional Gokul Pitha prepared?
- What is the history of Hokh Syun?
- Which Indian recipes use indigenous bamboo shoots?
- Suggest a fusion dish using traditional black sesame.
- Explain a recipe recorded in my grandmother's voice.

The assistant should prioritize information from the preserved recipe archive and clearly identify unverified historical information.

### 5. 🍜 Fusion Kitchen — Old Roots, New Plates

A creative section combining traditional Indian ingredients with modern cooking techniques.

Featured concepts:
- Smoked Black Sesame Pleated Momos.
- Regional Spinach Ramen.
- Mishti Doi Cheesecake.
- Gajar Halwa Tart.
- Mango Leaf Chicken.
- Teak Leaf Prawns.
- Millet Risotto.
- Bamboo Shoot Tacos.
- Rasabali Mousse.

This section encourages younger generations to rediscover traditional ingredients through contemporary culinary experimentation.

### 6. 📖 The Memory Vault

A digital family culinary archive preserving:

- Original cooking recordings.
- Grandparents' voices.
- Transcribed recipes.
- Handwritten recipe photographs.
- Family cooking stories.
- Traditional utensils and techniques.
- Regional variations.

It aims to make culinary knowledge accessible to future generations while respecting family privacy and contributor permissions.

### 7. 🌍 Community Recipe Contributions

Allow families and communities to contribute their culinary heritage.

Users can:
- Submit traditional family recipes.
- Upload handwritten recipes.
- Record elderly family members.
- Share indigenous ingredients.
- Document seasonal food practices.
- Correct or improve existing entries.

---

## ☁️ AWS Architecture

ANDAAZ SE uses AWS cloud services to build a scalable and serverless culinary preservation platform.

| AWS Service | Purpose |
|---|---|
| AWS Amplify | Frontend hosting and deployment |
| Amazon S3 | Storage of cooking videos, audio and photographs |
| Amazon Transcribe | Speech-to-text transcription |
| Amazon Bedrock | AI recipe extraction and language processing |
| AWS Lambda | Serverless backend processing |
| Amazon DynamoDB | Structured recipe and metadata storage |
| Amazon API Gateway | Secure API communication |
| Amazon Cognito | User authentication |
| Amazon CloudWatch | Monitoring and logging |

### System Workflow

```mermaid
flowchart TD
    A["Grandparent Cooking Recording"] --> B["Upload Video / Audio"]
    B --> C["Amazon S3"]
    C --> D["AWS Lambda"]
    D --> E["Amazon Transcribe"]
    E --> F["Speech-to-Text Transcript"]
    F --> G["Amazon Bedrock"]
    G --> H["Extract Ingredients & Instructions"]
    H --> I["AWS Lambda"]
    I --> J["Amazon DynamoDB"]
    J --> K["ANDAAZ SE Recipe Archive"]
    K --> L["Explore, Learn & Preserve"]
```

### AWS Service Responsibilities

**Amazon S3**
- Stores original cooking recordings.
- Stores recipe photographs and associated media.
- Preserves original family recordings.

**Amazon Transcribe**
- Converts recorded speech into text.
- Helps document cooking instructions.
- Supports transcription workflows for supported languages.

**Amazon Bedrock**
- Extracts recipe information from transcripts.
- Structures ingredients and preparation instructions.
- Generates summaries and translations.
- Powers the Andaz AI culinary assistant.

**AWS Lambda**
- Coordinates backend processing.
- Handles upload events and processing requests.
- Connects transcription and AI extraction workflows.
- Saves approved recipe information.

**Amazon DynamoDB**
- Stores structured recipe information.
- Maintains recipe metadata and contributor information.
- Supports efficient recipe retrieval.

**AWS Amplify**
- Hosts and deploys the frontend.
- Provides an integration point for the application backend.

---

## 🛠️ Technology Stack

### Frontend
- React.js
- TypeScript
- HTML5
- CSS3
- Tailwind CSS
- Framer Motion

### Backend and Cloud
- Amazon Web Services (AWS)
- AWS Lambda
- Amazon S3
- Amazon DynamoDB
- Amazon API Gateway
- AWS Amplify

### Artificial Intelligence
- Amazon Bedrock
- Amazon Transcribe
- Generative AI
- Natural Language Processing
- Speech-to-Text Processing

### Development Tools
- Git
- GitHub
- VS Code
- npm

---

## 🍛 Initial Culinary Collection

The initial archive focuses on regional and lesser-known Indian food traditions.

| Region | Traditional Dishes |
|---|---|
| Bengal | Gokul Pitha, Patishapta, Dudh Puli, Pur Bhora Chalkumro |
| Kashmir | Hokh Syun, Haak Saag |
| Bihar | Gular Chokha, Thekua |
| Rajasthan | Aanth Ke Kabab, Phopalia Ki Sabzi |
| Gujarat | Kuver Paak, Sukhdi |
| Sikkim | Sisnu Ko Jhol |
| Odisha | Rasabali, Enduri Pitha |
| Parsi | Saat Padri, Bhujela Bhing, Eeda Pak |
| Hyderabad | Seven-Tadka Soup, Anokhi Kheer |
| Bhopal | Parinda-e-Khaas, Khandaiyan |
| Puducherry | Pork with Jaggery and Green Chillies |
| Northeast India | Basta, Gundruk, Kinema |

The archive will expand through family contributions, community knowledge and historical research.

**Recipe authenticity matters:** Historical descriptions and unverified recipes are clearly distinguished from verified family-recorded preparations. AI must not invent ingredients or cooking instructions and present them as authentic heritage.

---

## 🚀 Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git
- Visual Studio Code
- An AWS account

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/ANDAAZ-SE.git
```

### 2. Navigate to the Project

```bash
cd ANDAAZ-SE
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project directory.

Example configuration:

```env
VITE_API_BASE_URL=your_api_gateway_url
VITE_AWS_REGION=your_aws_region
VITE_AWS_USER_POOL_ID=your_cognito_user_pool_id
VITE_AWS_USER_POOL_CLIENT_ID=your_cognito_client_id
```

Never store AWS secret access keys in frontend environment variables. Use backend IAM roles and secure authentication.

### 5. Run the Development Server

```bash
npm run dev
```

### 6. Open the Application

```text
http://localhost:5173
```

**Note:** Actual AWS processing requires configured AWS resources, permissions and backend endpoints. Local development can use sample recipe data until the integrations are configured.

---

## 🗄️ Database Structure

Amazon DynamoDB stores structured information about recipes, contributors and uploaded media.

### Recipe Data

```json
{
  "recipeId": "recipe_001",
  "dishName": "Gajar Ka Halwa",
  "region": "India",
  "category": "Traditional Sweet",
  "contributor": "Family Recording",
  "authenticityStatus": "Family-Recorded",
  "ingredients": [
    "Carrots",
    "Milk",
    "Sugar",
    "Ghee",
    "Cardamom"
  ],
  "preparationTime": "Not specified",
  "cookingTime": "Not specified",
  "source": "Grandmother's cooking recording",
  "mediaStatus": "Uploaded"
}
```

This is an illustrative record. Actual ingredient quantities and instructions must come from the recorded family recipe.

---

## 🎬 Amazon Winter Hackathon — Three-Minute Demo

The proposed demonstration showcases the complete AI-powered preservation workflow using a real family cooking recording.

| Time | Demonstration |
|---|---|
| 00:00–00:25 | Introduce ANDAAZ SE and the problem of disappearing culinary heritage |
| 00:25–00:55 | Upload grandmother's Gajar Ka Halwa cooking video |
| 00:55–01:25 | Demonstrate Amazon S3 and Amazon Transcribe |
| 01:25–01:55 | Show AWS Lambda and Amazon Bedrock extracting recipe information |
| 01:55–02:20 | Display and save the structured recipe in DynamoDB |
| 02:20–02:45 | Explore the Forgotten Food Archive and Indian culinary map |
| 02:45–03:00 | Explain the project's vision and generational impact |

### Closing Message

"Technology should not replace our traditions. It should preserve them. With ANDAAZ SE, every generation gets to taste the memories of the generation before."

---

## 🌱 Future Scope

- Expand the archive to cover all Indian states and indigenous communities.
- Improve regional-language transcription and translation.
- Introduce family-controlled private culinary archives.
- Enable community verification of traditional recipes.
- Add AI-powered ingredient recognition from cooking videos.
- Introduce traditional cooking technique detection.
- Develop an interactive virtual culinary museum.
- Expand the platform to preserve traditional recipes from other countries.
- Build educational experiences for schools and culinary institutions.

---

## ❤️ Social Impact

ANDAAZ SE aims to:

- Preserve India's intangible culinary heritage.
- Connect younger generations with their grandparents.
- Encourage documentation of regional and indigenous food traditions.
- Promote cultural diversity through food.
- Preserve traditional knowledge through accessible technology.
- Create a digital legacy for future generations.

## 👩‍💻 Project Vision

Built around a simple belief:

**Our grandparents carry generations of knowledge in their kitchens. Their recipes deserve more than fading memories. They deserve a future.**

ANDAAZ SE brings together traditional wisdom and modern technology to make that future possible.

---

## 🏷️ Project Information

**Project Name:** ANDAAZ SE – The Forgotten Flavours of India

**Domain:** Artificial Intelligence | Cloud Computing | Food Heritage Preservation

**Hackathon:** Amazon Winter Hackathon

**Cloud Platform:** Amazon Web Services

**Primary AI Services:** Amazon Bedrock and Amazon Transcribe

**Primary Storage:** Amazon S3 and Amazon DynamoDB

**Project Type:** AI-powered cultural heritage preservation platform

---

<p align="center">
  <b>ANDAAZ SE — Preserving Yesterday's Flavours for Tomorrow's Generations. ❤️</b>
</p>

<p align="center">
  Made with ❤️ to preserve India's culinary heritage.
</p>
