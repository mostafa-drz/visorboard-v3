# Firebase Setup Guide

Complete step-by-step guide for setting up Firebase for Visorboard V3. Follow these instructions whether you're setting up for the first time or onboarding as a new developer.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Option A: Using Existing V2 Project](#option-a-using-existing-v2-project-recommended)
3. [Option B: Creating New Firebase Project](#option-b-creating-new-firebase-project)
4. [Enable Authentication](#enable-authentication)
5. [Create Firestore Database](#create-firestore-database)
6. [Configure Security Rules](#configure-security-rules)
7. [Get Web App Credentials](#get-web-app-credentials)
8. [Set Up Firebase Admin SDK](#set-up-firebase-admin-sdk)
9. [Configure Local Environment](#configure-local-environment)
10. [Verify Setup](#verify-setup)
11. [Troubleshooting](#troubleshooting)

---

## Prerequisites

- Google account with access to Firebase Console
- Node.js 18+ installed
- Access to this repository
- (Optional) Access to Visorboard V2 `.env.local` file

---

## Option A: Using Existing V2 Project (Recommended)

If you have access to the Visorboard V2 Firebase project, this is the easiest option.

### Step 1: Get Credentials from V2

1. Locate the V2 `.env.local` file:
   ```bash
   # V2 project location
   /Users/mostafa/Dev/visorboard/visorboard-v2/.env.local
   ```

2. Copy all Firebase-related variables from V2:
   ```bash
   # Firebase Client (these start with NEXT_PUBLIC_)
   NEXT_PUBLIC_FIREBASE_API_KEY=...
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
   NEXT_PUBLIC_FIREBASE_APP_ID=...

   # Firebase Admin
   FIREBASE_SERVICE_ACCOUNT_KEY=...
   ```

3. Paste these into your V3 `.env.local` file

4. Skip to [Verify Setup](#verify-setup)

### Step 2: Verify V2 Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Find the Visorboard project
3. Verify:
   - ✅ Authentication is enabled with Email/Password
   - ✅ Firestore database exists
   - ✅ You have appropriate permissions

---

## Option B: Creating New Firebase Project

If you're starting fresh or need a separate environment (staging, testing, etc.).

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)

2. Click **"Add project"**

3. Enter project details:
   - **Project name:** `visorboard-v3` (or `visorboard-v3-staging`)
   - **Project ID:** Will be auto-generated (e.g., `visorboard-v3-abc123`)
   - Click **Continue**

4. **Google Analytics:**
   - Toggle OFF (we don't need it for V3)
   - Click **Create project**

5. Wait for project creation (30-60 seconds)

6. Click **Continue** to enter the Firebase Console

---

## Enable Authentication

### Step 1: Navigate to Authentication

1. In the Firebase Console sidebar, click **"Build"** → **"Authentication"**

2. Click **"Get started"** (if this is your first time)

### Step 2: Enable Email Link (Magic Link)

Visorboard V3 uses passwordless authentication via magic links - no passwords to remember!

1. Click the **"Sign-in method"** tab

2. Find **"Email/Password"** in the providers list

3. Click on it to open the configuration dialog

4. Toggle **"Enable"** to ON

5. **Email link (passwordless sign-in):** Toggle this to **ON** as well

6. Click **"Save"**

### What You Should See

- Email/Password provider shows **"Enabled"** in green
- "Email link (passwordless sign-in)" shows as **enabled**
- Status indicator shows as active

### How It Works

- Users enter just their email address (no password)
- Firebase sends them a magic link via email
- They click the link to sign in automatically
- Simpler, more secure, and better user experience

---

## Create Firestore Database

### Step 1: Navigate to Firestore

1. In the Firebase Console sidebar, click **"Build"** → **"Firestore Database"**

2. Click **"Create database"**

### Step 2: Choose Location

1. **Select starting mode:** Choose **"Production mode"**
   - We'll add custom security rules in the next section

2. Click **"Next"**

3. **Set Cloud Firestore location:**
   - Choose the region closest to your users
   - Example: `us-central1` (United States)
   - Example: `europe-west1` (Belgium)
   - **⚠️ WARNING:** This cannot be changed later!

4. Click **"Enable"**

5. Wait for database creation (1-2 minutes)

### What You Should See

- Empty Firestore console with "Start collection" button
- Database created in your chosen region

---

## Configure Security Rules

Security rules are defined in `firestore.rules` at the project root.

### Option A: Deploy via Firebase CLI (Recommended)

1. Install Firebase CLI if you haven't already:
   ```bash
   npm install -g firebase-tools
   ```

2. Login to Firebase:
   ```bash
   firebase login
   ```

3. Initialize Firebase (if not already done):
   ```bash
   firebase init firestore
   ```
   - Select your Firebase project
   - Accept `firestore.rules` as the rules file
   - Accept `firestore.indexes.json` as the indexes file

4. Deploy the security rules:
   ```bash
   firebase deploy --only firestore:rules
   ```

### Option B: Copy-Paste in Firebase Console

1. In Firestore Console, click the **"Rules"** tab

2. Replace the default rules with this configuration:

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    // Users collection - only owner can read/write
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;

      // User's session subcollection
      match /session/{document=**} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }

    // Quotation requests - users can only read their own
    match /quotation_requests/{requestId} {
      allow read: if request.auth != null &&
                     resource.data.user_id == request.auth.uid;
      allow create: if request.auth != null &&
                       request.resource.data.user_id == request.auth.uid;
      allow update: if false; // Only admins can update (via Admin SDK)
      allow delete: if false; // Requests should never be deleted
    }

    // Deny all other access
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

3. Click **"Publish"**

### What These Rules Do

- **Users:** Each user can only access their own profile and session data
- **Quotation Requests:** Users can create and read their own requests, but only admins can update them
- **Default Deny:** Everything else is blocked by default

### Step 2: Test Rules (Optional)

1. Click the **"Rules playground"** button

2. Test a read operation:
   - **Location:** `/users/test123`
   - **Simulated auth:** Authenticated as user `test123`
   - Should show: **✅ Allowed**

3. Test unauthorized access:
   - **Location:** `/users/test123`
   - **Simulated auth:** Authenticated as user `different456`
   - Should show: **❌ Denied**

---

## Get Web App Credentials

### Step 1: Register Web App

1. In Firebase Console, click the **gear icon** ⚙️ (top left) → **"Project settings"**

2. Scroll down to **"Your apps"** section

3. Click the **Web icon** `</>` to add a web app

4. **Register app:**
   - **App nickname:** `Visorboard V3 Web`
   - **Firebase Hosting:** Leave unchecked (we'll use Vercel)
   - Click **"Register app"**

### Step 2: Copy Configuration

You'll see a code snippet like this:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "visorboard-v3.firebaseapp.com",
  projectId: "visorboard-v3",
  storageBucket: "visorboard-v3.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef123456"
};
```

**Copy these values** - you'll need them for `.env.local`

### Step 3: Save for Later

1. Click **"Continue to console"**

2. You can always find these values later at:
   - **Project settings** → **General** → **Your apps** → **SDK setup and configuration**

---

## Set Up Firebase Admin SDK

The Admin SDK is used for server-side operations (verifying tokens, accessing Firestore, etc.).

### Step 1: Generate Service Account Key

1. In Firebase Console, click **gear icon** ⚙️ → **"Project settings"**

2. Click the **"Service accounts"** tab

3. Click **"Generate new private key"**

4. **⚠️ WARNING:** A dialog will warn you to keep this file secure
   - Click **"Generate key"**

5. A JSON file will download:
   - Filename: `visorboard-v3-abc123-firebase-adminsdk-xyz.json`
   - **🔒 NEVER commit this file to git!**

### Step 2: Prepare Service Account Key

You have two options for local development:

#### Option A: Single-Line JSON String (Recommended for .env)

1. Open the downloaded JSON file

2. Minify it to a single line (remove all newlines and extra spaces)

3. You can use this command:
   ```bash
   cat visorboard-v3-firebase-adminsdk.json | jq -c
   ```

4. Copy the entire minified JSON string

#### Option B: Application Default Credentials (Simplest for Local Dev)

1. Install Google Cloud SDK:
   ```bash
   # macOS
   brew install google-cloud-sdk

   # Or download from: https://cloud.google.com/sdk/docs/install
   ```

2. Authenticate:
   ```bash
   gcloud auth application-default login
   ```

3. Follow the browser prompt to authenticate with your Google account

4. **Skip adding `FIREBASE_SERVICE_ACCOUNT_KEY` to `.env.local`**
   - The Firebase Admin SDK will automatically use your authenticated credentials

---

## Configure Local Environment

### Step 1: Create `.env.local` File

1. In the project root, create `.env.local`:
   ```bash
   cd /Users/mostafa/Dev/visorboard/visorboard-v3
   touch .env.local
   ```

2. Open `.env.local` in your editor

### Step 2: Add Firebase Configuration

Paste this template and fill in your values from the previous steps:

```bash
# =============================================================================
# FIREBASE CONFIGURATION
# =============================================================================

# -----------------------------------------------------------------------------
# Firebase Client (Web App) - Public keys, safe to expose
# -----------------------------------------------------------------------------
# Get these from: Firebase Console > Project Settings > General > Your apps
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSy...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=visorboard-v3.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=visorboard-v3
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=visorboard-v3.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789012
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789012:web:abc123

# -----------------------------------------------------------------------------
# Firebase Admin SDK - KEEP SECRET! Never commit to git!
# -----------------------------------------------------------------------------
# Option A: Minified JSON service account key (single line)
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"..."}

# Option B: Leave empty if using Application Default Credentials (gcloud auth)
# FIREBASE_SERVICE_ACCOUNT_KEY=

# =============================================================================
# OPENAI CONFIGURATION (Add in Milestone 3)
# =============================================================================
# OPENAI_API_KEY=sk-proj-...
# OPENAI_VECTOR_STORE_ID=vs_...
```

### Step 3: Verify `.gitignore`

Make sure `.env.local` is in `.gitignore`:

```bash
# Check if it's ignored
git check-ignore .env.local
# Should output: .env.local

# If not, add it:
echo ".env.local" >> .gitignore
```

### Step 4: Never Commit Secrets

**🔒 Security Checklist:**
- ✅ `.env.local` is in `.gitignore`
- ✅ Service account JSON file is NOT in the repo
- ✅ No credentials in source code files
- ✅ No credentials in git history

If you accidentally committed secrets:
```bash
# STOP! Contact the team immediately
# We'll need to:
# 1. Revoke the compromised keys
# 2. Generate new credentials
# 3. Clean git history
```

---

## Verify Setup

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Start Development Server

```bash
npm run dev
```

Expected output:
```
▲ Next.js 15.x.x
- Local:        http://localhost:3000
- Network:      http://192.168.x.x:3000

✓ Ready in 2.5s
```

### Step 3: Test Firebase Connection

1. Open your browser to `http://localhost:3000`

2. Check browser console (F12 → Console)
   - Should see NO Firebase errors
   - Should NOT see: "Firebase config is missing"
   - Should NOT see: "Permission denied" errors

### Step 4: Test Authentication

1. Navigate to `http://localhost:3000/auth/signup`

2. Create a test account:
   - Email: `test@example.com`
   - Password: `test123456`

3. Fill out onboarding:
   - Role: `Founder`
   - Company: `Test Inc`

4. Should redirect to `/` successfully

### Step 5: Verify Firestore Data

1. Go to Firebase Console → Firestore Database

2. You should see a new document:
   ```
   users/
     └── {userId}/
           ├── email: "test@example.com"
           ├── role: "Founder"
           ├── company: "Test Inc"
           ├── created_at: (timestamp)
           └── session/
                 └── current/
                       ├── messages: []
                       ├── selected_service_ids: []
                       └── ...
   ```

### Step 6: Test Sign Out and Sign In

1. Click **Sign Out** in the header

2. Navigate to `http://localhost:3000/auth/login`

3. Sign in with the same test credentials

4. Should redirect to `/` and show user email in header

### ✅ Success Indicators

- [ ] Development server runs without errors
- [ ] No Firebase errors in browser console
- [ ] Can create a new account
- [ ] User document appears in Firestore
- [ ] Session document is created
- [ ] Can sign out and sign back in
- [ ] Header shows user email when authenticated

---

## Troubleshooting

### Error: "Firebase: Error (auth/unauthorized-domain)"

**Problem:** Your local development domain is not authorized

**Solution:**
1. Go to Firebase Console → Authentication → Settings
2. Click **"Authorized domains"**
3. Add `localhost` if not already present
4. Restart your dev server

---

### Error: "Firebase config is missing required fields"

**Problem:** Environment variables are not loading

**Solution:**
1. Verify `.env.local` exists in project root
2. Check all `NEXT_PUBLIC_FIREBASE_*` variables are set
3. Restart dev server (environment variables load on startup)
4. Check for typos in variable names

---

### Error: "7 PERMISSION_DENIED: Missing or insufficient permissions"

**Problem:** Firestore security rules are blocking your request

**Solution:**
1. Verify you're signed in (check `useAuth()` hook)
2. Go to Firestore Console → Rules
3. Verify rules match the ones in [Configure Security Rules](#configure-security-rules)
4. Check the Rules playground to test specific paths

---

### Error: "Failed to set auth cookie: Invalid token"

**Problem:** Firebase Admin SDK can't verify the token

**Solution:**
1. Check `FIREBASE_SERVICE_ACCOUNT_KEY` is set correctly
2. Verify it's valid JSON (no syntax errors)
3. Ensure the service account belongs to the correct project
4. Try using Application Default Credentials instead:
   ```bash
   gcloud auth application-default login
   ```

---

### Warning: "Firebase Admin initialized with Application Default Credentials"

**Problem:** This is not actually an error!

**Solution:**
- This is expected behavior when `FIREBASE_SERVICE_ACCOUNT_KEY` is not set
- Firebase Admin SDK falls back to ADC
- This is fine for local development
- For production, use explicit service account key

---

### Error: "CORS error when calling Firebase"

**Problem:** Browser is blocking Firebase requests

**Solution:**
1. This usually means Firebase config is incorrect
2. Verify `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` matches your project
3. Check Firebase Console → Authentication → Authorized domains
4. Clear browser cache and try again

---

### Can't Find Service Account Key After Downloading

**Problem:** Downloaded JSON file is missing

**Solution:**
1. Check your Downloads folder
2. Regenerate the key:
   - Firebase Console → Project Settings → Service Accounts
   - Click "Generate new private key" again
3. Old keys remain valid (no need to delete them unless compromised)

---

## Additional Resources

### Firebase Documentation
- [Firebase Console](https://console.firebase.google.com/)
- [Authentication Docs](https://firebase.google.com/docs/auth)
- [Firestore Docs](https://firebase.google.com/docs/firestore)
- [Security Rules Guide](https://firebase.google.com/docs/rules)
- [Admin SDK Setup](https://firebase.google.com/docs/admin/setup)

### Internal Documentation
- [README.md](./README.md) - Project overview and architecture
- [CLAUDE.md](./CLAUDE.md) - Development context and patterns
- `.tickets/MILESTONE-2.md` - Authentication implementation details

### Getting Help
- Check the troubleshooting section above
- Review Firebase Console for error messages
- Check browser console for client-side errors
- Check terminal output for server-side errors
- Contact the development team for persistent issues

---

## Production Deployment

### Vercel Deployment

When deploying to Vercel:

1. Add environment variables in Vercel Dashboard:
   - Go to Project Settings → Environment Variables
   - Add all `NEXT_PUBLIC_*` variables
   - Add `FIREBASE_SERVICE_ACCOUNT_KEY` (use the minified JSON)

2. Authorize production domain in Firebase:
   - Firebase Console → Authentication → Settings → Authorized domains
   - Add your Vercel domain (e.g., `visorboard-v3.vercel.app`)

3. Update CORS settings if needed:
   - Vercel domains are usually pre-authorized
   - Custom domains need to be added manually

### Security Checklist for Production

- [ ] All environment variables set in Vercel
- [ ] Production domain authorized in Firebase
- [ ] Service account key uses least-privilege permissions
- [ ] Firestore security rules are production-ready
- [ ] No debug logging in production code
- [ ] HTTPOnly cookies enabled (already configured)
- [ ] HTTPS enforced (Vercel does this automatically)

---

**Last Updated:** 2025-10-29

**Document Version:** 1.0.0
