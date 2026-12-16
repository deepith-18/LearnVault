# LearnVault

A personal technical learning and knowledge management workspace built with React, TypeScript, Tailwind CSS, and Firebase Firestore. LearnVault keeps articles, videos, repositories, study plans, notes, and spaced-repetition reviews in one place, with offline-first local caching and real-time cloud sync across devices.

---

## Core Capabilities

- **Quick Capture & Metadata Extraction**: Save links from YouTube, GitHub, blogs, and documentation with duplicate URL detection and browser-side metadata lookup (`src/lib/metadata.ts`).
- **Library & Collections**: Filter resources by status (`to_watch`, `in_progress`, `completed`, `on_hold`, `archived`), priority, category, or tags, and group them into goal-based collections.
- **Planner & Focus Timer**: Schedule daily study tasks, track daily minute targets, and log focus sessions with a live Pomodoro/stopwatch timer and built-in Web Audio ambient soundscapes.
- **Markdown Notes & Reflections**: Write notes with live Markdown preview, tag filtering, linked resources, and a 6-step structured reflection template.
- **Spaced Revision & Active Recall**: Review topics on 1, 3, 7, and 30-day intervals using an interactive flashcard recall deck connected to your notes.
- **Knowledge Graph & Command Palette**: Visualize links between categories, collections, resources, and notes at `/graph`, and navigate or trigger actions from anywhere with `Cmd+K` / `Ctrl+K`.
- **Responsive Design & Theme Support**: Supports light, dark, and system themes, with a mobile bottom navigation bar and touch-friendly layouts.

---

## Tech Stack

- **Frontend**: React 19, TypeScript (strict), React Router v7, Vite
- **Styling**: Tailwind CSS
- **Database & Auth**: Firebase Firestore (with IndexedDB persistence) and Firebase Authentication (Google Sign-In, Email/Password, Anonymous)
- **Charts & Icons**: Recharts, Lucide React

---

## Local Setup

### 1. Install dependencies

```bash
cd LearnVault
npm install
```

### 2. Configure Firebase

Create a `.env.local` file inside `LearnVault/` (see `.env.example`):

```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_FIREBASE_MEASUREMENT_ID=your-measurement-id
```

If no Firebase keys are provided, the app runs in local offline mode using `localStorage` with initial seed data.

### 3. Configure Firestore Rules & Authentication

In the Firebase Console for your project:

1. Create a **Firestore Database** and publish the security rules from `firestore.rules`.
2. Under **Authentication -> Sign-in method**, enable **Google** (and **Email/Password** if needed).
3. Under **Authentication -> Settings -> Authorized domains**, add `localhost` for local testing and your production domain after deploying.

### 4. Run the development server

```bash
npm run dev
```

The app runs at `http://localhost:3000`.

### 5. Build for production

```bash
npm run build
```

---

## Deploying to Vercel

1. Push the repository to GitHub (`.env.local` is excluded via `.gitignore`).
2. Import the repository in Vercel and set **Root Directory** to `LearnVault`.
3. Keep the framework preset as **Vite** (`npm run build`, output directory `dist`). `vercel.json` is included to rewrite client-side routes to `index.html`.
4. Add all `VITE_FIREBASE_*` variables from `.env.local` under **Project Settings -> Environment Variables** and deploy.
5. Add the generated `*.vercel.app` domain to Firebase Console under **Authentication -> Settings -> Authorized domains**.

---

## Project Structure

```text
LearnVault/
├── firestore.rules            # Per-user Firestore security rules
├── vercel.json                # SPA routing rewrite for Vercel
├── .env.example               # Environment variable template
└── src/
    ├── components/
    │   ├── capture/           # QuickSave modal
    │   ├── common/            # CommandPalette, ToastContainer
    │   ├── layout/            # Header, Sidebar, MobileBottomNav
    │   └── timer/             # Focus timer and ambient audio modal
    ├── context/
    │   ├── AppContext.tsx     # Global state, auth, and Firestore sync
    │   └── ThemeContext.tsx   # Light/dark/system theme management
    ├── lib/
    │   ├── ambientAudio.ts    # Web Audio API focus sound generator
    │   ├── firebase.ts        # Firebase app, auth, and Firestore init
    │   ├── firestoreSync.ts   # Multi-collection Firestore sync engine
    │   ├── metadata.ts        # Client-side URL metadata extractor
    │   └── store.ts           # Offline-first repository layer
    ├── pages/                 # Route views (Dashboard, Library, Graph, etc.)
    └── types/                 # Shared TypeScript interfaces
```
