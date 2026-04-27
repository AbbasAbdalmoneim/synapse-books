# E-Learning Platform — Backend

Express.js backend with Supabase, ChromaDB, and OpenAI.

---

## What this backend does

| Feature | How it works |
|---|---|
| **Auth** | Supabase handles signup/login. We just verify the token. |
| **Book listing** | Reads from Supabase `books` table with filters. |
| **Semantic search** | Embeds the query → finds similar chunks in ChromaDB → returns ranked books. |
| **AI chat** | Embeds the question → retrieves relevant book passages → asks GPT to answer using only those passages. |
| **Progress tracking** | Saves current page to Supabase, computes completion %, awards XP. |
| **Streaks** | Updated on every reading/chat activity. |

---

## Folder structure

```
elearning-backend/
├── server.js                  ← Entry point. Starts the server.
├── .env.example               ← Copy this to .env and fill in your keys.
├── package.json
│
├── lib/                       ← Shared clients (used across multiple routes)
│   ├── supabase.js            ← Supabase client (normal + admin)
│   ├── openai.js              ← OpenAI client
│   ├── chroma.js              ← ChromaDB client + collection helpers
│   └── embeddings.js          ← embed() and chunkText() helpers
│
├── middleware/
│   └── authenticate.js        ← JWT verification. Protects routes.
│
├── routes/
│   ├── auth.js                ← /api/auth/signup, login, logout, me
│   ├── books.js               ← /api/books (list, recommended, single)
│   ├── search.js              ← /api/search?q=...
│   ├── chat.js                ← /api/chat/session + /api/chat/message
│   └── progress.js            ← /api/progress/update
│
└── scripts/
    ├── ingestBook.js          ← Run once per book to load it into ChromaDB
    └── increment_xp_function.sql ← Run in Supabase SQL Editor
```

---

## Setup (step by step)

### Prerequisites
Install these before starting:
- [Node.js](https://nodejs.org) (v18 or higher)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) — used to run ChromaDB locally

---

### Step 1 — Clone and install dependencies

```bash
cd elearning-backend
npm install
```

---

### Step 2 — Set up Supabase

1. Go to [supabase.com](https://supabase.com) and create a free project.
2. Go to **SQL Editor** → **New Query**.
3. Paste and run `elearning_schema.sql` (the schema file from earlier).
4. Then paste and run `scripts/increment_xp_function.sql`.
5. Go to **Settings → API** and copy:
   - `Project URL` → this is your `SUPABASE_URL`
   - `anon public` key → `SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`

---

### Step 3 — Set up OpenAI

1. Go to [platform.openai.com](https://platform.openai.com) and create an API key.
2. Copy it as `OPENAI_API_KEY`.

---

### Step 4 — Run ChromaDB locally with Docker

ChromaDB is the vector database. Run it with one command:

```bash
docker run -d -p 8000:8000 chromadb/chroma
```

This starts ChromaDB at `http://localhost:8000`.
To verify it's running: open `http://localhost:8000/api/v1/heartbeat` in your browser.

---

### Step 5 — Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in all the values you collected above.

---

### Step 6 — Start the server

```bash
npm run dev
```

You should see: `Server running on http://localhost:4000`

Test it: `http://localhost:4000/api/health` should return `{ "status": "ok" }`.

---

### Step 7 — Ingest your first book

Before search and chat will work, you need to load book content into ChromaDB.

1. Open `scripts/ingestBook.js`
2. Replace `'your-book-uuid-here'` with a real UUID from your `books` table
3. Replace `'your-chapter-uuid-here'` with a chapter UUID from your `chapters` table
4. Replace the `text` field with the actual book text (read from a file, or paste it)
5. Run it:

```bash
cd scripts
node ingestBook.js
```

---

## API Reference

### Auth
| Method | Endpoint | Body | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | `{ email, password, display_name }` | Create account |
| POST | `/api/auth/login` | `{ email, password }` | Login, returns token |
| POST | `/api/auth/logout` | — | Logout |
| GET | `/api/auth/me` | — | Get current user |

### Books
| Method | Endpoint | Params | Description |
|---|---|---|---|
| GET | `/api/books` | `?difficulty=beginner&genre=science` | List all books |
| GET | `/api/books/recommended` | — | Books matching user's level/interests |
| GET | `/api/books/:id` | — | Single book + chapters + progress |

### Search
| Method | Endpoint | Params | Description |
|---|---|---|---|
| GET | `/api/search` | `?q=human+psychology` | Semantic book search |

### Chat
| Method | Endpoint | Body | Description |
|---|---|---|---|
| POST | `/api/chat/session` | `{ book_id, chapter_id, page_context }` | Start chat session |
| POST | `/api/chat/message` | `{ session_id, message }` | Send message, get AI reply |
| GET | `/api/chat/session/:id/messages` | — | Load chat history |

### Progress
| Method | Endpoint | Body | Description |
|---|---|---|---|
| POST | `/api/progress/update` | `{ book_id, current_page }` | Update reading position |
| GET | `/api/progress` | — | All books user has started |

---

## How to send authenticated requests

After login, you get an `access_token`. Include it in every subsequent request:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5...
```

In your frontend (JavaScript):
```javascript
const response = await fetch('http://localhost:4000/api/books', {
  headers: {
    'Authorization': `Bearer ${session.access_token}`,
    'Content-Type': 'application/json',
  }
});
```
