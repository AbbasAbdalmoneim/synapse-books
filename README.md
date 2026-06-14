# Synapse — Books E-Learning Platform

**Synapse** is an AI-powered e-learning platform for learning interactively from books. It combines a RAG-powered reading assistant, vector semantic search, AI-generated quizzes, rich-text notes, gamified progress tracking, and learning paths — all in a modern, responsive UI.

---

## Repository Structure

This is a monorepo with two independently runnable applications:

```
synapse/
├── backend/    # Node.js/Express API server + AI pipeline
└── frontend/   # React 19 + Vite single-page application
```

---

## Quick Start

Both servers must run simultaneously. Start backend first.

### Step 1 — Backend

```bash
cd backend
npm install
cp .env.example .env   # fill in all API keys
npm run dev            # starts at http://localhost:4000
```

👉 See [backend/README.md](./backend/README.md) for full setup: Supabase schema, Qdrant, Groq, and R2 credentials.

### Step 2 — Frontend

```bash
cd frontend
npm install
# create .env with: VITE_API_URL=http://localhost:4000
npm run dev            # starts at http://localhost:5173
```

👉 See [frontend/README.md](./frontend/README.md) for full setup and page reference.

---

## Architecture

```
Browser (React SPA)
       │
       │  REST API (JWT)
       ▼
Express Server (Node.js)
       │
       ├── Supabase (PostgreSQL)    — users, books, progress, notes, quizzes
       ├── Qdrant (Vector DB)       — semantic search, RAG context, recommendations
       ├── Groq (LLM)               — chat, quiz generation, text cleanup
       ├── all-MiniLM-L6-v2 (local) — embedding model, no API cost
       └── Cloudflare R2 (S3)       — PDF book storage
```

---

## Key Features

| Feature | How it works |
|---|---|
| **Semantic Search** | Query → embed with `all-MiniLM-L6-v2` → cosine similarity in Qdrant → Groq cleans OCR text |
| **AI Chat (RAG)** | Question → embed → top 3 Qdrant passages → Groq answers using book content |
| **AI Quiz Generation** | Chapter text from Qdrant → Groq generates MCQ → cached and shared across users |
| **"For You" Recommendations** | Average vector of user's reading history → Qdrant nearest-neighbor books |
| **XP & Levels** | `level = floor(sqrt(xp / 50)) + 1`. 5 XP/page, +200 on completion, streak bonuses |
| **Book Ingestion** | PDF from R2 → Groq extracts chapters → chunks → embed → store in Qdrant + Supabase |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, Tailwind CSS v4, BlockNote, react-pdf, Lucide |
| Backend | Node.js 18+, Express.js |
| Database | Supabase (PostgreSQL) with Row Level Security |
| Vector DB | Qdrant |
| LLM | Groq — `llama-3.3-70b-versatile` / `llama-3.1-8b-instant` |
| Embeddings | `all-MiniLM-L6-v2` (local, ~90 MB, cached on first run) |
| Storage | Cloudflare R2 (S3-compatible) |
| Auth | Supabase Auth — JWT tokens stored in `localStorage` |

---

## Prerequisites

- Node.js v18+
- Python 3 + `pdfplumber` (for PDF ingestion): `pip install pdfplumber`
- Java JDK + `g++` (optional — only needed for the in-browser code runner to support Java/C++)
- Accounts with: [Supabase](https://supabase.com), [Qdrant Cloud](https://qdrant.tech), [Groq](https://console.groq.com), [Cloudflare R2](https://dash.cloudflare.com)
