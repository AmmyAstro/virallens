# ViralLens Documentation

This directory contains technical documentation for the ViralLens application.

## Suggested Documentation

- architecture.md - System architecture and component interactions.
- authentication.md - Authentication and authorization flow.
- database.md - Database schema and relationships.
- document-processing.md - PDF extraction, chunking and embedding pipeline.
- rag-pipeline.md - Retrieval, context construction and answer generation.
- api.md - Backend API documentation.
- deployment.md - Deployment and infrastructure instructions.

## Architecture Overview

ViralLens follows a client-server architecture.

1. The Next.js frontend handles user interaction and document management.
2. The Express backend provides authentication and document APIs.
3. PostgreSQL stores application data.
4. pgvector stores and searches document embeddings.
5. The RAG pipeline retrieves relevant document chunks to generate grounded answers.

## Documentation Guidelines

- Keep documentation synchronized with implementation.
- Document API request and response formats.
- Explain database relationships and ownership constraints.
- Never include credentials, secrets or private user data.
