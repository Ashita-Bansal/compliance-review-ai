import type { DocumentChunk, DocumentRecord, ReviewRecord } from "./types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, init);
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed with status ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export async function healthCheck(): Promise<{ status: string }> {
  return request("/health");
}

export async function listDocuments(): Promise<DocumentRecord[]> {
  return request("/documents");
}

export async function uploadDocument(file: File): Promise<DocumentRecord> {
  const body = new FormData();
  body.append("file", file);
  return request("/documents/upload", {
    method: "POST",
    body
  });
}

export async function indexDocument(documentId: string): Promise<DocumentChunk[]> {
  return request(`/documents/${documentId}/index`, { method: "POST" });
}

export async function listDocumentChunks(documentId: string): Promise<DocumentChunk[]> {
  return request(`/documents/${documentId}/chunks`);
}

export async function listReviews(): Promise<ReviewRecord[]> {
  return request("/reviews");
}

export async function startReview(documentId: string): Promise<ReviewRecord> {
  return request("/reviews", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ document_id: documentId })
  });
}
