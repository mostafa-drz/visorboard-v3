# Claude Development Context - Visorboard V3

This file contains important context and references for development. Read this before making changes to the codebase.

---

## Project Overview

Visorboard V3 is a complete redesign focused on **radical simplification**:
- Single-page chat experience (no dashboard, no complex navigation)
- Anonymous users get mocked responses (zero AI costs)
- Authenticated users get real AI with OpenAI Vector Store RAG
- One persistent session per user
- Vercel AI SDK for streaming chat + function calling

---

## Reference Codebases

### 1. Visorboard V2 (Previous Version)

**Location:** `/Users/mostafa/Dev/visorboard/visorboard-v2/`

**What to Reuse:**

- **UI Components:** `/src/components/ui/*`
  - All shadcn/ui components (button, input, card, badge, dialog, etc.)
  - Copy entire `ui/` folder as-is
  - Radix UI primitives with Tailwind styling

- **Firebase Setup:** `/src/lib/firebase/`
  - `config.ts` - Client Firebase configuration
  - `admin.ts` - Firebase Admin SDK setup
  - `auth-context.tsx` - Auth provider pattern (simplify for V3)

- **Type Definitions:** `/src/lib/types/`
  - `services.ts` - Service/package types
  - Use as reference for V3 types (we're simplifying SearchSession)

- **Tailwind Config:** `/src/app/globals.css`
  - Tailwind v4 setup with @theme syntax
  - OKLCH color definitions
  - Custom CSS variables

- **Service Data:** `/public/data/*.csv`
  - `freelance-fractional.csv`
  - `ai-assistants.csv`
  - `tool-implementation.csv`
  - Copy to V3 public/data/ for reference (will upload to OpenAI Vector Store)

**What NOT to Reuse:**

- ❌ Dashboard components (`/src/components/dashboard/*`)
- ❌ Dify integration (`/src/lib/dify/*`)
- ❌ Complex session management logic
- ❌ User migration utilities
- ❌ SearchSession sidebar components

### 2. Vercel AI SDK Examples

**Location:** `/Users/mostafa/Dev/vercel-ai-sdk/`

**Available Examples:**

- `ai/` - Core AI SDK examples
- `ai-chatbot/` - Full-featured chatbot implementation
- `ai-sdk-preview-attachments/` - File attachments in chat
- `ai-sdk-preview-internal-knowledge-base/` - RAG examples
- `ai-sdk-preview-roundtrips/` - Multi-turn conversations
- `ai-sdk-preview-use-object/` - Structured outputs
- `semantic-image-search/` - Vector search examples
- `vercel-ai-sdk-docs.md` - Documentation

**Key Patterns to Reference:**

1. **Streaming Chat with `useChat` hook:**
   - Look at `ai-chatbot/` for best practices
   - Client-side: `useChat()` hook from `ai/react`
   - Server-side: `streamText()` from `ai`

2. **Function Calling / Tools:**
   - Check `ai-chatbot/` for tool definitions
   - Pattern: Define tools → AI decides when to call → Handle results

3. **RAG Implementation:**
   - Review `ai-sdk-preview-internal-knowledge-base/`
   - Vector search → context retrieval → prompt injection

4. **API Route Structure:**
   - Standard pattern: `/app/api/chat/route.ts`
   - Use `streamText()` with OpenAI provider

---

## Architecture Decisions

### Anonymous vs Authenticated Flow

**Anonymous Users:**
- No Firebase Auth (no anonymous sign-in)
- Hardcoded Q&A flow in codebase
- Mocked package responses
- Browser localStorage for state
- Zero API calls to OpenAI

**Authenticated Users:**
- Firebase Email/Password authentication
- Real OpenAI API calls
- Firestore for persistence
- One SearchSession document per user
- OpenAI thread_id stored in session

### Data Flow

```
Anonymous:
User Input → MockChatFlow.tsx → Hardcoded Response → localStorage

Authenticated:
User Input → /api/chat → Vercel AI SDK → OpenAI API
                      ↓
                  Firestore (save message)
                      ↓
                  Stream Response → UI
```

### Session Management

**Simplified Model:**
```typescript
// ONE session per user, forever
users/{userId}/session (single document, not collection)
{
  id: string;
  user_id: string;
  thread_id: string;  // OpenAI thread
  messages: Message[]; // Last 50
  selected_service_ids: string[];
  quotation_requests: QuotationRequest[];
  created_at: string;
  updated_at: string;
}
```

---

## Implementation Guidelines

### Phase 1: Anonymous Experience (Current)

**Focus:** Get basic chat working with mocked responses

**Tasks:**
1. Copy UI components from V2
2. Set up Tailwind v4 (copy globals.css from V2)
3. Create chat interface components
4. Implement hardcoded Q&A flow
5. Add signup gate modal
6. Browser storage for state

**Files to Create:**
- `src/components/ui/*` (copy from V2)
- `src/components/chat/ChatInterface.tsx`
- `src/components/chat/MessageList.tsx`
- `src/components/chat/MessageInput.tsx`
- `src/components/chat/QuickReplyButtons.tsx`
- `src/components/anonymous/MockChatFlow.tsx`
- `src/components/anonymous/SignupGate.tsx`
- `src/hooks/useAnonymousChat.ts`

**No Dependencies Yet:**
- No AI SDK
- No Firebase
- No OpenAI
- Just React + Tailwind

### Phase 2: Authentication & Onboarding

**Focus:** Add Firebase auth + onboarding flow

**Reference V2:**
- Copy Firebase config from V2 `/src/lib/firebase/config.ts`
- Adapt auth context from V2 `/src/lib/firebase/auth-context.tsx`
- Remove anonymous auth logic (V3 doesn't use it)

**Tasks:**
1. Set up Firebase (same project as V2)
2. Create sign-up/sign-in pages
3. Onboarding page (role + company)
4. Migrate localStorage → Firestore on signup
5. Create initial SearchSession document

**Files to Create:**
- `src/lib/firebase/config.ts` (copy from V2)
- `src/lib/firebase/admin.ts` (copy from V2)
- `src/lib/firebase/auth-context.tsx` (simplified from V2)
- `src/lib/firebase/sessions.ts` (new, simplified)
- `src/app/auth/onboarding/page.tsx`
- `src/app/auth/login/page.tsx`

### Phase 3: AI Integration

**Focus:** OpenAI Assistants API + Vercel AI SDK

**IMPORTANT: Use OpenAI Assistants API (NOT Chat Completions)**

**Why Assistants API:**
- Built-in thread management (OpenAI manages conversation state)
- Automatic Vector Store search via `file_search` tool
- Less code to maintain (no manual embedding logic)
- Better context management across sessions
- Seamless Vercel AI SDK integration with `AssistantResponse`

**Reference Vercel AI SDK Examples:**
- Study `/Users/mostafa/Dev/vercel-ai-sdk/ai-chatbot/` for patterns
- Look for Assistants API integration examples
- Check `AssistantResponse` and `useAssistant` hook patterns
- Review tool/function calling with Assistants

**Tasks:**
1. Install dependencies: `npm install ai @ai-sdk/openai`
2. Create Vector Store in OpenAI console
3. Upload CSV files to Vector Store
4. Create Assistant in OpenAI console:
   - Enable `file_search` tool
   - Attach Vector Store
   - Configure system instructions
   - Copy Assistant ID
5. Implement `/api/chat` route with `AssistantResponse`
6. Define 3 custom tools (searchPackages, showContactForm, getRequestStatus)
7. Integrate `useAssistant` hook in frontend
8. Handle thread creation/retrieval

**Files to Create:**
- `src/lib/ai/openai.ts` - OpenAI client setup
- `src/lib/ai/tools.ts` - Custom tool implementations
- `src/app/api/chat/route.ts` - Assistants API streaming endpoint
- `src/hooks/useAuthenticatedChat.ts` - Frontend chat logic

**Key Code Pattern (Assistants API):**

```typescript
// app/api/chat/route.ts
import { AssistantResponse } from 'ai';
import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: Request) {
  const { threadId, message, userId } = await req.json();

  // Create or retrieve thread
  const thread = threadId
    ? await openai.beta.threads.retrieve(threadId)
    : await openai.beta.threads.create();

  // Add user message
  await openai.beta.threads.messages.create(thread.id, {
    role: 'user',
    content: message,
  });

  // Stream assistant response
  return AssistantResponse(
    { threadId: thread.id, messageId: message.id },
    async ({ forwardStream }) => {
      const runStream = openai.beta.threads.runs.stream(thread.id, {
        assistant_id: process.env.OPENAI_ASSISTANT_ID!,
      });

      // Handle tool calls (see MILESTONE-3.md for full example)
      await forwardStream(runStream);
    }
  );
}
```

### Phase 4: Complete Flow

**Focus:** Package selection + contact form

**Tasks:**
1. Package cards with checkboxes
2. Submit button (appears when packages selected)
3. Contact form in chat
4. Firestore quotation_requests collection
5. Request status tracking

---

## Key Technical Constraints

### Must Follow:

1. **No Anonymous Firebase Auth**
   - V2 used anonymous auth, V3 doesn't
   - Anonymous users are truly unauthenticated (just browser storage)

2. **One Session Per User**
   - Not a collection of sessions
   - Single document: `users/{userId}/session`
   - Simplifies everything

3. **Mock Anonymous Flow**
   - Hardcode 3 questions + responses
   - No AI API calls for anonymous users
   - Keep it simple, keep it fast

4. **Streaming Required**
   - Use Vercel AI SDK's streaming
   - `useChat` hook handles this automatically
   - Show typing indicator

5. **50 Message Limit**
   - Only store last 50 messages in Firestore
   - Trim older messages on each update
   - OpenAI thread maintains full history

6. **Vector Store Only**
   - Don't build custom embedding pipeline
   - Upload CSVs to OpenAI Vector Store via console
   - Use OpenAI's built-in search

---

## Environment Variables

### Required for Development:

```bash
# OpenAI (Phase 3+)
OPENAI_API_KEY=sk-proj-...
OPENAI_VECTOR_STORE_ID=vs_...

# Firebase Client (Phase 2+)
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Firebase Admin (Phase 2+)
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=
```

**Get Firebase credentials from V2:**
- Check `/Users/mostafa/Dev/visorboard/visorboard-v2/.env.local`
- Use same Firebase project

---

## Firestore Structure

```
visorboard-v3-db/
├── users/{userId}
│   ├── (user profile fields)
│   │   - email: string
│   │   - role: string
│   │   - company: string
│   │   - created_at: timestamp
│   │
│   └── session (single document, not collection!)
│       - id: string
│       - user_id: string
│       - thread_id: string
│       - messages: Message[] (last 50)
│       - selected_service_ids: string[]
│       - quotation_requests: QuotationRequest[]
│       - created_at: timestamp
│       - updated_at: timestamp
│
└── quotation_requests/{requestId}
    - user_id: string
    - service_ids: string[]
    - contact_info: {...}
    - status: 'pending' | 'quoted' | 'completed'
    - created_at: timestamp
```

**Security Rules:**
```
// users can only read/write their own data
match /users/{userId} {
  allow read, write: if request.auth.uid == userId;

  match /session {
    allow read, write: if request.auth.uid == userId;
  }
}
```

---

## Common Patterns from V2 to Reuse

### 1. Tailwind Utilities (globals.css)

V2 has excellent Tailwind v4 setup - copy the entire globals.css.

### 2. shadcn/ui Components

All UI components are well-implemented in V2:
- Consistent styling
- Accessible (Radix UI)
- Dark mode ready (though we're not using it)

Copy these from V2 `src/components/ui/`:
- button.tsx
- input.tsx
- card.tsx
- badge.tsx
- dialog.tsx
- dropdown-menu.tsx

### 3. Firebase Auth Cookie Management

V2 uses HTTPOnly cookies for secure auth:
- `/api/auth/set-cookie` - Set auth cookie
- `/api/auth/clear-cookie` - Clear on logout

**Copy from V2:**
- `src/app/api/auth/set-cookie/route.ts`
- `src/app/api/auth/clear-cookie/route.ts`

### 4. Error Handling Pattern

V2 has good error handling for Firebase operations:

```typescript
try {
  // Firebase operation
} catch (error) {
  console.error('Error:', error);
  // Show user-friendly message
}
```

---

## What's Different from V2

### Removed Complexity:

1. **No Dashboard Sidebar**
   - V2: Complex session list with sidebar
   - V3: Single page, no navigation

2. **No Dify Integration**
   - V2: Used Dify AI platform
   - V3: Direct OpenAI integration via Vercel AI SDK

3. **No Multiple Sessions**
   - V2: Users had multiple SearchSessions
   - V3: One session per user, period

4. **No Anonymous Firebase Auth**
   - V2: Auto-sign-in anonymous users
   - V3: True anonymous (no Firebase) until signup

5. **Simplified SearchSession Model**
   - V2: Many fields (title, filters, status, etc.)
   - V3: Minimal fields (just messages, selections, requests)

### Added Simplicity:

1. **Vercel AI SDK** - Better DX than custom Dify wrapper
2. **OpenAI Vector Store** - Managed embeddings, no custom pipeline
3. **Browser Storage** - For anonymous users, no auth needed
4. **Single Page** - Everything in one place

---

## Development Workflow

### Working with Multiple Phases:

1. **Complete Phase 1 fully** before moving to Phase 2
2. **Commit often** with clear messages
3. **Test each phase** independently
4. **Don't jump ahead** - build incrementally

### When Stuck:

1. **Check V2 first** - Similar problem likely solved there
2. **Check Vercel AI SDK examples** - For AI/chat patterns
3. **Ask clarifying questions** - Better to ask than assume

### Code Style:

- Follow V2's patterns for consistency
- Use TypeScript strict mode
- Prefer server components when possible
- Use 'use client' only when needed (state, hooks, effects)

---

## Testing Strategy

### Phase 1 (Anonymous):
- Test in incognito mode
- Verify localStorage persistence
- Check hardcoded flow works
- Test signup gate appears

### Phase 2 (Auth):
- Test sign-up flow
- Verify onboarding data saves
- Test localStorage → Firestore migration
- Check session creation

### Phase 3 (AI):
- Test streaming chat
- Verify function calling works
- Check Vector Store returns results
- Test error handling

### Phase 4 (Complete):
- End-to-end user journey
- Test package selection
- Verify quotation requests save
- Check request status retrieval

---

## Performance Considerations

1. **Streaming First** - Always stream responses, don't wait
2. **Lazy Load** - Components only when needed
3. **Optimize Images** - Use Next.js Image component
4. **Minimize Bundle** - Tree-shake unused code
5. **Cache Vector Store** - Consider caching package results

---

## Security Checklist

- [ ] HTTPOnly cookies for auth tokens
- [ ] Firestore security rules enforce user isolation
- [ ] Validate all user inputs server-side
- [ ] Rate limit API endpoints (future)
- [ ] Don't expose API keys client-side
- [ ] Sanitize user-generated content

---

## Resources

### Documentation:
- [Vercel AI SDK Docs](https://sdk.vercel.ai/docs)
- [OpenAI API Reference](https://platform.openai.com/docs/api-reference)
- [Firebase Docs](https://firebase.google.com/docs)
- [Next.js App Router](https://nextjs.org/docs/app)
- [Tailwind CSS v4](https://tailwindcss.com/docs)

### Local References:
- V2 Codebase: `/Users/mostafa/Dev/visorboard/visorboard-v2/`
- Vercel AI SDK Examples: `/Users/mostafa/Dev/vercel-ai-sdk/`
- AI SDK Docs: `/Users/mostafa/Dev/vercel-ai-sdk/vercel-ai-sdk-docs.md`

---

## Current Phase

**Phase 1: Anonymous Experience** - In Progress

Next immediate tasks:
1. Copy UI components from V2
2. Set up Tailwind v4 config
3. Create basic chat interface
4. Implement mock Q&A flow

---

## Notes

- Keep it minimal - resist the urge to add complexity
- When in doubt, check V2 or Vercel AI SDK examples
- Commit frequently with descriptive messages
- Test each feature thoroughly before moving on
- Anonymous experience should be polished - it's our first impression

---

**Last Updated:** 2025-10-29
