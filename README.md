# Turium AI | Knowledge Base & RAG Intelligence Assistant

Production-ready RAG Ingestion & Query Assistant built for the **Turium AI Interview Assignment**. Supports high-precision hybrid semantic + keyword vector search over text notes and server-fetched web URLs, with strict similarity thresholds, citation deduplication, and a dark obsidian UI with a Google Gemini rotating gradient border.

🔗 **Live Demo**: [https://turium-ai-assignment.vercel.app](https://turium-ai-assignment.vercel.app)
📦 **GitHub**: [https://github.com/bethimanideep/Turium-AI-Assignment](https://github.com/bethimanideep/Turium-AI-Assignment)

---

## 🌟 Key Features

- **Multi-Source Ingestion (`POST /ingest`)**:
  - **Plain Text Notes**: Ingest raw text with title and custom comma-separated tags.
  - **Web Page URLs**: Server-side fetching using multi-strategy extraction — semantic selectors (`main`, `article`), body text fallback, and Open Graph meta-tags for JavaScript SPAs.
- **Semantic Text Chunking**: Splits content into ~450-token sentence-aware windows with ~50-token overlap.
- **High-Dimension Embeddings & Vector Search**:
  - Google GenAI `gemini-embedding-001` (**3072 dimensions**).
  - Persistent **ChromaDB** vector storage with cosine similarity.
- **Hybrid RAG Retrieval**:
  - **Vector similarity search** (ChromaDB) with strict cosine distance threshold.
  - **Keyword-match fallback** across items collection for exact term hits (e.g. brand names, company names, short queries).
  - Unrelated chunks are **strictly rejected** (distance > 0.28 without keyword overlap).
- **Citation Deduplication**: Keeps only the single highest-scoring chunk per source document.
- **LLM Grounded Synthesis (`POST /query`)**: Accurate answers using Groq `llama-3.3-70b-versatile`, grounded strictly in retrieved context.
- **Dark Obsidian UI** (Vite + React + TypeScript + Tailwind CSS):
  - Google Gemini rotating gradient border animation on input.
  - Page layout: **Ask RAG** → **Saved Knowledge Base** → **Query History**.
  - Item detail modal with Raw Content & Chunk Inspector tabs.
  - Mobile-responsive across all screen sizes.
- **Startup Index Sync**: Automatically chunks and re-embeds any existing items that were saved without vector chunks.

---

## 🛠️ Technology Stack

| Layer | Tech |
|---|---|
| **Backend** | Python 3.10+, FastAPI, Uvicorn |
| **Vector DB** | ChromaDB (Persistent Disk Storage) |
| **Embeddings** | Google GenAI `gemini-embedding-001` (3072-dim) |
| **LLM Inference** | Groq API (`llama-3.3-70b-versatile`) |
| **Frontend** | Vite, React 18, TypeScript, Tailwind CSS, Lucide Icons |
| **Deployment** | Vercel (Frontend) |

---

## 📁 Repository Structure

```
Turium-AI-Assignment/
├── Backend/                    # FastAPI RAG Backend
│   ├── main.py                 # App entrypoint, CORS, startup sync
│   ├── config.py               # Environment variable loader
│   ├── db.py                   # ChromaDB persistent collections
│   ├── schemas.py              # Pydantic data models
│   ├── .env.example            # Environment variables template
│   ├── requirements.txt
│   ├── routers/
│   │   ├── ingest.py           # POST /ingest
│   │   ├── items.py            # GET /items, GET /items/{id}, DELETE /items/{id}
│   │   └── query.py            # POST /query
│   └── services/
│       ├── chunker.py          # Sentence-aware text chunking
│       ├── embeddings.py       # Google GenAI 3072-dim embeddings
│       ├── rag.py              # Hybrid RAG pipeline + Groq synthesis
│       └── scraper.py          # Server-side web scraper + JS meta fallback
├── Frontend/                   # Vite React Production UI
│   ├── vercel.json             # Vercel SPA routing config
│   ├── src/
│   │   ├── App.tsx             # Root layout (RAG → Knowledge Base → History)
│   │   ├── components/         # Navbar, AskInterface, AnswerDisplay,
│   │   │                       # ItemList, ItemCard, ItemDetailModal,
│   │   │                       # IngestModal, QueryHistory, ToastContainer
│   │   ├── context/            # KnowledgeContext — global state & API calls
│   │   ├── services/           # api.ts — Axios API service layer
│   │   ├── types/              # TypeScript types
│   │   └── index.css           # Dark design system, Gemini border animation
│   └── package.json
└── Turium_AI_Interview_Assignment.pdf
```

---

## 🚀 Getting Started

### Prerequisites

- **Python 3.10+**
- **Node.js 18+**
- **Google Cloud API Key** — for Gemini embeddings ([Get one here](https://aistudio.google.com/apikey))
- **Groq API Key** — for LLaMA-3.3 inference ([Get one here](https://console.groq.com/keys))

---

### 1. Backend Setup

```bash
cd Backend

# Create and activate virtual environment
python3 -m venv venv
source venv/bin/activate       # macOS / Linux
# OR: venv\Scripts\activate    # Windows

# Install dependencies
pip install -r requirements.txt
```

**Create a `.env` file** in the `Backend/` directory:

```env
GOOGLE_API_KEY=your_google_gemini_api_key_here
LLM_PROVIDER=gemini
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile
```

> ⚠️ **Never commit your `.env` file.** It is already listed in `.gitignore`.

**Start the FastAPI server:**

```bash
# From inside the Backend/ directory
venv/bin/uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

- API running at: **http://localhost:8000**
- Swagger docs: **http://localhost:8000/docs**
- ReDoc: **http://localhost:8000/redoc**

---

### 2. Frontend Setup

```bash
cd Frontend

# Install dependencies
npm install

# Start Vite dev server
npm run dev
```

The app will be live at **http://localhost:5173**.

> The frontend expects the backend at `http://localhost:8000`. Update `Frontend/src/services/api.ts` if deploying to a different host.

---

## 🧪 API Endpoints & Usage

### `POST /ingest` — Ingest a Text Note

```bash
curl -X POST http://localhost:8000/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "source_type": "note",
    "title": "RAG Chunking & Vector Architecture",
    "content": "When building production RAG systems, combining semantic splitting with fixed token size (512 tokens with 10% overlap) prevents context fragmentation.",
    "tags": ["RAG", "Architecture", "Vectors"]
  }'
```

### `POST /ingest` — Ingest a Web Page URL

```bash
curl -X POST http://localhost:8000/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "source_type": "url",
    "content": "https://docs.python.org/3/library/asyncio.html",
    "title": "Python Asyncio Docs",
    "tags": ["Python", "Async"]
  }'
```

### `POST /query` — Ask the RAG Assistant

```bash
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -d '{
    "query": "How should I structure chunking for production RAG?"
  }'
```

**Response includes:**
- `answer` — LLM-synthesized grounded response
- `citations` — Array of matched source chunks with `item_title`, `snippet`, `score`, `source_type`
- `thinking_time_ms` — Total pipeline latency

### `GET /items` — List All Ingested Items

```bash
curl http://localhost:8000/items
# Filter by type:
curl "http://localhost:8000/items?source_type=url"
curl "http://localhost:8000/items?source_type=note"
```

### `DELETE /items/{item_id}` — Remove an Item

```bash
curl -X DELETE http://localhost:8000/items/item-abc12345
```

---

## ⚙️ Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| `GOOGLE_API_KEY` | ✅ Yes | Google Gemini API key for `gemini-embedding-001` embeddings |
| `GROQ_API_KEY` | ✅ Yes | Groq API key for LLaMA-3.3-70b inference |
| `GROQ_MODEL` | Optional | Groq model name (default: `llama-3.3-70b-versatile`) |
| `LLM_PROVIDER` | Optional | LLM provider identifier (default: `gemini`) |
| `CHUNK_SIZE` | Optional | Sentence-aware character window per chunk (default: `450`, max: `8000`) |
| `CHUNK_OVERLAP` | Optional | Overlapping character boundary between adjacent chunks (default: `50`) |
| `CHROMA_PERSIST_DIR` | Optional | ChromaDB storage path (default: `./chroma_db`) |

---

## 📜 Submission Details

- **Assignment Document**: `Turium_AI_Interview_Assignment.pdf`
- **Live Frontend**: [https://turium-ai-assignment.vercel.app](https://turium-ai-assignment.vercel.app)
- **GitHub Repository**: [https://github.com/bethimanideep/Turium-AI-Assignment](https://github.com/bethimanideep/Turium-AI-Assignment)
