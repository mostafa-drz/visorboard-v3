# MILESTONE-1: Anonymous Experience

**Status:** Not Started

---

## Goal

Build a fully functional anonymous chat experience with mocked AI responses, allowing users to explore the product before signing up.

---

## What's Built

### Core Chat Interface
- Clean, modern chat UI using Tailwind v4
- Message display area with proper styling
- User input field with send button
- Category and package filter dropdowns (UI only, adds context)
- Responsive layout (mobile-first)

### Mock Conversation Flow
- User enters initial query
- System responds with first clarifying question + quick-reply buttons
- User selects answer → second question appears
- User selects answer → third question appears
- After 3 questions, system shows mocked package recommendations
- All responses are hardcoded, no AI API calls

### Package Display
- Package cards displayed inline in chat
- Show package details (name, category, tier, cost)
- Checkbox on each package for selection
- Visual feedback on selection state

### Signup Gate
- Modal/dialog appears when user tries to select packages
- "We've got the answers ready" messaging
- Two options: "Sign Up" button and "I'll do this later" link
- Clicking "I'll do this later" closes modal, returns to chat

### State Persistence
- Browser localStorage saves:
  - Chat messages
  - User selections
  - Current question state
- State persists across page refreshes
- Clear localStorage on signup (preparation for Milestone 2)

### UI Components (Copied from V2)
- Button, Input, Card, Badge, Dialog
- All shadcn/ui components needed
- Tailwind v4 globals.css with color system

---

## Acceptance Criteria

### Visual & UX
- [ ] Chat interface matches general design intent (clean, modern)
- [ ] Messages display clearly with proper spacing and typography
- [ ] Quick-reply buttons are prominent and clickable
- [ ] Package cards are visually appealing and readable
- [ ] Signup modal is centered and well-designed
- [ ] Works on mobile (responsive)

### Functional
- [ ] User can type and "send" initial query
- [ ] First mocked question appears with 3-4 button options
- [ ] Clicking button triggers second question
- [ ] Clicking button on Q2 triggers third question
- [ ] After Q3, mocked package recommendations appear in chat
- [ ] User can check/uncheck package checkboxes
- [ ] Checking a package triggers signup gate modal
- [ ] "Sign Up" button shows (non-functional placeholder for Milestone 2)
- [ ] "I'll do this later" closes modal
- [ ] Refreshing page restores chat state from localStorage

### Technical
- [ ] No console errors
- [ ] Clean component structure
- [ ] TypeScript types defined
- [ ] Code follows V2 patterns
- [ ] localStorage properly manages state

---

## Dependencies

### From V2 (Copy)
- `/src/components/ui/*` - All shadcn/ui components
- `/src/app/globals.css` - Tailwind v4 configuration
- Design patterns for component structure

### New Components to Create
- `src/components/chat/ChatInterface.tsx`
- `src/components/chat/MessageList.tsx`
- `src/components/chat/MessageInput.tsx`
- `src/components/chat/QuickReplyButtons.tsx`
- `src/components/chat/PackageCard.tsx`
- `src/components/anonymous/MockChatFlow.tsx`
- `src/components/anonymous/SignupGate.tsx`

### Hooks
- `src/hooks/useAnonymousChat.ts` - Manage localStorage state

### Types
- `src/lib/types/messages.ts`
- `src/lib/types/packages.ts`

### External Dependencies
- None (pure React + Tailwind)

---

## Mock Data Structure

### Questions (Hardcoded)
```typescript
const mockQuestions = [
  {
    id: 'q1',
    text: 'Sure, we'd be happy to help with this. Before we get into it, can you share what stage you're currently in with your project?',
    options: [
      { label: "Haven't even started", value: 'not_started' },
      { label: 'Strategy', value: 'strategy' },
      { label: 'Prototype', value: 'prototype' },
      { label: 'MVP', value: 'mvp' },
    ]
  },
  // Q2 and Q3 to be defined
]
```

### Package Recommendations (Hardcoded)
```typescript
const mockPackages = [
  {
    id: 'pkg-1',
    name: 'Product + Design',
    category: 'Product',
    tier: 'BESTSELLER',
    description: '...',
    cost: '$X,XXX',
  },
  // 3-4 mock packages
]
```

---

## Testing Instructions

### Setup
1. `npm run dev`
2. Open `http://localhost:3000`
3. Test in incognito mode

### Test Flow
1. **Initial State:**
   - Visit `/` → see empty chat with input field
   - See category/package dropdowns in header area

2. **User Query:**
   - Type "I need help with my MVP" → click send
   - Verify: User message appears in chat
   - Verify: First question appears with 4 buttons

3. **Question Flow:**
   - Click "Haven't even started"
   - Verify: Answer recorded, Q2 appears
   - Click answer for Q2
   - Verify: Q3 appears
   - Click answer for Q3
   - Verify: "Thanks for sharing! Given this, I'd recommend..." message
   - Verify: Package cards appear below

4. **Package Selection:**
   - Check first package checkbox
   - Verify: Signup gate modal appears immediately
   - Click "I'll do this later"
   - Verify: Modal closes, package still checked

5. **Persistence:**
   - Refresh page
   - Verify: All messages still visible
   - Verify: Package selection state preserved
   - Verify: Can continue from where left off

6. **Mobile:**
   - Test on mobile viewport (Chrome DevTools)
   - Verify: Layout adjusts properly
   - Verify: Buttons are tappable
   - Verify: Input field works

---

## Notes

- Keep mocked responses simple and realistic
- Focus on UX polish - this is first impression
- Anonymous flow should feel fast and responsive
- No loading states needed (instant mocked responses)
- Prepare "Sign Up" button for Milestone 2 integration

---

**Estimated Completion:** TBD

**Started:** TBD

**Completed:** TBD
