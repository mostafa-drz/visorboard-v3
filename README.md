# Visorboard V3

**AI-Powered Workforce Concierge**

*"We place freelance & AI agents in your business so you can do more and hire less"*

---

## Product Overview

Visorboard is a conversational AI platform that helps businesses discover and access the right freelance, fractional, and AI-powered services through natural dialogue. Rather than browsing catalogs or filling out forms, users describe their needs in plain language and receive personalized recommendations through an intelligent chat experience.

### Key Features

- **Value-First Experience:** Anonymous users can explore and get recommendations before signing up
- **Conversational Discovery:** AI asks clarifying questions naturally through chat with quick-reply buttons
- **Intelligent Recommendations:** RAG-powered search over curated service catalog
- **Multi-Service Selection:** Select multiple services and submit batch quotation requests
- **Persistent Context:** Authenticated users maintain one continuous conversation with full history
- **Single-Page Experience:** Everything happens in one unified chat interface

---

## Business Problem

### The Challenge

Businesses struggle to find the right talent and services for their needs:
- **Overwhelming Options:** Too many platforms, marketplaces, and service providers
- **Time-Consuming Research:** Hours spent evaluating different services and providers
- **Unclear Requirements:** Difficulty articulating exactly what they need
- **Decision Paralysis:** Analysis paralysis when comparing similar options
- **Fragmented Process:** Multiple platforms for different service types

### Our Solution

Visorboard acts as an intelligent concierge that:
1. **Understands Context:** Through conversational AI, learns about the user's specific needs, stage, and constraints
2. **Provides Guidance:** Asks smart clarifying questions to refine recommendations
3. **Curates Options:** Surfaces relevant services from a carefully curated catalog (freelance, fractional, AI agents)
4. **Simplifies Decision-Making:** Presents recommendations with clear explanations
5. **Streamlines Engagement:** One-click request submission to multiple service providers

### Target Users

- **Startups & Small Businesses:** Need expertise but can't afford full-time hires
- **Product Teams:** Launching MVPs and need temporary specialized talent
- **Growing Companies:** Scaling operations without inflating headcount
- **Founders:** Need strategic guidance without hiring executives

---

## Architecture

### Tech Stack

**Frontend:**
- Next.js 15 (App Router)
- React 19
- TypeScript (strict mode)
- Tailwind CSS v4
- shadcn/ui (Radix UI primitives)

**AI & Search:**
- Vercel AI SDK (`ai` package) - Chat streaming with `AssistantResponse`
- OpenAI Assistants API - Conversational AI with built-in thread management
- OpenAI GPT-4 (via Assistant) - Natural language understanding
- OpenAI Vector Store - RAG over service catalog via `file_search` tool
- Custom function calling - searchPackages, showContactForm, getRequestStatus

**Backend & Database:**
- Next.js API Routes
- Firebase Authentication (Email/Password)
- Firestore (NoSQL database)
- HTTPOnly cookies for session management

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         User Browser                         │
│  ┌───────────────────────────────────────────────────────┐  │
│  │   Single-Page Chat Interface (/)                       │  │
│  │   - Anonymous: Mocked responses + Browser Storage     │  │
│  │   - Authenticated: Real AI + Firestore persistence    │  │
│  └───────────────────────────────────────────────────────┘  │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    Next.js Application                       │
│  ┌──────────────────┐  ┌─────────────────────────────────┐ │
│  │  Frontend Pages  │  │      API Routes                  │ │
│  │  - / (chat)      │  │  - /api/chat (AI streaming)     │ │
│  │  - /auth/*       │  │  - /api/auth/* (cookies)        │ │
│  └──────────────────┘  └─────────────────────────────────┘ │
└──────────────────┬──────────────────┬───────────────────────┘
                   │                  │
         ┌─────────▼─────────┐       │
         │  Vercel AI SDK    │       │
         │  - Streaming      │       │
         │  - Function calls │       │
         └─────────┬─────────┘       │
                   │                 │
                   ▼                 ▼
┌─────────────────────────────────────────────────────────────┐
│                      External Services                       │
│  ┌────────────────────┐  ┌─────────────────────────────┐   │
│  │  OpenAI API        │  │  Firebase                    │   │
│  │  - GPT-4           │  │  - Authentication            │   │
│  │  - Vector Store    │  │  - Firestore Database        │   │
│  │  - Embeddings      │  │  - Session Management        │   │
│  └────────────────────┘  └─────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Data Model

#### SearchSession (Firestore)
```typescript
{
  id: string;
  user_id: string;

  // OpenAI Integration
  thread_id: string;              // OpenAI thread for conversation

  // Conversation State
  messages: Message[];            // Last 50 messages for context

  // Package Selection
  selected_service_ids: string[];
  quotation_requests: QuotationRequest[];

  // Metadata
  created_at: string;
  updated_at: string;
}
```

#### Anonymous User State (Browser Storage)
```typescript
{
  query: string;
  mock_messages: Message[];
  selected_packages: string[];
}
```

### User Flows

#### Anonymous User Journey
1. Land on `/` → Enter query
2. Receive 3 mocked clarifying questions (one-by-one)
3. See mocked package recommendations
4. Select packages → Signup gate appears
5. Choose "Sign Up" or "I'll do this later"

#### Authenticated User Journey
1. Sign up → `/auth/onboarding` (Role + Company)
2. Return to `/` with previous context restored
3. AI conversation with real OpenAI + Vector Store RAG
4. Select packages via checkboxes → Submit button
5. Fill contact form → Submit quotation request
6. Continue chatting in same persistent session

### AI Function Calling (Tools)

Authenticated users' AI has access to these tools:

1. **`searchPackages(query, category?)`**
   - Queries OpenAI Vector Store for relevant services
   - Returns ranked recommendations based on semantic similarity

2. **`showContactForm()`**
   - Triggers contact form to appear in chat
   - Collects: name, email, phone, message

3. **`getRequestStatus(requestId?)`**
   - Retrieves status of submitted quotation requests
   - Returns: pending, quoted, completed

### Knowledge Management

**Service Catalog:**
- 3 CSV files: freelance-fractional, ai-assistants, tool-implementation
- Uploaded to OpenAI Vector Store via console
- Embeddings generated automatically by OpenAI
- Updates: Replace files in Vector Store (no code changes needed)

**Categories:**
- GTM, Product, Operations, Analytics, Finance
- Content, Design, Branding, Website, Marketing
- Legal, Sales, People

---

## Key Design Decisions

### Why Vercel AI SDK?
- Best-in-class DX for streaming chat interfaces
- Built-in React hooks (`useChat`) with loading/error states
- Seamless function calling support
- Framework-agnostic, works perfectly with Next.js

### Why OpenAI Vector Store?
- Managed embeddings (no pipeline to build)
- Easy file upload through console
- Built-in semantic search
- No separate vector DB to maintain (Pinecone, Weaviate, etc.)

### Why One Session Per User?
- Simplifies UX (no session management for users)
- Maintains full context across all interactions
- Natural conversation flow without fragmentation
- Easy to implement and reason about

### Why Mock Anonymous Experience?
- Zero AI costs for exploratory users
- No need for anonymous user token management
- Controlled, predictable experience for demos
- Fast, instant responses

### Why Single-Page App?
- Reduces cognitive load (no navigation)
- Seamless conversation flow
- Mobile-first design
- Faster perceived performance

---

## Project Structure

```
visorboard-v3/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Main chat page (anon + auth)
│   │   ├── layout.tsx                  # Root layout with providers
│   │   ├── globals.css                 # Tailwind v4 config
│   │   ├── api/
│   │   │   ├── chat/
│   │   │   │   └── route.ts            # Vercel AI SDK endpoint
│   │   │   └── auth/
│   │   │       ├── set-cookie/route.ts
│   │   │       └── clear-cookie/route.ts
│   │   └── auth/
│   │       ├── onboarding/
│   │       │   └── page.tsx            # Post-signup questions
│   │       └── login/
│   │           └── page.tsx            # Sign in page
│   │
│   ├── components/
│   │   ├── ui/                         # shadcn/ui components
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── card.tsx
│   │   │   └── ...
│   │   ├── chat/
│   │   │   ├── ChatInterface.tsx       # Main chat component
│   │   │   ├── MessageList.tsx
│   │   │   ├── MessageInput.tsx
│   │   │   ├── QuickReplyButtons.tsx
│   │   │   └── PackageCard.tsx
│   │   ├── anonymous/
│   │   │   ├── MockChatFlow.tsx        # Anonymous mock logic
│   │   │   └── SignupGate.tsx          # Signup modal
│   │   └── packages/
│   │       ├── PackageSelector.tsx     # Checkbox selection
│   │       └── ContactForm.tsx
│   │
│   ├── lib/
│   │   ├── ai/
│   │   │   ├── openai.ts               # OpenAI client setup
│   │   │   ├── vector-store.ts         # Vector store queries
│   │   │   └── tools.ts                # Function call definitions
│   │   ├── firebase/
│   │   │   ├── config.ts               # Client Firebase setup
│   │   │   ├── admin.ts                # Admin SDK
│   │   │   ├── auth-context.tsx        # Auth provider
│   │   │   └── sessions.ts             # Firestore operations
│   │   ├── types/
│   │   │   ├── search-session.ts
│   │   │   ├── services.ts
│   │   │   └── messages.ts
│   │   └── utils.ts
│   │
│   └── hooks/
│       ├── useAnonymousChat.ts         # Browser storage management
│       └── useAuthenticatedChat.ts     # Firestore + AI integration
│
├── public/
│   └── data/
│       ├── freelance-fractional.csv    # Service catalogs (reference)
│       ├── ai-assistants.csv
│       └── tool-implementation.csv
│
├── .env.local                          # Environment variables
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## Environment Variables

Create a `.env.local` file in the project root with the following variables:

```bash
# Firebase Client (Public)
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...

# Firebase Admin (Server-side - KEEP SECRET!)
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account",...}

# OpenAI Assistants API (Milestone 3+)
OPENAI_API_KEY=sk-...
OPENAI_ASSISTANT_ID=asst_...
OPENAI_VECTOR_STORE_ID=vs_...
```

See `.env.example` for a complete template with inline comments.

---

## Development Roadmap

### Phase 1: Anonymous Experience ✓
- [x] Project setup
- [ ] Basic chat UI with Tailwind v4
- [ ] Mock conversation flow (3 questions)
- [ ] Mocked package display
- [ ] Signup gate modal
- [ ] Browser storage management

### Phase 2: Authentication & Onboarding
- [ ] Firebase Authentication setup
- [ ] Email/password sign-up flow
- [ ] Onboarding page (role + company)
- [ ] Browser storage → Firestore migration
- [ ] Session creation logic

### Phase 3: AI Integration
- [ ] Vercel AI SDK setup
- [ ] OpenAI client configuration
- [ ] Vector Store integration
- [ ] Streaming chat implementation
- [ ] Function calling (3 tools)
- [ ] Thread management

### Phase 4: Complete Flow
- [ ] Package selection UI (checkboxes)
- [ ] Contact form component
- [ ] Quotation request submission
- [ ] Request status tracking
- [ ] Conversation history display

### Phase 5: Polish & Deploy
- [ ] Error handling & loading states
- [ ] Mobile responsiveness
- [ ] Performance optimization
- [ ] Firebase deployment
- [ ] Production testing

---

## Getting Started

### Quick Start (Existing Team Members)

If you have access to Visorboard V2:

```bash
# 1. Copy Firebase credentials from V2
cp ../visorboard-v2/.env.local .env.local

# 2. Install and run
npm install
npm run dev
```

### First-Time Setup

**1. Install dependencies**
```bash
npm install
```

**2. Firebase Setup**

**Option A: Use existing V2 project (recommended)**
- Get credentials from V2 `.env.local`
- Verify Firebase Console has Auth + Firestore enabled

**Option B: Create new Firebase project**
1. Go to [Firebase Console](https://console.firebase.google.com/) → Add project
2. Enable Authentication → Email/Password + Email link (passwordless)
3. Create Firestore database (production mode)
4. Get web app credentials from Project Settings
5. Generate service account key for Admin SDK

**3. Deploy Security Rules**

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login and initialize
firebase login
firebase init firestore  # Select your project, accept firestore.rules

# Deploy rules
firebase deploy --only firestore:rules
```

**4. Environment Variables**

Create `.env.local`:

```bash
# Firebase Client
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...

# Firebase Admin (minified JSON, one line)
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account",...}

# OpenAI (for Milestone 3+)
# OPENAI_API_KEY=sk-...
# OPENAI_ASSISTANT_ID=asst_...
# OPENAI_VECTOR_STORE_ID=vs_...
```

**5. Run & Verify**

```bash
npm run dev
# Open http://localhost:3000
# Test signup at /auth/signup
# Verify user created in Firebase Console → Firestore
```

---

## Contributing

This is a private project. For questions or suggestions, contact the product team.

---

## License

Proprietary - All rights reserved
