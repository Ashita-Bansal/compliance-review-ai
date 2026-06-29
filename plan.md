# Compliance & Document Review Platform

## Project Summary

An AI-powered compliance and document review platform that uses RAG, vector search, and LLMs to analyze contracts, policies, and regulatory documents. The platform enables automated risk detection, compliance validation, source-attributed recommendations, and explainable audit-ready outputs.

## Docker-First Development Rule

All application services and dependencies must run through Docker. Developers should not need to install PostgreSQL, Redis, the vector database, or Python packages directly on the host machine. The host machine should only need Docker, Docker Compose, and a valid `.env` file.

The project should be started, tested, migrated, and stopped using Docker Compose commands.

## Tech Stack

- Python
- FastAPI
- PostgreSQL
- Redis
- Vector database
- OpenAI
- Docker
- Docker Compose

## Resume Description

**Compliance & Document Review Platform | Python, FastAPI, PostgreSQL, Redis, Vector DB, OpenAI, Docker**

- Engineered an AI-powered compliance review platform using RAG, vector search, and LLMs to analyze contracts, policies, and regulatory documents, enabling automated risk detection and compliance recommendations.
- Implemented ingestion, indexing, and semantic retrieval pipelines for PDFs and structured datasets using vector embeddings, improving information discovery and retrieval accuracy.
- Engineered automated compliance validation and risk detection workflows using FastAPI, PostgreSQL, and Redis, reducing manual review effort by 70% while enabling scalable, concurrent analysis of complex regulatory documents.
- Built observability, audit-tracking, and source-attribution capabilities to deliver explainable AI outputs, improving transparency, auditability, and stakeholder trust.

## Implementation Plan

### 1. Requirement Definition

- Define supported document types: contracts, policies, regulatory PDFs, and structured compliance datasets.
- Define compliance review outputs: risk level, violated rule or policy, explanation, recommendation, confidence score, and source citation.
- Define user roles such as reviewer, admin, and auditor.
- Identify target compliance domains, such as legal, finance, healthcare, privacy, or internal policy governance.

### 2. System Architecture

- Build a modular FastAPI backend with dedicated services for document ingestion, indexing, retrieval, compliance analysis, audit logging, and user access.
- Use PostgreSQL for persistent application data, including users, documents, review jobs, risk findings, recommendations, and audit trails.
- Use Redis for background job queues, caching, rate limiting, and ingestion or analysis job status tracking.
- Use a vector database for semantic document search and retrieval.
- Containerize the complete application using Docker for consistent local and production deployment.
- Use Docker Compose as the main orchestration layer for local development.
- Run the API, background worker, PostgreSQL, Redis, vector database, and migrations as Docker-managed services.

### 3. Document Ingestion Pipeline

- Support uploads for PDFs and structured datasets such as CSV or JSON.
- Extract document text, metadata, page numbers, sections, clauses, and document-level attributes.
- Clean and normalize extracted text.
- Split documents into meaningful chunks based on page, section, clause, or semantic boundaries.
- Store document metadata and chunk references in PostgreSQL.
- Generate embeddings for each chunk using OpenAI embeddings.
- Store embeddings and metadata in the vector database.

### 4. Indexing and Semantic Retrieval

- Build an indexing workflow that tracks whether each document has been processed successfully.
- Implement semantic search using vector similarity over embedded document chunks.
- Add metadata filters for document type, policy category, jurisdiction, regulation, date, owner, or business unit.
- Return retrieved chunks with source references, including document ID, page number, section name, and chunk ID.
- Use retrieval results as grounded context for compliance review workflows.

### 5. Compliance Review Engine

- Define compliance rules, risk categories, severity levels, and recommendation templates.
- Use RAG to retrieve relevant document sections before calling the LLM.
- Ask the LLM to produce structured outputs such as:
  - risk category
  - severity
  - evidence
  - explanation
  - recommendation
  - source citation
- Validate LLM outputs against a schema before saving results.
- Add fallback handling for weak evidence, missing context, or uncertain recommendations.

### 6. Workflow Automation

- Create background review jobs when documents are uploaded or selected for analysis.
- Run Redis-backed workers in a dedicated Docker container for ingestion, embedding generation, indexing, and compliance review.
- Track job states such as uploaded, extracting, indexed, reviewing, completed, and failed.
- Support concurrent document processing for multiple users or large document batches.
- Add retry logic for transient failures in extraction, embedding, retrieval, or LLM calls.

### 7. Observability and Auditability

- Log document uploads, ingestion events, retrieval results, model calls, user actions, and review decisions.
- Store source attribution for every risk finding and recommendation.
- Track model inputs, selected retrieved chunks, generated outputs, latency, and token usage.
- Build audit records that explain how each compliance result was produced.
- Add monitoring for job failures, processing time, retrieval quality, and system health.

### 8. API Design

- `POST /documents/upload` uploads documents.
- `GET /documents/{document_id}` retrieves document metadata.
- `POST /documents/{document_id}/index` starts indexing.
- `POST /reviews` starts a compliance review job.
- `GET /reviews/{review_id}` retrieves review status and results.
- `GET /risks/{review_id}` lists detected risks and recommendations.
- `GET /audit/{review_id}` returns audit trail and source-attribution details.

### 9. Database Design

- `users`: stores user and role information.
- `documents`: stores uploaded document metadata.
- `document_chunks`: stores chunk text, page numbers, section data, and vector references.
- `review_jobs`: tracks compliance review job status.
- `risk_findings`: stores detected risks, severity, explanations, and recommendations.
- `source_attributions`: links findings to document chunks and page references.
- `audit_logs`: stores user actions, system events, and model traceability records.

### 10. Security and Access Control

- Add authentication and role-based authorization.
- Validate file types and file size limits during upload.
- Sanitize extracted content and metadata.
- Protect sensitive documents with secure storage and access rules.
- Add rate limiting for upload, review, and LLM-backed endpoints.
- Avoid exposing raw prompts or sensitive document content in client-visible logs.

### 11. Testing Strategy

- Unit test document chunking, metadata extraction, retrieval filters, and schema validation.
- Integration test the full workflow from upload to risk recommendation.
- Test concurrent processing with multiple documents and review jobs.
- Evaluate retrieval quality using known document-question-answer pairs.
- Validate that every recommendation includes source attribution.
- Test failure handling for unsupported files, extraction errors, vector database failures, and LLM response validation errors.
- Run all tests inside Docker using a command such as `docker compose run --rm api pytest`.
- Use Docker Compose test services or isolated test databases for integration testing.

### 12. Deployment Plan

- Create Dockerfiles for the API service and worker service.
- Use Docker Compose for local PostgreSQL, Redis, vector database, API, and worker setup.
- Configure environment variables for database URLs, Redis connection, vector database settings, and OpenAI API keys.
- Add database migrations for schema changes.
- Prepare production deployment with logging, monitoring, backups, and secure secret management.
- Avoid host-level dependency assumptions in deployment scripts.

### 13. Docker Services

- `api`: FastAPI application container.
- `frontend`: React and Vite application container.
- `worker`: background processing container for ingestion, embeddings, indexing, and compliance review jobs.
- `postgres`: PostgreSQL database container for persistent platform data.
- `redis`: Redis container for queues, cache, rate limiting, and job status.
- `vector-db`: vector database container for semantic search.
- `migrations`: one-off migration container for applying database schema changes.

### 14. Docker Commands

- `docker compose up --build`: build and start all services.
- `docker compose down`: stop all services.
- `docker compose logs -f api`: view API logs.
- `docker compose logs -f frontend`: view frontend logs.
- `docker compose logs -f worker`: view worker logs.
- `docker compose run --rm migrations`: run database migrations.
- `docker compose run --rm api pytest`: run tests inside the API container.
- `docker compose run --rm frontend npm test`: run frontend tests inside the frontend container.
- `docker compose run --rm frontend npm run build`: verify the production frontend build.
- `docker compose exec api python -m app.scripts.seed`: run optional seed scripts inside the API container.

## UI Implementation Plan

### 1. Frontend Stack

- Use React with TypeScript and Vite.
- Use Tailwind CSS for styling.
- Use React Router for page navigation.
- Use TanStack Query for API data fetching, caching, upload status refresh, and review polling.
- Use a small component system with reusable buttons, inputs, tables, badges, dialogs, tabs, and empty states.
- Use Docker for all frontend development and build commands.

### 2. Frontend Docker Setup

- Create a `frontend` directory for the React application.
- Add a dedicated frontend `Dockerfile`.
- Add a `frontend` service to `docker-compose.yml`.
- Run the Vite dev server inside Docker on port `5173`.
- Use `VITE_API_BASE_URL=http://localhost:8000` for browser-facing API calls.
- Avoid requiring Node.js or npm on the host machine.

### 3. UI Information Architecture

- `Dashboard`: overview of uploaded documents, completed reviews, queued jobs, and high-risk findings.
- `Documents`: searchable list of uploaded documents with status, type, upload date, and actions.
- `Upload Document`: upload PDFs or structured files and start indexing.
- `Document Detail`: show metadata, chunks, indexing status, and review actions.
- `Reviews`: list review jobs with status, document name, risk counts, and completion time.
- `Review Detail`: show risk findings, severity, recommendations, confidence, and source citations.
- `Audit Trail`: show document upload, indexing, review, and model traceability events.
- `Settings`: placeholder for API keys, model configuration, vector DB settings, and user preferences.

### 4. Core User Flows

- Upload a document from the UI.
- Show upload success and document metadata.
- Trigger indexing for an uploaded document.
- Start a compliance review.
- Poll review status until the review is completed.
- Display risk findings by severity.
- Open a finding and inspect its explanation, recommendation, and cited source text.
- Navigate to audit logs for traceability.

### 5. Component Plan

- `AppShell`: persistent sidebar, top bar, and main content area.
- `SidebarNav`: navigation for Dashboard, Documents, Reviews, Audit Trail, and Settings.
- `StatusBadge`: document and review status indicator.
- `SeverityBadge`: low, medium, high, and critical risk indicator.
- `UploadDropzone`: document upload control.
- `DataTable`: reusable table for documents, reviews, findings, and audit logs.
- `MetricTile`: compact dashboard metrics.
- `FindingPanel`: detailed risk finding explanation and recommendation view.
- `SourceCitation`: source quote, page, chunk ID, and document reference display.
- `EmptyState`: consistent empty state for no documents, no reviews, or no findings.
- `LoadingState`: consistent loading display for async requests.
- `ErrorState`: consistent API error display.

### 6. API Integration Plan

- Create a typed API client under `frontend/src/lib/api.ts`.
- Define TypeScript types for documents, chunks, reviews, findings, source citations, and audit logs.
- Connect to existing backend endpoints:
  - `GET /health`
  - `POST /documents/upload`
  - `GET /documents/{document_id}`
  - `POST /documents/{document_id}/index`
  - `GET /documents/{document_id}/chunks`
  - `POST /reviews`
  - `GET /reviews/{review_id}`
- Add backend list endpoints later for document lists, review lists, risk lists, and audit logs.
- Until list endpoints exist, use focused detail flows based on upload and review responses.

### 7. UX Design Direction

- Build the UI as a professional internal compliance dashboard.
- Use a quiet, dense, work-focused layout optimized for scanning and repeated review.
- Prioritize tables, filters, status badges, detail panels, and source-attribution views.
- Avoid marketing-style hero sections or decorative layouts.
- Make source attribution visually prominent because explainability is a core product feature.
- Use clear severity color coding without making the interface feel alarming or noisy.

### 8. Frontend Testing Plan

- Add Vitest for unit tests.
- Add React Testing Library for component behavior tests.
- Test upload states, API error states, loading states, and empty states.
- Test review result rendering and severity badge behavior.
- Run frontend tests inside Docker using `docker compose run --rm frontend npm test`.

### 9. Frontend Build Plan

- Use `docker compose up --build` to run backend, worker, databases, vector DB, and frontend together.
- Use `docker compose run --rm frontend npm run build` for production build verification.
- Keep frontend environment configuration in `.env` using `VITE_` variables.
- Add frontend build output to `.gitignore`.

### 10. UI Implementation Order

- Scaffold Vite React TypeScript app in `frontend`.
- Add Tailwind CSS and base layout.
- Build `AppShell` and navigation.
- Build typed API client.
- Implement document upload flow.
- Implement document detail and indexing flow.
- Implement review creation and review detail flow.
- Add dashboard metrics.
- Add audit trail placeholder page.
- Add tests and Docker commands.

## Success Metrics

- Reduce manual compliance review effort by 70%.
- Improve document search and information discovery through semantic retrieval.
- Provide source-attributed findings for every AI-generated compliance recommendation.
- Support concurrent analysis of multiple complex regulatory documents.
- Improve auditability and stakeholder trust through transparent review traces.
