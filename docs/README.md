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

## Document Processing and OCR

ViralLens is designed to work with both regular digital PDFs and scanned PDF documents.

Not every PDF contains selectable text. Some documents are scanned pages saved as images, which means traditional text extraction cannot read their contents directly.

To handle this, ViralLens uses a two-step text extraction process:

1. **Digital Text Extraction:** PDF.js first attempts to extract readable text directly from each PDF page.
2. **OCR Fallback:** If a page contains little or no readable text, Tesseract.js is used to recognize text from the rendered page image.

Once the text is extracted, it follows the same processing pipeline as regular PDF content:

- Text is cleaned and normalized.
- Content is divided into overlapping chunks.
- Chunks are converted into embeddings.
- Embeddings are stored in PostgreSQL using pgvector.
- Relevant chunks are retrieved when a user asks a question.
- The AI generates an answer using the retrieved context and provides source references.

### Why OCR?

OCR makes scanned documents searchable and usable in the same question-answering workflow as digitally generated PDFs. Without OCR, scanned pages could otherwise produce empty or incomplete text extraction results.

### Current Limitations

- OCR currently supports English language recognition.
- Recognition accuracy depends on scan quality, image resolution, handwriting, and document clarity.
- Complex tables and multi-column layouts may not preserve their original structure perfectly.
- OCR output can contain recognition errors, so answers should be evaluated against the cited source pages.




# Document Processing Pipeline

## Overview

ViralLens converts uploaded PDF documents into searchable content that can be used by its Retrieval-Augmented Generation (RAG) pipeline.

The processing pipeline supports both digitally generated PDFs and scanned PDFs.

## How Text Extraction Works

### 1. PDF Upload

A user uploads a PDF document. The backend validates the file and stores it before processing.

### 2. Digital Text Extraction

PDF.js reads the PDF page by page and attempts to extract embedded text.

This is the preferred approach because digitally generated PDFs already contain machine-readable text.

### 3. OCR Fallback

Some PDFs contain scanned images instead of embedded text.

When a page contains fewer than the configured minimum amount of readable text, the backend renders that page into an image and passes it to Tesseract.js.

Tesseract.js recognizes English text from the rendered image.

OCR is initialized only when needed and the worker is terminated after processing.

### 4. Text Chunking

Extracted page text is passed to the existing chunking pipeline.

The current configuration uses:

- Chunk size: 800 tokens
- Chunk overlap: 120 tokens

Overlap helps preserve context between adjacent chunks.

### 5. Embedding Generation

Each chunk is converted into a vector embedding using the configured embedding provider.

### 6. Vector Storage

Chunk content, page information, and embeddings are stored in PostgreSQL with pgvector.

### 7. Retrieval and Answer Generation

When a user asks a question:

1. The question is converted into an embedding.
2. Relevant document chunks are retrieved.
3. Retrieved context is provided to the language model.
4. The answer includes references to the relevant document pages.

## Design Decision

Digital text extraction is attempted before OCR because it is generally faster and avoids unnecessary image rendering and recognition work.

OCR is used as a fallback rather than processing every page through an OCR engine.

This keeps processing efficient while allowing scanned PDFs to participate in the same RAG workflow.

## Limitations and Trade-offs

- Current OCR language: English.
- Poor-quality scans can reduce recognition accuracy.
- Handwritten content may not be recognized reliably.
- Complex tables may lose their original row and column relationships.
- OCR improves text accessibility but does not guarantee perfect document understanding.