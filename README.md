# LearnVault – Personal Technical Learning & Knowledge Management Hub

A production-quality personal learning management system built with pure **React + TypeScript**, **Vite**, **Tailwind CSS**, and **Google Firebase Firestore** with zero Node.js server overhead.

LearnVault helps software engineers capture, organize, schedule, and master technical knowledge discovered on YouTube, Instagram, LinkedIn, GitHub, blogs, and documentation.

---

## ⚡ Architecture Highlights: Pure React + TypeScript + Firestore

- **Zero Node.js Server in Production**: Runs entirely as a high-performance Single Page Application (SPA) compiled by Vite.
- **Direct Firebase Firestore**: Connected directly via the official `@firebase/firestore` modular TypeScript SDK with offline caching and real-time document synchronization.
- **Client-Side Metadata Extraction**: No server-side scraping proxies needed. Directly resolves YouTube oEmbed, GitHub public API, and domain metadata right in the browser.
- **Static Deployment Ready**: Can be deployed to Firebase Hosting, Vercel, Netlify, Cloudflare Pages, or GitHub Pages as static HTML/JS/CSS assets.

---

## 🌟 Key Features

### 1. Fast Content Capture & Client-Side Metadata Extraction
- **Quick Save Modal & Fast Save Mode**: Save any URL in seconds with keyboard shortcuts or 1 click.
- **Client Metadata Extractor (`src/lib/metadata.ts`)**: Automatically extracts oEmbed video metadata, GitHub repo descriptions, and thumbnails directly in the browser.
- **Duplicate Detection**: Real-time URL checks warn you if a link already exists and lets you jump to it immediately.

### 2. Centralized Learning Library
- **Grid & List Views**: Rich cards showing thumbnails, platform badges, category pills, tags, priority, and completion status.
- **Filtering & Search**: Instant multi-attribute search across titles, descriptions, notes, categories, tags, and URLs.
- **Status Lifecycle**: `To Watch` ➔ `In Progress` ➔ `Completed` ➔ `On Hold` ➔ `Archived`.

### 3. Curated Collections & Default Technical Categories
- 20 default technical categories (AI, Machine Learning, Python, Web Dev, System Design, DevOps, DSA, Cybersecurity, etc.).
- Custom collections for specific goals (e.g., *Learn AI Agents*, *React 19 Deep Dive*, *Interview Prep*).

### 4. Learning Planner & Smart Reminders
- **Daily Target Tracking**: Configurable daily study goal (e.g. 45 min) with live progress bar.
- **Calendar Scheduling**: Schedule resources for specific dates and times.
- **Smart Reminders**: In-app notifications and Web Notification API integration for scheduled sessions and overdue items.

### 5. Learning Session Timer & Manual Duration Tracking
- **Live Timer**: Start, pause, resume, and finish study sessions with real-time seconds counter in header and sidebar.
- **Reflections**: Record actual duration and personal breakthroughs.
- **Manual Logging**: Log study sessions retroactively if you forgot to start the live timer.

### 6. Personal Notes & 6-Step Structured Learning Reflection
- Markdown knowledge base with code blocks, checklists, and tags.
- Dedicated 6-step reflection for completed resources:
  1. What did I learn?
  2. Important concepts
  3. Useful code or examples
  4. Where can I apply this?
  5. What should I learn next?
  6. My personal understanding

### 7. Review & Spaced Revision
- Structured intervals: **1 day**, **3 days**, **7 days**, **30 days**.
- Mastery grading: *Needs Practice*, *Progressing*, *Understood*, *Mastered*.

### 8. Progress & Analytics Dashboard
- Total saved, completed, pending, and actual learning hours.
- 7-day visual focus time bar chart.
- Platform distribution and top technical category breakdowns.
- Consecutive learning streak counter.

### 9. Cross-Device Capture & Integrations
- **Progressive Web App (PWA)**: Manifest and standalone orientation support.
- **Web Share Target (`/capture`)**: Native mobile sharing integration.
- **1-Click Browser Bookmarklet**: Save any webpage directly to LearnVault.
- **Full Data Backup & Restore**: JSON backup export/import and CSV spreadsheet download.

---

## 🛠️ Technology Stack

- **Framework**: Pure React 19 SPA + React Router v7
- **Bundler**: Vite (lightning fast compilation & HMR)
- **Language**: Strict TypeScript (`strict: true`, zero `any` leaks)
- **Styling**: Tailwind CSS with charcoal dark theme and indigo/violet accents
- **Database**: Google Cloud Firebase Firestore (`firebase/firestore`, `firestore.rules`)
- **State & Storage**: Reactive offline-first repository with localStorage sync
- **Icons**: Lucide React

---

## 🚀 Getting Started

### 1. Install Dependencies
\`\`\`bash
npm install
\`\`\`

### 2. Configure Firebase Firestore (Optional)
To sync with Firebase Firestore, add your credentials in `.env.local`:
\`\`\`env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-app.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-app.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
\`\`\`
*(If keys are not supplied, LearnVault operates in local offline-first storage mode with rich technical seed data so everything is immediately usable).*

### 3. Run Development Server
\`\`\`bash
npm run dev
\`\`\`
Visit **`http://localhost:3000`**.

### 4. Build Pure Static Bundle
\`\`\`bash
npm run build
\`\`\`
Outputs static files in `dist/` ready to be served by any CDN, Firebase Hosting, Vercel, or static web server.
