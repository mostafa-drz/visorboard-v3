# MILESTONE-2: Authentication & Onboarding

**Status:** Not Started

**Depends On:** MILESTONE-1 (Complete)

---

## Goal

Enable users to create accounts, complete onboarding, and migrate their anonymous session data to authenticated state with Firestore persistence.

---

## What's Built

### Firebase Authentication Setup
- Firebase client SDK integration
- Firebase Admin SDK for server-side operations
- Email/password authentication flow
- HTTPOnly cookie management for secure sessions
- Auth state provider (React Context)

### Sign Up / Sign In Pages
- `/auth/signup` - Create new account with email/password
- `/auth/login` - Sign in existing users
- Form validation (email format, password strength)
- Error handling (account exists, wrong password, etc.)
- Loading states during auth operations

### Onboarding Flow
- `/auth/onboarding` - Post-signup questions
- Two fields: Role (text input), Company Name (text input)
- Save onboarding data to Firestore user profile
- Redirect back to `/` after completion

### Anonymous → Authenticated Migration
- Read localStorage data on signup
- Create initial SearchSession in Firestore
- Populate session with anonymous messages/selections
- Clear localStorage after migration
- Restore chat state in main interface

### Firestore Session Management
- Create `users/{userId}` document with profile
- Create `users/{userId}/session` document (single doc, not collection)
- Session structure:
  - `thread_id: null` (will be populated in Milestone 3)
  - `messages: []` (migrated from localStorage)
  - `selected_service_ids: []`
  - `created_at`, `updated_at`

### Auth State Management
- AuthProvider wraps app
- Hook: `useAuth()` returns current user state
- Loading state while checking auth
- Redirect logic (protected routes)

### Updated Main Chat Page
- Detect auth state on `/`
- If anonymous: Show mocked flow (Milestone 1)
- If authenticated: Show same UI, prepare for real AI (Milestone 3)
- Show user email/profile in header (with sign out)

---

## Acceptance Criteria

### Sign Up Flow
- [ ] Click "Sign Up" button from signup gate modal
- [ ] Redirected to `/auth/signup` page
- [ ] Form has email and password fields
- [ ] Form validation works (invalid email shows error)
- [ ] Submitting creates Firebase user
- [ ] Automatically redirected to `/auth/onboarding`

### Onboarding Flow
- [ ] Onboarding page shows role and company fields
- [ ] Both fields are required
- [ ] Submitting saves data to Firestore `users/{userId}` document
- [ ] Redirected to `/` after submission

### Data Migration
- [ ] Anonymous chat messages appear in authenticated chat
- [ ] Selected packages preserved after signup
- [ ] localStorage cleared after migration
- [ ] Firestore session document created with migrated data
- [ ] Chat state visible on `/` after onboarding

### Sign In Flow
- [ ] `/auth/login` page accessible
- [ ] Existing users can sign in with email/password
- [ ] Wrong credentials show error message
- [ ] Successful login redirects to `/`
- [ ] Loads existing session from Firestore

### Sign Out
- [ ] Sign out button in header
- [ ] Clicking signs out user
- [ ] Clears auth cookie
- [ ] Redirects to `/` (anonymous state)

### Auth State
- [ ] Page load checks auth state
- [ ] Loading indicator while checking
- [ ] Authenticated users see their email in header
- [ ] Anonymous users see sign up/sign in buttons
- [ ] Auth state persists across page refreshes

### Firestore Structure
- [ ] `users/{userId}` document exists with email, role, company
- [ ] `users/{userId}/session` document exists
- [ ] Session has correct structure (thread_id, messages, etc.)
- [ ] Timestamps are set correctly

---

## Dependencies

### Firebase Setup
- Firebase project (use same project as V2)
- Environment variables configured in `.env.local`
- Firestore database created
- Authentication enabled in Firebase console

### From V2 (Copy & Adapt)
- `src/lib/firebase/config.ts` - Client config
- `src/lib/firebase/admin.ts` - Admin SDK setup
- `src/lib/firebase/auth-context.tsx` - Auth provider (remove anonymous auth)
- `src/app/api/auth/set-cookie/route.ts` - Cookie management
- `src/app/api/auth/clear-cookie/route.ts` - Clear cookie on logout

### New Files to Create
- `src/app/auth/signup/page.tsx`
- `src/app/auth/login/page.tsx`
- `src/app/auth/onboarding/page.tsx`
- `src/lib/firebase/sessions.ts` - Firestore session CRUD
- `src/lib/firebase/users.ts` - User profile operations

### External Dependencies
```bash
npm install firebase firebase-admin
```

---

## Environment Variables

Add to `.env.local`:

```bash
# Firebase Client
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Firebase Admin
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=
```

Get these values from V2's `.env.local` file.

---

## Firestore Data Models

### User Profile: `users/{userId}`
```typescript
{
  id: string;
  email: string;
  role: string;
  company: string;
  created_at: Timestamp;
  updated_at: Timestamp;
}
```

### Session: `users/{userId}/session`
```typescript
{
  id: string;
  user_id: string;
  thread_id: string | null;  // null until Milestone 3
  messages: Message[];
  selected_service_ids: string[];
  quotation_requests: QuotationRequest[];
  created_at: Timestamp;
  updated_at: Timestamp;
}
```

---

## Testing Instructions

### Prerequisites
- Milestone 1 complete and tested
- Firebase project configured
- Environment variables set

### Test Sign Up Flow
1. **Complete Anonymous Flow First:**
   - Visit `/` in incognito mode
   - Complete mocked Q&A flow
   - See package recommendations
   - Check a package checkbox

2. **Signup Gate:**
   - Verify signup modal appears
   - Click "Sign Up" button
   - Verify redirected to `/auth/signup`

3. **Create Account:**
   - Enter email: `test@example.com`
   - Enter password: `TestPassword123`
   - Click submit
   - Verify redirected to `/auth/onboarding`

4. **Onboarding:**
   - Enter role: "Founder"
   - Enter company: "Test Startup"
   - Click submit
   - Verify redirected to `/`

5. **Verify Migration:**
   - Check chat shows previous messages
   - Check package selection preserved
   - Open Firebase console → Firestore
   - Find `users/{userId}/session` document
   - Verify messages array has migrated data

### Test Sign In Flow
1. **Sign Out:**
   - Click sign out button
   - Verify redirected to `/` (anonymous state)
   - Chat should be empty

2. **Sign In:**
   - Go to `/auth/login`
   - Enter same credentials
   - Click submit
   - Verify redirected to `/`
   - Verify previous session loads from Firestore

### Test Error Cases
1. **Invalid Email:**
   - Try signup with "notanemail"
   - Verify error message shown

2. **Existing Account:**
   - Try signup with same email twice
   - Verify error: "Account already exists"

3. **Wrong Password:**
   - Try login with wrong password
   - Verify error message

### Test Persistence
1. Sign in
2. Close browser completely
3. Open new tab to `/`
4. Verify auto-signed in (cookie works)
5. Session loads correctly

---

## Firestore Security Rules

Add to `firestore.rules`:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;

      // User's session (single document)
      match /session {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```

Deploy rules:
```bash
firebase deploy --only firestore:rules
```

---

## Notes

- **No Anonymous Firebase Auth:** V3 uses true anonymous (no Firebase) vs V2's anonymous auth
- **One Session Per User:** Single document at `users/{userId}/session`, not a collection
- **Migration is One-Way:** localStorage → Firestore, then cleared
- **Cookie Security:** HTTPOnly cookies prevent XSS attacks
- **Error Handling:** Show user-friendly messages, log detailed errors

---

**Estimated Completion:** TBD

**Started:** TBD

**Completed:** TBD
