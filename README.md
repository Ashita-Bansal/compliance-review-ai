# Compliance Document Review Platform

Docker-first FastAPI backend for AI-assisted compliance document review.

## Run Locally

Copy the example environment file:

```bash
cp .env.example .env
```

Start all services:

```bash
docker compose up --build
```

Apply database migrations:

```bash
docker compose run --rm migrations
```

Open the API:

```text
http://localhost:8000/docs
```

Open the React UI:

```text
http://localhost:5173
```

## Useful Commands

```bash
docker compose logs -f api
docker compose logs -f worker
docker compose logs -f frontend
docker compose run --rm api pytest
docker compose run --rm frontend npm test
docker compose run --rm frontend npm run build
docker compose down
```

## First Draft Scope

- FastAPI health endpoint
- Document upload endpoint
- Draft text chunking endpoint
- Draft compliance review endpoint
- PostgreSQL schema with Alembic migrations
- Redis-backed worker container placeholder
- Qdrant vector database container placeholder
- Docker Compose orchestration for all services
- React + TypeScript frontend running through Docker
- Document upload, indexing, review creation, and finding inspection UI

## Next Implementation Pass

- PDF text extraction
- OpenAI embeddings
- Qdrant vector indexing and semantic search
- Redis job queue integration
- Structured OpenAI compliance review prompts
- Authentication and role-based access control
- Paginated audit trail endpoint and UI data integration
