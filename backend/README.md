# Synapse — E-Learning Platform Backend

A Node.js/Express backend for an intelligent e-learning platform where users learn from books. Features AI-powered semantic search, a RAG-based reading assistant, and a book ingestion pipeline powered by Groq and ChromaDB.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Book Ingestion Pipeline](#book-ingestion-pipeline)
- [ChromaDB Utilities](#chromadb-utilities)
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
     ├── /api/auth    → Supabase Auth (JWT signup/login)
     ├── /api/books   → Book catalog + reading progress
     ├── /api/search  → Semantic search via ChromaDB + AI refinement
     ├── /api/chat    → RAG chatbot (ChromaDB context + Groq LLM)
     └── /api/admin   → Book ingestion trigger (UI + REST)

Shared Services
     ├── Supabase (PostgreSQL) — relational data: users, books, chapters, progress
     ├── ChromaDB              — vector embeddings for semantic search & RAG
     ├── Groq (Llama 3.3 70B)  — LLM for chat responses, search refinement, chapter detection
     └── all-MiniLM-L6-v2      — local embedding model (no API cost)
```

### How the two AI features work

**Semantic Search** — the user's query is converted into a 384-dimensional vector using `all-MiniLM-L6-v2`. ChromaDB finds the closest matching book chunks by cosine similarity. Groq then cleans up the extracted PDF text (fixing spacing artifacts) before returning results.

**AI Chat (RAG)** — when a user asks a question, it is embedded and the top 3 most relevant book passages are retrieved from ChromaDB. These passages are injected into a Groq prompt as context, so the model answers using actual book content rather than general knowledge. Responds in the same language as the user (Arabic or English).

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 18+ |
| Framework | Express.js |
| Relational DB | Supabase (PostgreSQL) |
| Vector DB | ChromaDB |
| LLM | Groq — `llama-3.3-70b-versatile` |
| Embeddings | `all-MiniLM-L6-v2` via `@xenova/transformers` (runs locally) |
| Object Storage | Cloudflare R2 (S3-compatible) |
| Auth | Supabase Auth (JWT) |

---

## Project Structure

```
backend/
│
├── server.js                      # Entry point — Express app, middleware, routes
│
├── lib/
│   ├── ai.js                      # Groq client — chat() wrapper returning JSON
│   ├── chroma.js                  # ChromaDB client + collection helpers
│   ├── embeddings.js              # all-MiniLM-L6-v2 embed() + chunkText()
│   ├── ingestor.js                # Core ingestion logic (used by admin route)
│   └── supabase.js                # Supabase clients (anon + service role admin)
│
├── middleware/
│   └── authenticate.js            # JWT verification middleware for protected routes
│
├── routes/
│   ├── admin.js                   # GET /api/admin/ingest-page, POST /api/admin/ingest
│   ├── auth.js                    # POST /signup /login /logout, GET /me
│   ├── books.js                   # GET /api/books, /recommended, /:id
│   ├── chat.js                    # POST /api/chat
│   └── search.js                  # GET /api/search?q=
│
├── scripts/
│   ├── ingestFromR2.js            # CLI script — ingest a book directly from the terminal
│   └── increment_xp_function.sql  # Supabase SQL function for atomic XP updates
│
├── chroma_operations/
│   ├── check_chroma.js            # Inspect what's stored in ChromaDB
│   ├── delete_all_books.js        # Wipe all vectors from the collection
│   └── delete_specific_book.js    # Delete all vectors for one book_id
│
├── .env.example                   # Template for environment variables
└── package.json
```

---

## Prerequisites

Install these before starting:

- [Node.js](https://nodejs.org) v18 or higher
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) — for running ChromaDB locally
- Python 3 with `pdfplumber` — for the ingestion pipeline
  ```bash
  pip install pdfplumber
  ```
- A [Supabase](https://supabase.com) project (free tier is fine)
- A [Groq](https://console.groq.com) API key (free)
- A [Cloudflare R2](https://dash.cloudflare.com) bucket with your book PDFs

---

## Getting Started

### 1. Clone and install

```bash
git clone https://github.com/your-org/synapse-backend.git
cd synapse-backend/backend
npm install
```

### 2. Set up Supabase

1. Create a free project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor → New Query**
3. Run `elearning_schema.sql` to create all tables, enums, indexes, RLS policies, and triggers
4. Then run `scripts/increment_xp_function.sql` to create the XP helper function
5. Go to **Settings → API** and copy your Project URL and keys

### 3. Start ChromaDB

```bash
docker run -d -p 8000:8000 chromadb/chroma
```

Verify it's running: open `http://localhost:8000/api/v1/heartbeat` in your browser.

### 4. Configure environment variables

```bash
cp .env.example .env
# Open .env and fill in all values
```

### 5. Run the server

```bash
npm run dev       # development (auto-restarts on file changes)
npm start         # production
```

The server starts at `http://localhost:4000`. Visit it in your browser to see the Synapse welcome page.

---

## Environment Variables

Create a `.env` file by copying `.env.example`. All variables are required unless marked optional.

```env
# Server
PORT=4000
FRONTEND_URL=http://localhost:3000

# Supabase — found in: Supabase Dashboard → Settings → API
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key   # keep this secret — server only

# Groq — get your key at: console.groq.com (free)
GROQ_API_KEY=gsk_your-groq-key

# ChromaDB
CHROMA_URL=http://localhost:8000

# Cloudflare R2 — found in: Cloudflare Dashboard → R2 → Manage R2 API Tokens
R2_ACCOUNT_ID=your-cloudflare-account-id
R2_ACCESS_KEY_ID=your-r2-access-key-id
R2_SECRET_ACCESS_KEY=your-r2-secret-key
R2_BUCKET_NAME=your-bucket-name
```

> **Note:** The embedding model (`all-MiniLM-L6-v2`) runs locally — no API key needed. It downloads ~90 MB on first server start and caches automatically.

---

## API Reference

All routes except `/api/auth/signup` and `/api/auth/login` require a JWT token:
```
Authorization: Bearer <access_token>
```

### Auth — `/api/auth`

| Method | Endpoint | Body | Description |
|---|---|---|---|
| `POST` | `/signup` | `{ email, password, display_name }` | Create a new account |
| `POST` | `/login` | `{ email, password }` | Login — returns `session.access_token` |
| `POST` | `/logout` | — | Invalidate current session |
| `GET` | `/me` | — | Current user with profile and streak data |

**Login response — save the token:**
```json
{
  "session": { "access_token": "eyJ..." },
  "user": { "id": "uuid", "email": "..." }
}
```

---

### Books — `/api/books`

| Method | Endpoint | Query Params | Description |
|---|---|---|---|
| `GET` | `/` | `?difficulty=beginner&genre=science&limit=20&offset=0` | List all books with optional filters |
| `GET` | `/recommended` | — | Books matched to the user's reading level and interests |
| `GET` | `/:id` | — | Single book with chapters and user's reading progress |

---

### Search — `/api/search`

| Method | Endpoint | Query Params | Description |
|---|---|---|---|
| `GET` | `/` | `?q=linear+algebra&limit=3` | Semantic search across all ingested books |

**How it works:** embeds the query → finds closest chunks in ChromaDB → uses Groq to clean extracted text → returns results with book title, author, chapter, page, and relevance score.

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

| Method | Endpoint | Body | Description |
|---|---|---|---|
| `POST` | `/` | `{ message }` | Ask a question — answered using book content |

The chatbot responds in the same language as the question (Arabic or English).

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

### Admin — `/api/admin`

| Method | Endpoint | Body | Description |
|---|---|---|---|
| `GET` | `/ingest-page` | — | Opens a browser UI form for ingesting books |
| `POST` | `/ingest` | `{ r2Key, title, author }` | Trigger book ingestion programmatically |

> The admin routes are not auth-protected. Restrict access in production by adding the `authenticate` middleware or placing these routes behind a private network.

---

## Book Ingestion Pipeline

Books must be ingested before they appear in search or chat. Ingestion:
1. Downloads the PDF from Cloudflare R2
2. Extracts all text with `pdf-parse`
3. Sends the first 10,000 characters (the table of contents) to Groq to identify chapter titles and start pages
4. Saves the book and chapters to Supabase
5. Splits each chapter into overlapping text chunks (250 words, 40-word overlap)
6. Embeds each chunk with `all-MiniLM-L6-v2` and stores in ChromaDB

### Option A — Browser UI

Visit `http://localhost:4000/api/admin/ingest-page` and fill in the form.

### Option B — CLI script

Edit the config at the bottom of `scripts/ingestFromR2.js`:

```js
main({
  r2Key:  'books/my-book.pdf',   // path inside your R2 bucket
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
  -d '{ "r2Key": "books/algebra.pdf", "title": "Basic Algebra", "author": "Knapp" }'
```

---

## ChromaDB Utilities

Three helper scripts in `chroma_operations/` for debugging and maintenance.

```bash
# See how many chunks are stored and preview a few
node chroma_operations/check_chroma.js

# Delete all vectors for a specific book (use before re-ingesting)
# Edit the script first and set the bookId
node chroma_operations/delete_specific_book.js

# Wipe everything from ChromaDB (use with caution)
node chroma_operations/delete_all_books.js
```

---

## Database Schema

The full schema is in `elearning_schema.sql`. Key tables:

| Table | Purpose |
|---|---|
| `users` | Extends Supabase Auth — stores XP and level |
| `user_profiles` | Interests, reading level, UI preferences |
| `books` | Book catalog with genres, tags, difficulty |
| `chapters` | Chapter boundaries (page start/end) per book |
| `user_book_progress` | Per-user reading position and completion |
| `chat_sessions` | Chat sessions scoped to a book/chapter |
| `chat_messages` | Individual messages with AI citations |
| `quizzes` | AI-generated quizzes stored as JSONB |
| `quiz_attempts` | User quiz results |
| `learning_paths` | AI-generated ordered reading plans |
| `badges` / `user_badges` | Gamification badge definitions and awards |
| `streaks` | Daily reading streak per user |
| `bookmarks` | User-saved page positions with notes |

Row Level Security (RLS) is enabled on all tables — users can only access their own data. Books, chapters, quizzes, and badges are publicly readable.

---

## Contributing

1. Fork the repo and create a branch: `git checkout -b feature/your-feature`
2. Make your changes and test locally
3. Open a pull request with a clear description of what you changed and why
4. One reviewer approval is required before merging to `main`

### Things to keep in mind

- Never commit `.env` — it's in `.gitignore`
- `SUPABASE_SERVICE_ROLE_KEY` bypasses all RLS — only use it in server-side admin operations, never expose it to the client
- The admin ingestion routes have no auth — add the `authenticate` middleware before deploying to production
- ChromaDB must be running before starting the server, otherwise embedding/search routes will fail on first request
