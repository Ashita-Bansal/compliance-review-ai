import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Upload } from "lucide-react";
import { useState } from "react";

import { StatusBadge } from "../components/Badges";
import { EmptyState, ErrorState, LoadingState } from "../components/StateBlocks";
import { indexDocument, listDocumentChunks, listDocuments, startReview, uploadDocument } from "../lib/api";
import type { DocumentChunk, DocumentRecord, ReviewRecord } from "../lib/types";

export function DocumentsPage() {
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [activeDocument, setActiveDocument] = useState<DocumentRecord | null>(null);
  const [chunks, setChunks] = useState<DocumentChunk[]>([]);
  const [latestReview, setLatestReview] = useState<ReviewRecord | null>(null);

  const documents = useQuery({ queryKey: ["documents"], queryFn: listDocuments });

  const upload = useMutation({
    mutationFn: uploadDocument,
    onSuccess: async (document) => {
      setActiveDocument(document);
      setSelectedFile(null);
      await queryClient.invalidateQueries({ queryKey: ["documents"] });
    }
  });

  const index = useMutation({
    mutationFn: indexDocument,
    onSuccess: async (indexedChunks, documentId) => {
      setChunks(indexedChunks);
      await queryClient.invalidateQueries({ queryKey: ["documents"] });
      const refreshed = (await queryClient.fetchQuery({ queryKey: ["documents"], queryFn: listDocuments })).find((document) => document.id === documentId);
      if (refreshed) {
        setActiveDocument(refreshed);
      }
    }
  });

  const review = useMutation({
    mutationFn: startReview,
    onSuccess: async (reviewResult) => {
      setLatestReview(reviewResult);
      await queryClient.invalidateQueries({ queryKey: ["reviews"] });
    }
  });

  async function inspectDocument(document: DocumentRecord) {
    setActiveDocument(document);
    setLatestReview(null);
    try {
      setChunks(await listDocumentChunks(document.id));
    } catch {
      setChunks([]);
    }
  }

  if (documents.isLoading) {
    return <LoadingState label="Loading documents" />;
  }

  if (documents.isError) {
    return <ErrorState message="Unable to load documents. Confirm the API and database are running." />;
  }

  return (
    <section className="split-page">
      <div className="section-panel">
        <div className="section-heading">
          <h2>Documents</h2>
          <span>{documents.data?.length ?? 0} files</span>
        </div>

        <form
          className="upload-box"
          onSubmit={(event) => {
            event.preventDefault();
            if (selectedFile) upload.mutate(selectedFile);
          }}
        >
          <Upload size={22} aria-hidden="true" />
          <input type="file" onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)} />
          <button type="submit" disabled={!selectedFile || upload.isPending}>
            {upload.isPending ? "Uploading" : "Upload"}
          </button>
        </form>

        {(documents.data ?? []).length === 0 ? (
          <EmptyState title="No uploaded documents" detail="Add a document to start indexing and review." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Filename</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {documents.data?.map((document) => (
                  <tr key={document.id}>
                    <td>{document.filename}</td>
                    <td>
                      <StatusBadge status={document.status} />
                    </td>
                    <td>
                      <button className="link-button" type="button" onClick={() => void inspectDocument(document)}>
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <aside className="detail-panel">
        {activeDocument ? (
          <>
            <p className="eyebrow">Selected document</p>
            <h2>{activeDocument.filename}</h2>
            <div className="detail-row">
              <span>Status</span>
              <StatusBadge status={activeDocument.status} />
            </div>
            <div className="button-row">
              <button type="button" onClick={() => index.mutate(activeDocument.id)} disabled={index.isPending}>
                {index.isPending ? "Indexing" : "Index"}
              </button>
              <button type="button" onClick={() => review.mutate(activeDocument.id)} disabled={review.isPending}>
                {review.isPending ? "Reviewing" : "Start review"}
              </button>
            </div>
            <div className="chunk-preview">
              <h3>Chunks</h3>
              {chunks.length === 0 ? <p>No chunks loaded.</p> : chunks.slice(0, 3).map((chunk) => <p key={chunk.id}>{chunk.text}</p>)}
            </div>
            {latestReview ? (
              <div className="review-result">
                <h3>Latest review</h3>
                <p>{latestReview.findings.length} findings created.</p>
              </div>
            ) : null}
          </>
        ) : (
          <EmptyState title="Select a document" detail="Inspect a document to index it or start a draft compliance review." />
        )}
      </aside>
    </section>
  );
}
