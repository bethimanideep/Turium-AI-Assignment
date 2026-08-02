# Turium AI | Knowledge Base & RAG Intelligence Assistant

Production-ready RAG Ingestion & Query Assistant built for the Turium AI Interview Assignment. Supports vector similarity search over text notes and server-fetched web URLs with strict similarity thresholds, citation deduplication, and a pure white Apple-inspired user interface.

---

## 🌟 Key Features

- **Multi-Source Ingestion (`POST /ingest`)**:
  - **Plain Text Notes**: Ingest raw text notes with title and custom tags.
  - **Web Page URLs**: Server-side fetching of web content using multi-strategy extraction (`main`/`article` semantic tags, fallback body text, and Open Graph meta-tags for JavaScript SPAs).
- **Semantic Text Chunking**: Splits document text into ~500-token windows with 10% overlap for optimal vector embedding representation.
- **High-Dimension Embeddings & Vector Search**:
  - Google GenAI `gemini-embedding-001` (3072 dimensions).
  - Persistent **ChromaDB** vector storage.
- **Strict Relevance Safeguard**:
  - **Max Cosine Distance Threshold (`0.30` distance / `0.85` similarity cutoff)** prevents hallucinations and false matches for out-of-domain queries.
  - Returns `0 citations` and admits no relevant context found when searching for non-existent topics.
- **Citation Deduplication**: Deduplicates citations by source document ID, keeping only the single highest-scoring chunk per document.
- **LLM Grounded Synthesis (`POST /query`)**: Synthesizes accurate answers grounded strictly in retrieved context using Groq LLM (`llama-3.3-70b-versatile`).
- **Pure White Apple-Inspired UI**:
  - Built with Vite, React, TypeScript, and Tailwind CSS.
  - Ultra-clean `#ffffff` aesthetic, SF Pro / Inter typography, backdrop blur header, interactive filter tabs, citation match percentage badges, and chunk inspection modals.

---

## 🛠️ Technology Stack

| Layer | Tech Stack |
|---|---|
| **Backend** | Python 3.10+, FastAPI, Uvicorn, Async Client |
| **Vector DB** | ChromaDB (Persistent Disk Storage) |
| **Embeddings** | Google GenAI (`gemini-embedding-001`, 3072 dims) |
| **LLM Inference** | Groq API (`llama-3.3-70b-versatile`) |
| **Frontend** | Vite, React 18, TypeScript, Tailwind CSS, Lucide Icons |

---

## 📁 Repository Structure

```
Turium-AI-Assignment/
├── Backend/                 # FastAPI RAG Backend Service
│   ├── main.py              # Application entrypoint & CORS setup
│   ├── db.py                # ChromaDB persistent collections
│   ├── schemas.py           # Pydantic data schemas
│   ├── routers/
│   │   ├── ingest.py        # POST /ingest endpoint
│   │   ├── items.py         # GET /items, GET /items/{id}, DELETE /items/{id}
│   │   └── query.py         # POST /query endpoint
│   ├── services/
│   │   ├── chunker.py       # Semantic text chunking engine
│   │   ├── embeddings.py    # Google GenAI 3072-dim embeddings
│   │   ├── rag.py           # RAG retrieval & Groq LLM synthesis engine
│   │   └── scraper.py       # Server-side web scraper with JS meta fallback
│   └── requirements.txt
├── Frontend/                # Vite React Production UI
│   ├── src/
│   │   ├── components/      # Navbar, AskInterface, AnswerDisplay, ItemList, Modals
│   │   ├── context/         # KnowledgeContext API state manager
│   │   └── index.css        # Apple White design system & typography
│   └── package.json
└── Turium_AI_Interview_Assignment.pdf
```

---

## 🚀 Getting Started

### 1. Backend Setup

```bash
cd Backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file with your API keys
cat <<EOT > .env
GOOGLE_API_KEY=your_google_api_key
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile
EOT

# Start FastAPI server
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

FastAPI will be live at `http://localhost:8000`. Swagger API docs available at `http://localhost:8000/docs`.

---

### 2. Frontend Setup

```bash
cd "../Frontend"

# Install Node dependencies
npm install

# Start Vite development server
npm run dev
```

The Apple White Web App will be live at `http://localhost:5173`.

---

## 🧪 API Endpoints & Usage Examples

### 1. Ingest Plain Text Note (`POST /ingest`)
```bash
curl -X POST http://localhost:8000/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "source_type": "note",
    "title": "RAG Chunking & Vector Architecture",
    "content": "When building production RAG systems, combining semantic splitting with fixed token size (512 tokens with 10% overlap) prevents context fragmentation.",
    "tags": ["RAG", "Architecture"]
  }'
```

### 2. Ingest Web URL (`POST /ingest`)
```bash
curl -X POST http://localhost:8000/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "source_type": "url",
    "content": "https://docs.python.org/3/library/asyncio.html",
    "title": "Python Asyncio Docs"
  }'
```

### 3. Query RAG Assistant (`POST /query`)
```bash
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -d '{
    "query": "How should I structure chunking for production RAG?"
  }'
```

---

## 📜 Submission Details

- **Assignment Document**: `Turium_AI_Interview_Assignment.pdf`
- **Repository**: [DocBot-AI-Chat](https://github.com/bethimanideep/DocBot-AI-Chat)
