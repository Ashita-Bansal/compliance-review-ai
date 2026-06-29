export type DocumentStatus = "uploaded" | "indexed" | "failed";
export type ReviewStatus = "queued" | "running" | "completed" | "failed";
export type RiskSeverity = "low" | "medium" | "high" | "critical";

export interface DocumentRecord {
  id: string;
  filename: string;
  content_type: string;
  status: DocumentStatus;
  document_metadata: Record<string, unknown>;
  created_at: string;
}

export interface DocumentChunk {
  id: string;
  chunk_index: number;
  text: string;
  page_number: number | null;
  vector_id: string | null;
  chunk_metadata: Record<string, unknown>;
}

export interface SourceAttribution {
  id: string;
  document_chunk_id: string;
  quote: string;
  source_metadata: Record<string, unknown>;
}

export interface RiskFinding {
  id: string;
  category: string;
  severity: RiskSeverity;
  explanation: string;
  recommendation: string;
  confidence: string;
  sources: SourceAttribution[];
}

export interface ReviewRecord {
  id: string;
  document_id: string;
  status: ReviewStatus;
  review_metadata: Record<string, unknown>;
  created_at: string;
  completed_at: string | null;
  findings: RiskFinding[];
}
