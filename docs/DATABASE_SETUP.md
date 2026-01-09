# 🚀 Sarvam Ops - Production Database Setup Guide

This guide walks you through connecting Sarvam Ops to a Firebase backend for production deployment.

---

## Table of Contents

1. [Overview](#overview)
2. [Firebase Setup](#firebase-setup)
3. [Authentication Configuration](#authentication-configuration)
4. [Database Structure](#database-structure)
5. [Security Rules](#security-rules)
6. [Environment Configuration](#environment-configuration)
7. [Deployment](#deployment)
8. [Migrating from Mock Data](#migrating-from-mock-data)

---

## Overview

Sarvam Ops uses **Firebase** as its backend, providing:

- **Authentication** - Secure user login with email/password
- **Firestore Database** - Real-time NoSQL database for all app data
- **Cloud Storage** - File uploads for photos and videos
- **Hosting** - Deploy your app to Firebase's global CDN

### Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (React)                         │
├─────────────────────────────────────────────────────────────────┤
│  AuthContext.tsx  │  AppContext.tsx  │  Components/Pages        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    config/firebase.ts                           │
│  (Authentication, Firestore, Storage API calls)                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      FIREBASE BACKEND                           │
├───────────────┬───────────────┬───────────────┬─────────────────┤
│     Auth      │   Firestore   │    Storage    │     Hosting     │
│  (Users/PWD)  │  (Database)   │   (Files)     │   (Deploy)      │
└───────────────┴───────────────┴───────────────┴─────────────────┘
```

---

## Firebase Setup

### Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Create a project"** (or **"Add project"**)
3. Enter project name: `sarvam-ops` (or your preferred name)
4. Enable/disable Google Analytics (optional)
5. Click **"Create project"**

### Step 2: Add a Web App

1. In your Firebase project, click the **Web icon** (</>) to add a web app
2. Register your app with a nickname: `sarvam-ops-web`
3. **Check** "Also set up Firebase Hosting"
4. Click **"Register app"**
5. **Copy the configuration object** - you'll need this!

```javascript
// Example configuration (yours will be different)
const firebaseConfig = {
  apiKey: "AIzaSyC...",
  authDomain: "sarvam-ops.firebaseapp.com",
  projectId: "sarvam-ops",
  storageBucket: "sarvam-ops.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

### Step 3: Enable Required Services

#### Authentication
1. Go to **Build > Authentication**
2. Click **"Get started"**
3. Select **"Email/Password"** provider
4. Enable it and click **"Save"**

#### Firestore Database
1. Go to **Build > Firestore Database**
2. Click **"Create database"**
3. Choose **"Start in production mode"** (we'll add rules later)
4. Select a location closest to your users
5. Click **"Enable"**

#### Storage (Optional - for file uploads)
1. Go to **Build > Storage**
2. Click **"Get started"**
3. Accept the security rules
4. Choose the same location as Firestore

---

## Authentication Configuration

The app supports secure authentication with:

- **Email/Password login**
- **Password reset via email**
- **Password change** (requires re-authentication)
- **Session persistence**

### Creating Admin Users

You can create users via Firebase Console or programmatically:

#### Via Firebase Console:
1. Go to **Authentication > Users**
2. Click **"Add user"**
3. Enter email and password
4. Note the **User UID** - you'll need this for the database

#### Via Code (for initial setup):
You can temporarily enable user registration in the app, or use the Firebase Admin SDK.

---

## Database Structure

Here's the recommended Firestore database structure:

```
firestore-root/
│
├── users/                          # User profiles
│   ├── {userId}/
│   │   ├── id: string
│   │   ├── name: string
│   │   ├── email: string
│   │   ├── phone: string
│   │   ├── roles: string[]         # ['ADMIN', 'CLEANER', etc.]
│   │   ├── availability: string[]  # Unavailable dates
│   │   ├── timezone: string
│   │   ├── avatarUrl?: string
│   │   ├── createdAt: timestamp
│   │   └── updatedAt: timestamp
│
├── clients/                        # Client organizations
│   ├── {clientId}/
│   │   ├── id: string
│   │   ├── name: string
│   │   ├── email: string
│   │   ├── phone: string
│   │   ├── createdAt: timestamp
│   │   └── updatedAt: timestamp
│
├── properties/                     # Properties to clean
│   ├── {propertyId}/
│   │   ├── id: string
│   │   ├── clientId: string
│   │   ├── name: string
│   │   ├── address: string
│   │   ├── bedrooms: number
│   │   ├── bathrooms: number
│   │   ├── bedsCount: number
│   │   ├── bedTypes: string
│   │   ├── isPetFriendly: boolean
│   │   ├── hasPool: boolean
│   │   ├── hasPatio: boolean
│   │   ├── doorCode?: string
│   │   ├── wifiName?: string
│   │   ├── wifiPass?: string
│   │   ├── instructions?: string
│   │   ├── inventoryLocation?: string
│   │   ├── inventoryAccess?: string
│   │   ├── inventoryConfig: array
│   │   ├── customChecklist: array
│   │   ├── status: 'ACTIVE' | 'PENDING'
│   │   ├── defaultClientPay: number
│   │   ├── defaultCleanerPay: number
│   │   ├── defaultInspectorPay: number
│   │   ├── createdAt: timestamp
│   │   └── updatedAt: timestamp
│
├── jobs/                           # Cleaning jobs
│   ├── {jobId}/
│   │   ├── id: string
│   │   ├── propertyId: string
│   │   ├── propertyName: string
│   │   ├── propertyAddress: string
│   │   ├── clientId: string
│   │   ├── clientName: string
│   │   ├── status: string
│   │   ├── date: string
│   │   ├── startTimePlanned: string
│   │   ├── dueTimePlanned: string
│   │   ├── startedAt?: timestamp
│   │   ├── endedAt?: timestamp
│   │   ├── payoutAmount: number
│   │   ├── inspectorPayoutAmount?: number
│   │   ├── clientChargeAmount?: number
│   │   ├── assignedCleanerId?: string
│   │   ├── assignedInspectorId?: string
│   │   ├── inventoryOverrides: array
│   │   ├── checklist: array
│   │   ├── issues: array
│   │   ├── media: object
│   │   ├── cleanerReview?: object
│   │   ├── isClientPaid: boolean
│   │   ├── isCleanerPaid: boolean
│   │   ├── isInspectorPaid: boolean
│   │   ├── createdAt: timestamp
│   │   └── updatedAt: timestamp
│
└── settings/                       # App-wide settings
    └── general/
        ├── inspectorChecklist: array
        └── updatedAt: timestamp
```

---

## Security Rules

Add these rules to **Firestore Database > Rules**:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function isAdmin() {
      return isAuthenticated() && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.roles.hasAny(['ADMIN']);
    }
    
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }
    
    // Users collection
    match /users/{userId} {
      allow read: if isAuthenticated();
      allow create: if isAdmin();
      allow update: if isOwner(userId) || isAdmin();
      allow delete: if isAdmin();
    }
    
    // Clients collection
    match /clients/{clientId} {
      allow read: if isAuthenticated();
      allow write: if isAdmin();
    }
    
    // Properties collection
    match /properties/{propertyId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated();  // Clients can request properties
      allow update, delete: if isAdmin();
    }
    
    // Jobs collection
    match /jobs/{jobId} {
      allow read: if isAuthenticated();
      allow create: if isAdmin();
      allow update: if isAuthenticated();  // Workers can update job status
      allow delete: if isAdmin();
    }
    
    // Settings collection
    match /settings/{document} {
      allow read: if isAuthenticated();
      allow write: if isAdmin();
    }
  }
}
```

For **Storage Rules** (Storage > Rules):

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /jobs/{jobId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    match /users/{userId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }
  }
}
```

---

## Environment Configuration

### Step 1: Create Environment File

Create a `.env` file in your project root (copy from `config/env.template.txt`):

```env
VITE_FIREBASE_API_KEY=your_actual_api_key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123

# Set to false for production
VITE_DEV_MODE=false
```

### Step 2: Add to .gitignore

Make sure `.env` is in your `.gitignore`:

```
.env
.env.local
.env.*.local
```

---

## Deployment

### Deploy to Firebase Hosting

1. Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```

2. Login to Firebase:
   ```bash
   firebase login
   ```

3. Initialize Firebase (if not already done):
   ```bash
   firebase init
   ```
   - Select **Hosting**
   - Select your project
   - Set public directory to `dist`
   - Configure as single-page app: **Yes**

4. Build your app:
   ```bash
   npm run build
   ```

5. Deploy:
   ```bash
   firebase deploy
   ```

Your app will be live at `https://your-project.web.app`

---

## Migrating from Mock Data

To migrate from mock data to production:

### Step 1: Create Initial Admin User

1. In Firebase Console, go to **Authentication > Users**
2. Add your admin user with email/password
3. Copy the **User UID**

### Step 2: Create User Profile in Firestore

1. Go to **Firestore > users**
2. Add a new document with ID = User UID
3. Add the required fields:

```json
{
  "id": "copy-user-uid-here",
  "name": "Admin Name",
  "email": "admin@yourcompany.com",
  "phone": "555-1234",
  "roles": ["ADMIN"],
  "timezone": "America/Phoenix",
  "createdAt": "server timestamp",
  "updatedAt": "server timestamp"
}
```

### Step 3: Import Existing Data (Optional)

You can write a migration script or manually add:

1. **Clients** - Add to `clients` collection
2. **Properties** - Add to `properties` collection
3. **Jobs** - Add to `jobs` collection (optional, start fresh)

### Step 4: Update AppContext for Production

When ready to go live, update `context/AppContext.tsx` to:

1. Fetch data from Firestore instead of mock data
2. Subscribe to real-time updates
3. Save changes to Firestore

Example pattern:

```typescript
// Replace MOCK_USERS with Firestore subscription
useEffect(() => {
  const unsubscribe = subscribeToCollection('users', (data) => {
    setUsers(data as User[]);
  });
  return () => unsubscribe();
}, []);
```

---

## Quick Start Checklist

- [ ] Create Firebase project
- [ ] Add web app and copy config
- [ ] Enable Email/Password authentication
- [ ] Create Firestore database
- [ ] Set up Firestore security rules
- [ ] Set up Storage (optional)
- [ ] Create `.env` file with config
- [ ] Create initial admin user
- [ ] Add admin user profile to Firestore
- [ ] Test login functionality
- [ ] Build and deploy

---

## Support

For issues with Firebase setup, refer to:
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Console](https://console.firebase.google.com/)
- [Firebase Support](https://firebase.google.com/support)

---

## Test Credentials (Development Mode)

When `VITE_DEV_MODE=true` or Firebase is not configured, use these test accounts:

| Role | Email | Password |
|------|-------|----------|
| Admin | alice@sarvam.ops | admin123 |
| Cleaner | charlie@sarvam.ops | cleaner123 |
| Inspector | ian@sarvam.ops | inspector123 |
| Client | sam@example.com | client123 |

