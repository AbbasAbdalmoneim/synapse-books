# Synapse — E-Learning Platform Frontend

A React 19 + Vite single-page application for the Synapse e-learning platform. Features a custom book reader, AI chatbot interface, semantic search, gamified dashboard, BlockNote-powered notes, a code editor, and community features.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Pages & Navigation](#pages--navigation)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Architecture Notes](#architecture-notes)
  - [API Client](#api-client)
  - [Authentication Flow](#authentication-flow)
  - [Routing System](#routing-system)
  - [Theme & Dark Mode](#theme--dark-mode)
- [Contributing](#contributing)

---

## Features

- **Library Dashboard** — Browse recommended, trending, and latest books with filters by genre, difficulty, and interest.
- **Semantic Recommendations** — Personalized "For You" picks powered by Qdrant vector similarity.
- **Interactive Book Reader** — Side-by-side PDF viewer (`react-pdf`) with AI chat integration per chapter.
- **AI Chatbot** — RAG-powered assistant answers questions grounded in book content, in Arabic or English.
- **Semantic Search** — Find passages across all ingested books using vector-based natural language search.
- **Rich Notes Editor** — Per-book notes using BlockNote (rich text, stored as BlockNote JSON). Supports reading view and note detail pages.
- **AI Quiz Generator** — Generate and take multiple-choice quizzes from any chapter, with automatic scoring and XP rewards.
- **Gamification Dashboard** — XP tracker, level progress, rank tier badge, daily streaks, and badge collection.
- **Learning Paths** — Curated multi-book reading plans with enrollment and progress tracking.
- **Community** — Post-based community with create/view/reply workflows.
- **Code Editor** — Browser-based code editor with server-side execution (Python, Java, C++).
- **Account Settings** — Profile management, preferences, avatar, and dark mode toggle.
- **Admin Panel** — Book ingestion UI and system management for admin users.

---

## Tech Stack

| Category | Technology |
|---|---|
| Framework | React 19 |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS v4 + PostCSS |
| Icons | Lucide React |
| Rich Text Editor | BlockNote (Core + Mantine + React adapter) |
| PDF Rendering | react-pdf |
| Linting | ESLint with react-hooks and react-refresh plugins |

---

## Project Structure

```
frontend/
│
├── public/                      # Static assets served as-is
│
├── src/
│   ├── assets/                  # Images and project brand assets
│   │
│   ├── components/              # All page-level components and layout shells
│   │   ├── PageWrapper.jsx      # Central routing logic and navigation state
│   │   ├── DashboardLayout.jsx  # Persistent sidebar + layout for logged-in pages
│   │   ├── ErrorBoundary.jsx    # React error boundary — catches render crashes
│   │   │
│   │   ├── HomePage.jsx         # Public marketing/landing page
│   │   ├── LoginPage.jsx        # Email/password login form
│   │   ├── SignUpPage.jsx       # Registration form with username validation
│   │   ├── ResetPasswordPage.jsx
│   │   ├── OnboardingPage.jsx   # First-time user interests + reading level setup
│   │   │
│   │   ├── UserDashboard.jsx    # Logged-in home: XP, streak, recent books, notes
│   │   ├── LibraryDashboardPage.jsx   # Full book catalog with filters
│   │   ├── BookInfoPage.jsx     # Book detail, chapters, ratings, similar books
│   │   ├── CoreChapterReadingPage.jsx # Main reader: PDF + AI chat sidebar
│   │   ├── YourLibraryPage.jsx  # User's own progress and bookmarks
│   │   │
│   │   ├── NotesPage.jsx        # List of all user notes
│   │   ├── NoteDetailPage.jsx   # Full BlockNote editor for a single note
│   │   │
│   │   ├── QuizGenerator.jsx    # Chapter quiz UI with scoring and XP display
│   │   │
│   │   ├── RoadmapsPage.jsx     # Entry for Learning Paths section
│   │   ├── RoadmapsExplorer.jsx # Browse all learning paths
│   │   ├── RoadmapDetails.jsx   # Single path detail view
│   │   ├── LearningPathPage.jsx # Enrolled path with progress view
│   │   │
│   │   ├── CommunityPage.jsx    # Community feed
│   │   ├── CreatePostPage.jsx   # New community post form
│   │   ├── PostDetailsPage.jsx  # Post + replies view
│   │   │
│   │   ├── CodeEditorPage.jsx   # Code editor with language select + run output
│   │   ├── TopicPage.jsx        # Books filtered by topic/tag
│   │   ├── AccountSettingsPage.jsx  # Profile + preferences editor
│   │   ├── ContactPage.jsx      # Contact/support form
│   │   └── AdminPage.jsx        # Admin-only: book ingestion, management tools
│   │
│   ├── context/
│   │   └── AuthContext.jsx      # Global auth state: user, isAuthenticated, isAdmin
│   │
│   ├── lib/
│   │   └── api.js               # Centralized fetch helper with auth injection
│   │
│   ├── App.jsx                  # Root — wraps ErrorBoundary + AuthProvider + PageWrapper
│   ├── index.css                # Global CSS and Tailwind directives
│   └── main.jsx                 # Vite entry point
│
├── .env                         # Local environment variables (never commit)
├── eslint.config.js             # ESLint flat config
├── tailwind.config.js           # Tailwind theme customization
├── vite.config.js               # Vite config
└── package.json
```

---

## Pages & Navigation

The app uses a client-side SPA routing system via `PageWrapper.jsx` (no React Router — state is stored in `window.history` and URL query params).

Navigate via URL: `http://localhost:5173/?page=Library`

### Public Pages (no login required)

| Page Name | URL Param | Description |
|---|---|---|
| `Home` | `?page=Home` | Landing / marketing page |
| `Contact` | `?page=Contact` | Contact form |
| `Login` | `?page=Login` | Email/password login |
| `Sign Up` | `?page=Sign+Up` | Registration |
| `Reset Pass` | `?page=Reset+Pass` | Password reset |

### Authenticated Pages (require login)

| Page Name | URL Param | Notes |
|---|---|---|
| `Onboarding` | `?page=Onboarding` | Shown once after first sign-up |
| `Dashboard` | `?page=Dashboard` | Home for regular users |
| `Library` | `?page=Library` | Full book catalog |
| `Book Info` | `?page=Book+Info` | Book detail (requires `bookId` state) |
| `Reading` | `?page=Reading` | Chapter reader (requires `bookId` state) |
| `Notes` | `?page=Notes` | All notes list |
| `Note Detail` | `?page=Note+Detail` | Single note editor (requires `noteId` state) |
| `Your Library` | `?page=Your+Library` | User's reading history |
| `Learning Paths` | `?page=Learning+Paths` | Browse paths |
| `Learning Path` | `?page=Learning+Path` | Single path (requires `pathId` state) |
| `Topic` | `?page=Topic` | Books filtered by topic (requires `topic` state) |
| `Community` | `?page=Community` | Community feed |
| `Create Post` | `?page=Create+Post` | New post form |
| `Post Detail` | `?page=Post+Detail` | Post view + replies |
| `Editor` | `?page=Editor` | Code editor |
| `Settings` | `?page=Settings` | Account settings |

### Admin-Only Pages

| Page Name | URL Param | Notes |
|---|---|---|
| `Admin` | `?page=Admin` | Full admin panel. Admin users land here instead of `Dashboard`. |

---

## Prerequisites

- [Node.js](https://nodejs.org) v18 or higher
- A running [Synapse Backend](../backend/README.md) server (default: `http://localhost:4000`)

---

## Getting Started

### 1. Install dependencies

```bash
cd synapse/frontend
npm install
```

### 2. Configure environment variables

Create a `.env` file in the `frontend/` directory:

```env
VITE_API_URL=http://localhost:4000
```

Point this at your backend server address.

### 3. Run the development server

```bash
npm run dev
```

App runs at [http://localhost:5173](http://localhost:5173).

### 4. Other scripts

```bash
npm run build    # Production build → dist/
npm run preview  # Preview the production build locally
npm run lint     # Run ESLint across all source files
```

---

## Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_API_URL` | ✅ | `http://localhost:4000` | Base URL of the Synapse backend API |

> All Vite env vars must be prefixed with `VITE_` to be accessible in browser code via `import.meta.env`.

---

## Architecture Notes

### API Client

All HTTP requests go through **`src/lib/api.js`**. Never use `fetch()` directly in components.

```js
import { apiFetch, API_BASE } from '../lib/api';

const res = await apiFetch('/api/books');
const data = await res.json();
```

`apiFetch` automatically:
- Reads `synapse_token` from `localStorage` and injects `Authorization: Bearer <token>`
- Skips `Content-Type: application/json` for `FormData` requests
- On a `401` response: clears `synapse_token` from localStorage and reloads the page

### Authentication Flow

Auth state is managed in **`AuthContext.jsx`** and exposed via `useAuth()`.

| Value | Type | Description |
|---|---|---|
| `user` | object / null | Full user object from `GET /api/auth/me` |
| `isAuthenticated` | boolean | True when a valid token and user exist |
| `isAdmin` | boolean | True when `user.role === 'admin'` |
| `loading` | boolean | True while the initial auth check runs |
| `logout()` | function | Clears token and resets state |

**Token storage:** The access token is stored in `localStorage` under the key `synapse_token`. On app load, `AuthContext` reads this token and calls `GET /api/auth/me` to validate it and load the user.

**New user flow:** After signup, `sessionStorage` is set with `synapse_just_signed_up = true`. On the next `isAuthenticated` check, `PageWrapper` detects this flag and routes the user to `Onboarding`.

### Routing System

`PageWrapper.jsx` is the central router. It:

1. Reads the initial `?page=` query param from the URL on load
2. Tracks navigation with `window.history.pushState` / `window.history.replaceState`
3. Maintains state variables for context: `selectedBookId`, `selectedTopic`, `selectedLearningPathId`, `selectedNoteId`
4. Guards all non-public pages — unauthenticated users are redirected to `Login`
5. Admin users are redirected to `Admin` instead of `Dashboard`
6. Handles browser back/forward via `popstate` event listener

Pages wrapped by `DashboardLayout` (get sidebar + header): `Dashboard`, `Library`, `Learning Paths`, `Community`, `Settings`, `Learning Path`, `Topic`, `Book Info`, `Notes`, `Note Detail`, `Your Library`, and `Contact` (when authenticated).

### Theme & Dark Mode

Dark mode state lives in `PageWrapper.jsx`:

- Initial state read from `localStorage` key `theme` (`'dark'` / `'light'`)
- Synced with `user.user_profiles[0].preferences.theme` on login
- Applied by toggling the `dark` class on `<html>`
- Theme preference is persisted back to the backend via `PUT /api/auth/profile` when the user is logged in

---

## Contributing

1. Fork the repo and create a branch: `git checkout -b feature/your-feature`
2. Make changes and verify locally with `npm run dev`
3. Check for linting issues: `npm run lint`
4. Open a pull request with a clear description and screenshots of UI changes
