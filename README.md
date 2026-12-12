# ViralLens

**Chat With Your Documents — AI-powered Retrieval-Augmented Generation (RAG).**

ViralLens allows users to upload PDF documents and ask questions about their content using an AI-powered conversational interface.

## Features

- User registration and authentication
- Secure, user-specific document management
- PDF upload and processing
- Document text extraction and chunking
- Vector embeddings and semantic search
- Retrieval-Augmented Generation (RAG)
- Context-aware document question answering
- Source references and citations
- PostgreSQL with pgvector

## Architecture

```text
virallens/
+-- frontend/          # Next.js + TypeScript + Tailwind CSS
+-- backend/           # Express.js + TypeScript
+-- docs/              # Project documentation
+-- docker-compose.yml
+-- README.md
+-- .env.example
+-- .gitignore
+-- CLAUDE.md
```

## Tech Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS

### Backend
- Node.js
- Express.js
- TypeScript
- Prisma ORM

### Database and AI
- PostgreSQL
- pgvector
- Embedding models
- Large Language Models (LLMs)
- Retrieval-Augmented Generation (RAG)

## Prerequisites

- Node.js (LTS)
- npm
- Docker Desktop
- Git

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/AmmyAstro/virallens.git
cd virallens
```

### 2. Configure environment variables

Create environment files using `.env.example` as a reference.

Configure the frontend and backend environment variables according to their respective applications.

Never commit real credentials or API keys.

### 3. Start PostgreSQL

```bash
docker compose up -d db
```

### 4. Start the backend

```bash
cd backend
npm install
```

Run the database migrations:

```bash
npx prisma migrate deploy
```

Start the backend using the development script defined in its package.json.

### 5. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the frontend URL shown in your terminal.

## Security

- Documents must remain isolated by user.
- Protected API endpoints must validate authentication.
- Never expose secret keys in frontend code.
- Validate uploaded file types and sizes.
- Retrieved document context must be restricted to the authenticated user.
- AI responses should include supporting document sources.

## Documentation

See the `docs/` directory for architecture and development documentation.

## License

This project is developed as part of a technical assessment.



## Engineering Decisions

### OCR as a Fallback

Instead of running OCR on every PDF page, ViralLens first attempts native text extraction.

OCR is triggered only when a page contains insufficient readable text. This avoids unnecessary processing for normal digital PDFs while supporting scanned documents.

### AI-Assisted Development

AI coding tools were used during development and implementation.

Generated code was reviewed and validated rather than accepted blindly. TypeScript compilation, Prisma validation, and manual testing were used to identify implementation issues.

One important engineering consideration was ensuring that OCR-extracted content retained its original page number so that the RAG pipeline could provide meaningful source references.