# Synapse — E-Learning Platform Backend

A Node.js/Express backend for an intelligent e-learning platform where users learn from books. Features AI-powered semantic search, a RAG-based reading assistant, an automated book ingestion pipeline, gamification, quizzes, notes, and learning paths.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Middleware](#middleware)
- [API Reference](#api-reference)
  - [Auth — `/api/auth`](#auth----apiauth)
  - [Books — `/api/books`](#books----apibooks)
  - [Search — `/api/search`](#search----apisearch)
  - [Chat — `/api/chat`](#chat----apichat)
  - [Progress — `/api/progress`](#progress----apiprogress)
  - [Notes — `/api/notes`](#notes----apinotes)
  - [Gamification — `/api/gamification`](#gamification----apigamification)
  - [Quizzes — `/api/quizzes`](#quizzes----apiquizzes)
  - [Learning Paths — `/api/learning-paths`](#learning-paths----apilearning-paths)
  - [Code Runner — `/api/code`](#code-runner----apicode)
  - [Admin — `/api/admin`](#admin----apiadmin)
  - [Health — `/api/health`](#health----apihealth)
- [XP & Level System](#xp--level-system)
- [Book Ingestion Pipeline](#book-ingestion-pipeline)
- [Qdrant Utilities](#qdrant-utilities)
- [Database Schema](#database-schema)
- [Contributing](#contributing)

---

## Architecture Overview

```
User Request
     │
     ▼
Express Server (server.js)
     │
     ├── /api/auth           → Supabase Auth (JWT signup/login/profile)
     ├── /api/books          → Book catalog, PDF streaming, bookmarks, ratings
     ├── /api/search         → Semantic search via Qdrant + Groq cleanup
     ├── /api/chat           → RAG chatbot (Qdrant context + Groq LLM)
     ├── /api/progress       → Reading progress tracking + XP + streaks
     ├── /api/notes          → Per-book rich-text notes
     ├── /api/gamification   → XP, badges, leaderboard, daily quests
     ├── /api/quizzes        → AI-generated MCQ quizzes (Groq + Qdrant)
     ├── /api/learning-paths → Structured learning paths + enrollment
     ├── /api/code           → Server-side code execution (Python, Java, C++)
     └── /api/admin          → Book ingestion UI + REST trigger (admin only)

Shared Services
     ├── Supabase (PostgreSQL) — relational data: users, books, chapters, progress
     ├── Qdrant               — vector embeddings for semantic search & RAG
     ├── Groq (Llama 3.3 70B) — LLM for chat, search refinement, quiz generation
     └── all-MiniLM-L6-v2     — local embedding model (no API cost)
```

### How the AI features work

**Semantic Search** — the user's query is converted into a 384-dimensional vector using `all-MiniLM-L6-v2`. Qdrant finds the closest book chunks by cosine similarity. Groq cleans up raw PDF text before returning results.

**AI Chat (RAG)** — the question is embedded, the top 3 most relevant book passages retrieved from Qdrant, and injected into a Groq prompt as context. Responds in the same language as the user (Arabic or English).

**AI Quiz Generation** — chapter text is fetched from Qdrant, sent to Groq (Llama 3.1 8B Instant) with a structured prompt, and returned as a multiple-choice JSON quiz. Previously generated quizzes are cached and shared across users to reduce API calls.

**Semantic Recommendations** — `GET /api/books/for-you` averages the vector representations of a user's reading history and queries Qdrant for nearest-neighbor books they haven't read yet.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 18+ |
| Framework | Express.js |
| Relational DB | Supabase (PostgreSQL) |
| Vector DB | Qdrant (Remote) |
| LLM | Groq — `llama-3.3-70b-versatile` / `llama-3.1-8b-instant` |
| Embeddings | `all-MiniLM-L6-v2` via `@xenova/transformers` (runs locally) |
| Object Storage | Cloudflare R2 (S3-compatible) |
| Auth | Supabase Auth (JWT) |
| Code Execution | Node.js `child_process` (Python 3, Java, C++) |

---

## Project Structure

```
backend/
│
├── server.js                      # Entry point — Express app, middleware, routes
│
├── lib/
│   ├── ai.js                      # Groq client — chat() wrapper returning JSON
│   ├── qdrant.js                  # Qdrant client + collection helpers
│   ├── embeddings.js              # all-MiniLM-L6-v2 embed() + chunkText()
│   ├── ingest.js                  # Core ingestion logic (used by admin route)
│   └── supabase.js                # Supabase clients (anon + service role admin)
│
├── middleware/
│   ├── authenticate.js            # JWT verification middleware for protected routes
│   └── requireAdmin.js            # Role check — user must have role='admin' in DB
│
├── routes/
│   ├── auth.js                    # POST /signup /login /logout, GET /me, PUT /profile
│   ├── books.js                   # Book catalog, PDF stream, bookmarks, ratings
│   ├── chat.js                    # POST /api/chat (RAG chatbot)
│   ├── search.js                  # GET /api/search?q=
│   ├── progress.js                # Reading progress, XP awards, streak updates
│   ├── notes.js                   # CRUD for per-book rich-text notes
│   ├── gamification.js            # XP, badges, leaderboard, quests, streak info
│   ├── quizzes.js                 # AI quiz generation and submission
│   ├── learningPaths.js           # Learning path list, detail, enroll/unenroll
│   ├── code.js                    # POST /api/code/run — server-side code execution
│   └── admin.js                   # Book ingestion page + REST trigger
│
├── scripts/
│   ├── ingestFromR2.js            # CLI script — ingest a book directly from terminal
│   └── increment_xp_function.sql  # Supabase SQL function for atomic XP updates
│
├── qdrant_operations/
│   ├── check_qdrant.js            # Inspect what's stored in Qdrant
│   ├── delete_all_books.js        # Wipe all points from the collection
│   └── delete_specific_book.js    # Delete all points for one book_id
│
├── .env                           # Local environment variables (never commit)
└── package.json
```

---

## Prerequisites

- [Node.js](https://nodejs.org) v18 or higher
- [Python 3](https://python.org) with `pdfplumber` installed:
  ```bash
  pip install pdfplumber
  ```
- Java JDK and `g++` installed if you want the code runner to support Java and C++
- A [Qdrant](https://qdrant.tech) Cloud account or local instance
- A [Supabase](https://supabase.com) project (free tier is fine)
- A [Groq](https://console.groq.com) API key (free)
- A [Cloudflare R2](https://dash.cloudflare.com) bucket with your book PDFs

---

## Getting Started

### 1. Install dependencies

```bash
cd synapse/backend
npm install
```

### 2. Set up Supabase

1. Create a free project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor → New Query**
3. Run `elearning_schema.sql` to create all tables, enums, indexes, RLS policies, and triggers
4. Run `scripts/increment_xp_function.sql` to create the atomic XP helper function
5. Go to **Settings → API** and copy your Project URL and keys

### 3. Configure environment variables

```bash
cp .env.example .env
# Fill in all values
```

### 4. Run the server

```bash
npm run dev       # development (auto-restarts on file changes via nodemon)
npm start         # production
```

Server starts at `http://localhost:4000`.

---

## Environment Variables

```env
# Server
PORT=4000
FRONTEND_URL=http://localhost:5173

# Supabase — found in: Supabase Dashboard → Settings → API
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key   # server-only, bypasses RLS

# Groq — get your key at: console.groq.com (free)
GROQ_API_KEY=gsk_your-groq-key

# Qdrant
QDRANT_URL=https://your-qdrant-instance.cloud.qdrant.io
QDRANT_API_KEY=your-qdrant-api-key

# Cloudflare R2 — found in: Cloudflare Dashboard → R2 → Manage R2 API Tokens
R2_ACCOUNT_ID=your-cloudflare-account-id
R2_ACCESS_KEY_ID=your-r2-access-key-id
R2_SECRET_ACCESS_KEY=your-r2-secret-key
R2_BUCKET_NAME=your-bucket-name
```

> **Note:** The embedding model (`all-MiniLM-L6-v2`) runs locally — no API key needed. Downloads ~90 MB on first start and caches automatically.

---

## Middleware

### `authenticate`
Verifies the JWT sent in `Authorization: Bearer <token>`. Attaches the decoded user to `req.user`. Applied to all protected routes.

### `requireAdmin`
Must be used **after** `authenticate`. Queries the `public.users` table and checks that `role === 'admin'`. Returns `403` if not. Only the `/api/admin` route group uses this.

```js
// Applied in server.js as:
app.use('/api/admin', authenticate, requireAdmin, adminRoutes);
```

To grant a user admin access, update their `role` column in Supabase:
```sql
UPDATE users SET role = 'admin' WHERE email = 'admin@example.com';
```

---

## API Reference

All routes except `/api/auth/signup`, `/api/auth/login`, and public `GET` routes require a JWT token:
```
Authorization: Bearer <access_token>
```

---

### Auth — `/api/auth`

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| `POST` | `/signup` | — | `{ email, password, username, full_name }` | Create account. A DB trigger auto-creates `users`, `user_profiles`, and `streaks` rows. |
| `POST` | `/login` | — | `{ email, password }` | Login — returns `session.access_token`. Store this token in `localStorage`. |
| `POST` | `/logout` | ✅ | — | Invalidate current session. |
| `GET` | `/me` | ✅ | — | Current user with profile, XP, level, and streak data. |
| `PUT` | `/profile` | ✅ | `{ full_name, username, phone, bio, interests, reading_level, preferences }` | Update user and profile fields. All fields optional. |

**Login response:**
```json
{
  "session": { "access_token": "eyJ..." },
  "user": { "id": "uuid", "email": "..." }
}
```

---

### Books — `/api/books`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/` | — | All books. Query params: `?difficulty=beginner&genre=science&tag=physics&limit=20&offset=0` |
| `GET` | `/recommended` | ✅ | Books matched to user's `reading_level` and `interests` from their profile. |
| `GET` | `/for-you` | ✅ | Semantic recommendations — averages vectors from user's reading history, finds nearest-neighbor books in Qdrant. |
| `GET` | `/:id` | — | Single book with chapters array and user's progress (if authenticated). |
| `GET` | `/:id/similar` | — | Up to 5 semantically similar books via Qdrant vector search. |
| `GET` | `/:id/pdf` | — | Streams the book PDF directly from Cloudflare R2. |
| `GET` | `/:id/text` | — | Extracts and returns full text from the PDF in R2. |
| `GET` | `/:id/bookmarks` | — | Get all bookmarks for a book. |
| `POST` | `/:id/bookmarks` | — | Add/update a bookmark. Body: `{ page_number, note }` |
| `DELETE` | `/:id/bookmarks/:page` | — | Remove bookmark at a specific page. |
| `GET` | `/:id/rating` | ✅ | Get current user's rating for a book (1–5). |
| `POST` | `/:id/rate` | ✅ | Submit or update rating. Body: `{ rating }` (1–5). |

---

### Search — `/api/search`

| Method | Endpoint | Auth | Query Params | Description |
|---|---|---|---|---|
| `GET` | `/` | — | `?q=linear+algebra&limit=3` | Semantic search across all ingested books. |

Embeds query → finds closest chunks in Qdrant → uses Groq to clean extracted text → returns results with book title, author, chapter, page, and relevance score.

**Response:**
```json
{
  "status": "success",
  "query": "linear algebra",
  "count": 3,
  "results": [
    {
      "text": "Cleaned passage text...",
      "book_title": "Basic Algebra",
      "author": "Anthony Knapp",
      "chapter": "CHAPTER II: Vector Spaces",
      "page": 59,
      "score": "0.872"
    }
  ]
}
```

---

### Chat — `/api/chat`

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| `POST` | `/` | — | `{ message }` | Ask a question — answered using book content via RAG. |

Responds in the same language as the question (Arabic or English).

**Response:**
```json
{
  "status": "success",
  "answer": "Based on the books, a vector space is...",
  "found_in_books": true,
  "sourcesCount": 3
}
```

---

### Progress — `/api/progress`

All endpoints require authentication.

| Method | Endpoint | Body / Params | Description |
|---|---|---|---|
| `POST` | `/update` | `{ book_id, current_page }` | Save reading position. Only updates if user moved forward. Awards **5 XP per page** read. Awards **+200 XP bonus** on book completion. Updates daily streak. |
| `GET` | `/` | — | All books the user has started, ordered by `last_read_at`. |
| `GET` | `/dashboard` | — | Dashboard data: last 3 books read, active learning paths, last 3 notes. |
| `DELETE` | `/:bookId` | — | Remove all progress for a book. |
| `POST` | `/:bookId/reset` | — | Reset progress to page 0. |

---

### Notes — `/api/notes`

Auth is manually extracted from the `Authorization` header on each endpoint.

| Method | Endpoint | Body / Params | Description |
|---|---|---|---|
| `GET` | `/` | — | All notes for the current user, ordered by `updated_at`. |
| `GET` | `/:bookId` | — | Single note for a specific book (one note per book). |
| `POST` | `/` | `{ bookId, bookTitle, chapterId, chapterTitle, content }` | Create or update a note. Upserts by `(user_id, book_id)`. Content is BlockNote JSON. |
| `DELETE` | `/:noteId` | — | Delete a note by its ID. |

---

### Gamification — `/api/gamification`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/add-xp` | ✅ | Add XP. Body: `{ xpToAdd, source }`. Applies streak bonus (20% at 3 days, 50% at 7 days). Checks and awards badges automatically. |
| `GET` | `/badges/:userId` | — | All earned badges for a user, with full badge metadata. |
| `GET` | `/leaderboard` | — | Top users by XP. Query: `?limit=10`. Includes streak and rank tier. |
| `GET` | `/profile/:userId` | — | Full gamification profile: XP, level, tier, rank, badge count, level progress %. |
| `GET` | `/streak-info/:userId` | — | Streak status, longest streak, next milestone, and bonus multiplier. |
| `POST` | `/daily-quest/claim` | ✅ | Get or initialize today's daily quest. |
| `POST` | `/daily-quest/complete` | ✅ | Mark today's quest as completed. Returns XP reward amount. |

**XP sources accepted by `/add-xp`:**

| `source` value | Notes |
|---|---|
| `general` | No special treatment |
| `complete_quiz` / `quiz` | Applies diminishing returns: 25→15→10→5 XP per quiz per day |

---

### Quizzes — `/api/quizzes`

All endpoints require authentication.

| Method | Endpoint | Body / Params | Description |
|---|---|---|---|
| `GET` | `/books/:bookId/chapters` | — | List all chapters for a book (used to select quiz scope). |
| `POST` | `/generate` | `{ bookId, chapterId, numQuestions, difficulty }` | Generate a multiple-choice quiz. Reuses cached quizzes from other users first. If none available, fetches chapter text from Qdrant and calls Groq. Max 10 questions. `difficulty`: `beginner`, `intermediate`, `advanced`. |
| `POST` | `/:id/submit` | `{ answers: [0,2,1,...] }` | Submit answers. Returns score, correct count, pass/fail (≥60%), and XP earned. Applies diminishing daily returns: 25→15→10→5 XP. |

---

### Learning Paths — `/api/learning-paths`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/` | — | All learning paths, ordered by `created_at`. |
| `GET` | `/:id` | — | Single path with books, sections, and enrollment status (if token provided). |
| `POST` | `/:id/enroll` | ✅ | Enroll current user in a path. Returns `400` if already enrolled. |
| `DELETE` | `/:id/unenroll` | ✅ | Unenroll current user and decrement `enrolled_count`. |

---

### Code Runner — `/api/code`

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| `POST` | `/run` | — | `{ language, code }` | Execute code server-side. Writes to a temp file, runs in a subprocess with **5-second timeout**, cleans up temp files after. Returns `{ output, error }`. |

**Supported languages:** `python`, `java`, `cpp`

> ⚠️ **Security note:** This endpoint executes arbitrary code with no sandboxing beyond a 5-second timeout. Do not expose to the public internet without adding proper sandboxing (e.g., Docker containers or a code execution service like Judge0).

---

### Admin — `/api/admin`

Requires **both** `authenticate` and `requireAdmin` middleware. The authenticated user must have `role = 'admin'` in the `users` table.

| Method | Endpoint | Body | Description |
|---|---|---|---|
| `GET` | `/ingest-page` | — | Returns an HTML form UI for ingesting books. |
| `POST` | `/ingest` | `{ r2Key, title, author }` | Trigger the full book ingestion pipeline programmatically. |

---

### Health — `/api/health`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | — | Returns server status and connected service names. |

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-06-14T12:00:00.000Z",
  "services": {
    "database": "Supabase Connected",
    "vectorStore": "Qdrant Connected",
    "ai": "Groq/OpenAI Ready"
  }
}
```

---

## XP & Level System

Level is calculated from XP using the formula:

```
level = floor(sqrt(xp / 50)) + 1
```

| Level | XP Required |
|---|---|
| 1 | 0 |
| 2 | 50 |
| 3 | 200 |
| 4 | 450 |
| 5 | 800 |
| 10 | 4,050 |
| 15 | 10,100 |
| 20 | 19,050 |

### Rank Tiers

| Tier | Level Range | Icon |
|---|---|---|
| Rookie | 1–2 | 🌱 |
| Bronze | 3–4 | 🥉 |
| Silver | 5–6 | 🥈 |
| Gold | 7–9 | 🥇 |
| Platinum | 10–14 | 🏆 |
| Diamond | 15–19 | 💎 |
| Legend | 20+ | 👑 |

### XP Sources

| Action | XP Earned |
|---|---|
| Reading (per page forward) | 5 XP |
| Completing a book | +200 XP bonus |
| Quiz pass (1st quiz today) | 25 XP |
| Quiz pass (2nd quiz today) | 15 XP |
| Quiz pass (3rd quiz today) | 10 XP |
| Quiz pass (4+ today) | 5 XP |

### Streak Bonuses
- 3+ day streak: +20% XP on all additions
- 7+ day streak: +50% XP on all additions

### Badges

| Badge | Condition |
|---|---|
| First Steps 👟 | Earn 10 XP |
| Rookie Reader 📖 | Reach Level 2 |
| Avid Reader 📚 | Reach Level 5 |
| Book Worm 🐛 | Reach Level 10 |
| Master Scholar 🎓 | Reach Level 15 |
| Legend 👑 | Reach Level 20 |
| On Fire 🔥 | 3-day streak |
| Unstoppable ⚡ | 7-day streak |
| Dedicated 💪 | 30-day streak |
| Century Club ⭐ | Earn 1,000 XP |
| XP Master 🌟 | Earn 5,000 XP |

---

## Book Ingestion Pipeline

Books must be ingested before appearing in search or chat. Pipeline steps:

1. Download PDF from Cloudflare R2
2. Extract all text with `pdf-parse`
3. Send first 10,000 characters (table of contents) to Groq to identify chapter titles and start pages
4. Save book and chapters to Supabase
5. Split each chapter into overlapping text chunks (250 words, 40-word overlap)
6. Embed each chunk with `all-MiniLM-L6-v2` and store in Qdrant

### Option A — Browser UI

Visit `http://localhost:4000/api/admin/ingest-page` (must be logged in as admin).

### Option B — CLI

Edit the config at the bottom of `scripts/ingestFromR2.js`:

```js
main({
  r2Key:  'books/my-book.pdf',
  title:  'My Book Title',
  author: 'Author Name'
});
```

Then run:

```bash
node scripts/ingestFromR2.js
```

### Option C — REST API

```bash
curl -X POST http://localhost:4000/api/admin/ingest \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <admin_token>" \
  -d '{ "r2Key": "books/algebra.pdf", "title": "Basic Algebra", "author": "Knapp" }'
```

---

## Qdrant Utilities

Three helper scripts in `qdrant_operations/` for debugging and maintenance.

```bash
# See how many points are stored and preview status
node qdrant_operations/check_qdrant.js

# Delete all points for a specific book (use before re-ingesting)
node qdrant_operations/delete_specific_book.js <book_id>

# Wipe everything from Qdrant (use with caution)
node qdrant_operations/delete_all_books.js
```

---

## Database Schema

Key tables in the Supabase PostgreSQL database:

| Table | Purpose |
|---|---|
| `users` | Extends Supabase Auth — stores XP, level, role, bio, avatar |
| `user_profiles` | Interests, reading level, UI preferences (theme) |
| `books` | Book catalog with genres, tags, difficulty, R2 key |
| `chapters` | Chapter boundaries (page start/end) per book |
| `book_ratings` | Per-user 1–5 star ratings |
| `user_book_progress` | Per-user reading position and completion % |
| `notes` | BlockNote JSON notes — one per user per book |
| `quizzes` | AI-generated MCQ quizzes stored as JSONB |
| `quiz_attempts` | User quiz results with score and answers |
| `learning_paths` | Structured reading plans |
| `learning_path_books` | Books in a path with position and section |
| `user_learning_paths` | User enrollment in learning paths |
| `badges` / `user_badges` | Badge definitions and user awards |
| `streaks` | Daily reading streak per user |
| `bookmarks` | User-saved page positions with notes |
| `daily_quests` | Daily quest state per user |

Row Level Security (RLS) is enabled on all tables — users can only access their own data. Books, chapters, quizzes, and badges are publicly readable.

---

## Contributing

1. Fork the repo and create a branch: `git checkout -b feature/your-feature`
2. Make your changes and test locally
3. Open a pull request with a clear description of what changed and why
4. One reviewer approval required before merging to `main`

### Security reminders

- Never commit `.env`
- `SUPABASE_SERVICE_ROLE_KEY` bypasses all RLS — server-side admin ops only, never expose to client
- The `/api/code/run` endpoint executes arbitrary code — add sandboxing before public deployment
- Admin ingestion routes are protected by `authenticate` + `requireAdmin` middleware
- Qdrant must be reachable before the server starts, otherwise search/chat routes fail on first request
