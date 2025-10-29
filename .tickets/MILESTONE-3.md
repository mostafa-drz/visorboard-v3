# MILESTONE-3: AI Integration

**Status:** Not Started

**Depends On:** MILESTONE-2 (Complete)

---

## Goal

Integrate real AI conversation with OpenAI GPT-4 and Vector Store RAG for authenticated users, while maintaining the mocked experience for anonymous users. Enable streaming responses and function calling.

---

## What's Built

### OpenAI Setup
- OpenAI client configuration
- Vector Store created in OpenAI console
- Service catalog CSVs uploaded to Vector Store
- Environment variables for API key and Vector Store ID

### Vercel AI SDK Integration
- Install and configure Vercel AI SDK
- `/api/chat` route with streaming support
- `useChat` hook integration in frontend
- Streaming message display with typing indicators

### AI Function Calling (Tools)
Three tools available to authenticated users:

1. **`searchPackages`**
   - Input: query (string), category (optional string)
   - Queries OpenAI Vector Store for relevant services
   - Returns ranked package recommendations
   - AI decides when to call based on conversation

2. **`showContactForm`**
   - Input: none
   - Signals to frontend to display contact form
   - Returns confirmation message
   - AI calls when user wants to submit request

3. **`getRequestStatus`**
   - Input: requestId (optional string)
   - Queries Firestore for quotation request status
   - Returns status and details
   - AI calls when user asks about their requests

### OpenAI Thread Management
- Create new thread on first authenticated message
- Store `thread_id` in Firestore session
- Reuse thread for all subsequent messages
- Thread maintains full conversation history

### Dual Flow Support
**Anonymous Users (Milestone 1 behavior):**
- Continue to receive mocked responses
- No API calls to OpenAI
- Fast, instant responses
- Browser localStorage only

**Authenticated Users (NEW):**
- Real AI responses via OpenAI
- Streaming text appears word-by-word
- AI can call tools for search/actions
- Messages saved to Firestore
- Thread maintains context

### Message Persistence
- Save all authenticated messages to Firestore
- Keep last 50 messages in session document
- Trim older messages automatically
- Load message history on page load

### Vector Store RAG
- Upload 3 CSV files to OpenAI Vector Store:
  - `freelance-fractional.csv`
  - `ai-assistants.csv`
  - `tool-implementation.csv`
- AI uses file search to find relevant packages
- Semantic search (not just keyword matching)
- Returns packages with context and reasoning

---

## Acceptance Criteria

### OpenAI Setup
- [ ] OpenAI API key configured in environment
- [ ] Vector Store created in OpenAI console
- [ ] All 3 CSV files uploaded to Vector Store
- [ ] Vector Store ID saved in environment variables

### Anonymous Flow (Unchanged)
- [ ] Anonymous users still get mocked responses
- [ ] No OpenAI API calls for anonymous users
- [ ] Instant responses (no loading state)
- [ ] Signup gate still works

### Authenticated Flow - Basic Chat
- [ ] Authenticated users see loading indicator
- [ ] AI responses stream in word-by-word
- [ ] Typing indicator shows while AI thinking
- [ ] Messages save to Firestore after completion
- [ ] Conversation history loads on page refresh

### AI Function Calling - searchPackages
- [ ] User asks: "I need help with my MVP"
- [ ] AI asks clarifying questions naturally
- [ ] AI calls `searchPackages` tool automatically
- [ ] Package recommendations appear based on Vector Store search
- [ ] Recommendations are contextual to conversation
- [ ] Not the same hardcoded packages every time

### AI Function Calling - showContactForm
- [ ] User says: "I want to request a quote"
- [ ] AI confirms and calls `showContactForm` tool
- [ ] Frontend detects tool call and shows form UI
- [ ] (Form submission is Milestone 4)

### AI Function Calling - getRequestStatus
- [ ] User asks: "What's the status of my request?"
- [ ] AI calls `getRequestStatus` tool
- [ ] AI reports status from Firestore
- [ ] Graceful handling if no requests exist

### Thread Management
- [ ] First message creates OpenAI thread
- [ ] `thread_id` saved to Firestore session
- [ ] Subsequent messages use same thread
- [ ] AI remembers previous conversation context
- [ ] Thread persists across sessions

### Message Persistence
- [ ] Messages saved to Firestore in real-time
- [ ] Only last 50 messages stored
- [ ] Older messages trimmed automatically
- [ ] Page refresh loads messages from Firestore
- [ ] Message order preserved

### Error Handling
- [ ] OpenAI API errors show user-friendly message
- [ ] Network errors handled gracefully
- [ ] Rate limit errors handled
- [ ] Tool execution errors don't crash chat

---

## Dependencies

### External Dependencies
```bash
npm install ai openai
```

### OpenAI Setup (Manual)
1. Create Vector Store in OpenAI console
2. Upload CSVs from V2 `/public/data/` directory
3. Copy Vector Store ID
4. Get OpenAI API key

### From Vercel AI SDK Examples
Reference: `/Users/mostafa/Dev/vercel-ai-sdk/`
- Study `ai-chatbot/` for patterns
- Check `ai-sdk-preview-internal-knowledge-base/` for RAG
- Review API route structure

### New Files to Create
- `src/lib/ai/openai.ts` - OpenAI client setup
- `src/lib/ai/vector-store.ts` - Vector Store query functions
- `src/lib/ai/tools.ts` - Tool definitions for function calling
- `src/app/api/chat/route.ts` - Streaming chat endpoint
- `src/hooks/useAuthenticatedChat.ts` - Chat logic for auth users

### Updated Files
- `src/app/page.tsx` - Conditional rendering based on auth
- `src/components/chat/ChatInterface.tsx` - Handle streaming
- `src/lib/firebase/sessions.ts` - Add thread_id field

---

## Environment Variables

Add to `.env.local`:

```bash
# OpenAI
OPENAI_API_KEY=sk-proj-...
OPENAI_VECTOR_STORE_ID=vs_...
```

---

## API Route Structure

### `/app/api/chat/route.ts`

```typescript
import { streamText } from 'ai';
import { openai } from '@ai-sdk/openai';
import { searchPackages, showContactForm, getRequestStatus } from '@/lib/ai/tools';

export async function POST(req: Request) {
  const { messages, userId, threadId } = await req.json();

  // Verify authentication
  if (!userId) {
    return new Response('Unauthorized', { status: 401 });
  }

  const result = streamText({
    model: openai('gpt-4-turbo'),
    messages,
    tools: {
      searchPackages,
      showContactForm,
      getRequestStatus,
    },
    // Additional config for Vector Store
  });

  return result.toDataStreamResponse();
}
```

---

## Vector Store Setup Instructions

### 1. Create Vector Store
1. Go to OpenAI Console → Vector Stores
2. Create new Vector Store named "Visorboard Services"
3. Copy the Vector Store ID

### 2. Upload Files
Upload these CSV files from V2:
- `/Users/mostafa/Dev/visorboard/visorboard-v2/public/data/freelance-fractional.csv`
- `/Users/mostafa/Dev/visorboard/visorboard-v2/public/data/ai-assistants.csv`
- `/Users/mostafa/Dev/visorboard/visorboard-v2/public/data/tool-implementation.csv`

### 3. Configure Environment
Add Vector Store ID to `.env.local`

---

## Testing Instructions

### Prerequisites
- Milestone 2 complete
- OpenAI API key obtained
- Vector Store created and populated
- Environment variables configured
- `npm install ai openai` completed

### Test Anonymous Flow (Regression)
1. Visit `/` in incognito mode
2. Verify mocked flow still works
3. Verify no OpenAI API calls made (check Network tab)
4. Verify signup gate works

### Test Authenticated Chat - Basic
1. Sign in as existing user
2. Type: "Hello, can you help me?"
3. Verify:
   - Loading indicator appears
   - Response streams in word-by-word
   - Message saves to Firestore
4. Refresh page
5. Verify: Message history loads

### Test searchPackages Tool
1. Sign in
2. Type: "I need help building an MVP for my ed-tech startup"
3. Verify:
   - AI asks clarifying questions
   - AI automatically calls searchPackages tool
   - Package recommendations appear
   - Packages are relevant to ed-tech/MVP
4. Try different query: "I need help with marketing"
5. Verify: Different packages recommended

### Test showContactForm Tool
1. In conversation, say: "I want to get quotes for these services"
2. Verify:
   - AI responds confirming
   - AI calls showContactForm tool
   - Frontend shows placeholder for form (actual form in Milestone 4)

### Test getRequestStatus Tool
1. Ask: "Do I have any pending requests?"
2. Verify:
   - AI calls getRequestStatus tool
   - AI responds with status (likely "no requests" at this stage)

### Test Thread Persistence
1. Have a conversation with 5+ messages
2. Close browser
3. Open new session, sign in
4. Send new message
5. Verify: AI references previous conversation

### Test Message Limit
1. Send 60+ messages in conversation
2. Check Firestore session document
3. Verify: Only last 50 messages stored

### Test Error Handling
1. **Invalid API Key:**
   - Temporarily break API key
   - Send message
   - Verify: User-friendly error shown

2. **Network Error:**
   - Disconnect internet mid-conversation
   - Verify: Error message appears

---

## AI System Prompt

Configure AI behavior:

```
You are a helpful concierge for Visorboard, a service recommendation platform.

Your job:
1. Understand the user's business needs through conversation
2. Ask clarifying questions about their project stage, goals, and constraints
3. Use the searchPackages tool to find relevant services from our catalog
4. Recommend 3-4 services that best fit their needs with clear reasoning
5. Help users request quotes by using the showContactForm tool

Guidelines:
- Be conversational and friendly
- Ask one question at a time
- Limit to 3 clarifying questions before recommending
- Explain why you're recommending each service
- Reference previous messages in the conversation

Tools:
- Use searchPackages when you understand their needs
- Use showContactForm when they want to request quotes
- Use getRequestStatus when they ask about their requests
```

---

## Notes

- **Dual Flow Coexistence:** Both anonymous and authenticated flows must work
- **Streaming is Critical:** Don't wait for full response, stream immediately
- **Vector Store Quality:** Better CSV structure = better recommendations
- **Thread Memory:** OpenAI thread maintains context, so we can trim Firestore messages
- **Cost Management:** Monitor OpenAI API usage, optimize as needed
- **Tool Calling:** Let AI decide when to call tools, don't force it

---

**Estimated Completion:** TBD

**Started:** TBD

**Completed:** TBD
