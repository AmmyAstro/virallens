# ViralLens - AI Coding Instructions

## Project Overview

ViralLens is a document question-answering application built using Retrieval-Augmented Generation (RAG).

Users can upload PDF documents and ask questions about their content.

## Repository Structure

- frontend/: Next.js, React, TypeScript and Tailwind CSS.
- backend/: Express.js, TypeScript and Prisma.
- docs/: Architecture and project documentation.
- docker-compose.yml: Local PostgreSQL infrastructure.

## Development Rules

### General
- Use TypeScript throughout the application.
- Follow the existing project architecture.
- Prefer reusable, maintainable components and services.
- Avoid unnecessary dependencies.
- Do not introduce breaking changes without checking existing code.

### Frontend
- Use functional React components.
- Follow existing Next.js routing conventions.
- Keep API calls inside the existing API/service layer.
- Handle loading, error and empty states.
- Use strict TypeScript types.
- Never expose private environment variables to the browser.

### Backend
- Follow the existing routes/controllers/services structure.
- Validate request input.
- Use centralized error handling.
- Keep business logic out of route handlers.
- Use Prisma for database access.
- Protect private endpoints with authentication middleware.

### Authentication and Authorization
- Never trust user IDs supplied by the client.
- Derive authenticated user identity from verified server-side authentication.
- Enforce user-level document ownership on every document operation.
- Never allow users to retrieve another user's document chunks or embeddings.

### RAG Pipeline
- Extract text from uploaded PDFs.
- Split text into meaningful chunks.
- Generate embeddings for document chunks.
- Store embeddings using PostgreSQL and pgvector.
- Retrieve relevant chunks using semantic similarity.
- Generate answers using retrieved context.
- Return document sources and page references.
- Never fabricate citations or document content.

### Database
- Use Prisma migrations for schema changes.
- Do not modify production data manually.
- Keep database changes backward compatible where practical.

### Security
- Never commit .env files, passwords, API keys or tokens.
- Validate uploaded files and enforce size limits.
- Sanitize and validate external input.
- Keep CORS configuration environment-driven.

## Before Completing Changes

1. Review the existing implementation.
2. Check TypeScript compilation.
3. Validate Prisma schema when database changes are made.
4. Test affected API endpoints.
5. Check frontend and backend integration.
6. Summarize files changed and any remaining issues.

## Important

Do not replace working authentication, document processing, retrieval or database implementations with mock data unless explicitly requested.
