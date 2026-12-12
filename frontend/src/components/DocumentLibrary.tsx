
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import {
  getDocuments,
  uploadDocument,
  removeDocument,
  UserDocument,
} from "@/lib/documents";

import { useAuth } from "@/context/AuthContext";
import AskYourPDFModal from "@/components/chat/AskYourPDFModal";

const MAX_FILE_SIZE = 50 * 1024 * 1024;

function formatBytes(bytes: string | number) {
  const value = Number(bytes);

  if (value < 1024) return `${value} B`;

  if (value < 1024 * 1024) {
    return `${(value / 1024).toFixed(1)} KB`;
  }

  return `${(value / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function DocumentLibrary() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
const [uploadedDocumentId, setUploadedDocumentId] = useState<string | null>(null);
  const {
    isAuthenticated,
    isLoading: authLoading,
  } = useAuth();

  // Selected PDF
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  // Modal state
  const [isAskModalOpen, setIsAskModalOpen] = useState(false);

  // Upload state
  const [hasUploadedSelectedFile, setHasUploadedSelectedFile] =
    useState(false);

  const [documents, setDocuments] = useState<UserDocument[]>([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);

  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // --------------------------------------------------
  // PDF Object URL
  // --------------------------------------------------

  useEffect(() => {
    if (!selectedFile) {
      setPdfUrl(null);
      return;
    }

    const url = URL.createObjectURL(selectedFile);

    setPdfUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [selectedFile]);

  // --------------------------------------------------
  // Fetch Documents
  // --------------------------------------------------

  const fetchDocuments = useCallback(async () => {
    try {
      setError("");

      const result = await getDocuments();

      setDocuments(result.documents);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load documents"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated) {
      setDocuments([]);
      setLoading(false);
      return;
    }

    fetchDocuments();
  }, [authLoading, isAuthenticated, fetchDocuments]);

  // --------------------------------------------------
  // Handle PDF Selection
  // --------------------------------------------------

  const handleFiles = (files: FileList | File[]) => {
    const file = files[0];

    setError("");
    setSuccess("");

    if (!file) return;

    if (files.length > 1) {
      setError("Please upload one PDF at a time.");
      return;
    }

    if (
      file.type !== "application/pdf" ||
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Only PDF files are supported currently.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("File size must be less than or equal to 50 MB.");
      return;
    }

    if (file.size === 0) {
      setError("This file is empty.");
      return;
    }

    setSelectedFile(file);
    setHasUploadedSelectedFile(false);
    setIsAskModalOpen(false);
  };

  // --------------------------------------------------
  // Upload PDF and Open Chat Modal
  // --------------------------------------------------

 const handleOpenAskModal = async () => {
  if (!selectedFile || uploading) return;

  setError("");
  setSuccess("");

  if (hasUploadedSelectedFile && uploadedDocumentId) {
    setIsAskModalOpen(true);
    return;
  }

  try {
    setUploading(true);

    const result = await uploadDocument(selectedFile);

    if (!result.document?.id) {
      throw new Error("Upload succeeded but document ID was not returned.");
    }

    setUploadedDocumentId(result.document.id);
    setHasUploadedSelectedFile(true);

    await fetchDocuments();

    setIsAskModalOpen(true);
    setSuccess(`${selectedFile.name} uploaded successfully.`);
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Unable to upload PDF."
    );
  } finally {
    setUploading(false);
  }
};

  // --------------------------------------------------
  // Remove Selected PDF
  // --------------------------------------------------
const handleRemoveSelectedFile = () => {
  if (uploading) return;

  setSelectedFile(null);
  setUploadedDocumentId(null);
  setHasUploadedSelectedFile(false);
  setIsAskModalOpen(false);

  if (fileInputRef.current) {
    fileInputRef.current.value = "";
  }
};

  // --------------------------------------------------
  // Delete Document
  // --------------------------------------------------

  const handleDelete = async (documentId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this document? Its chunks and embeddings will also be deleted."
    );

    if (!confirmed) return;

    try {
      setDeletingId(documentId);
      setError("");
      setSuccess("");

      await removeDocument(documentId);

      setDocuments((current) =>
        current.filter(
          (document) => document.id !== documentId
        )
      );

      setSuccess("Document deleted successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete document"
      );
    } finally {
      setDeletingId(null);
    }
  };

  // --------------------------------------------------
  // Filter Documents
  // --------------------------------------------------

  const filteredDocuments = documents.filter((document) =>
    document.name.toLowerCase().includes(search.toLowerCase())
  );

  const readyCount = documents.filter(
    (document) => document.status === "READY"
  ).length;

  // --------------------------------------------------
  // Render
  // --------------------------------------------------

  return (
    <div className="flex-1 overflow-y-auto p-8">

      {/* --------------------------------------------- */}
      {/* PDF Upload / Selected File Section */}
      {/* --------------------------------------------- */}

      <div
        onClick={() => {
          if (!uploading && !selectedFile) {
            fileInputRef.current?.click();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);

          if (!uploading) {
            handleFiles(event.dataTransfer.files);
          }
        }}
        className={`mb-8 rounded-2xl border border-dashed p-8 text-center backdrop-blur-xl transition ${
          dragging
            ? "border-purple-400 bg-purple-500/10"
            : "border-white/20 bg-white/[0.03] hover:border-purple-400/40 hover:bg-white/[0.06]"
        } ${
          uploading ? "pointer-events-none opacity-60" : ""
        } ${
          !selectedFile ? "cursor-pointer" : ""
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          disabled={uploading}
          onChange={(event) => {
            if (event.target.files) {
              handleFiles(event.target.files);
            }

            // Allow selecting the same file again
            event.target.value = "";
          }}
        />

        {selectedFile ? (
          /* Selected PDF UI */
          <div className="mx-auto max-w-2xl">
            <div className="flex flex-col items-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-500/15 text-lg font-semibold text-purple-300">
                {uploading ? (
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-purple-300/30 border-t-purple-300" />
                ) : (
                  "PDF"
                )}
              </div>

              <p className="max-w-full truncate text-lg font-semibold text-white">
                {selectedFile.name}
              </p>

              <p className="mt-2 text-sm text-white/50">
                {formatBytes(selectedFile.size)}
                {" · "}
                {uploading
                  ? "Uploading and processing..."
                  : hasUploadedSelectedFile
                    ? "Uploaded successfully"
                    : "Ready to ask"}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  handleRemoveSelectedFile();
                }}
                disabled={uploading}
                className="cursor-pointer rounded-full border border-white/10 px-5 py-1.5 text-xs font-medium text-white/60 transition hover:border-red-400/30 hover:text-red-300 disabled:opacity-40"
              >
                Remove
              </button>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  handleOpenAskModal();
                }}
                disabled={!pdfUrl || uploading}
                className="auth-submit-button cursor-pointer rounded-full border border-purple-400/30 bg-purple-500/10 px-6 py-2.5 text-sm font-semibold text-purple-200 transition hover:bg-purple-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {uploading
                  ? "Uploading & Processing..."
                  : hasUploadedSelectedFile
                    ? "Open PDF Chat"
                    : "Ask Your PDF"}
              </button>
            </div>
          </div>
        ) : (
          /* Default Upload UI */
          <>
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-300">
              {uploading ? (
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-purple-300/30 border-t-purple-300" />
              ) : (
                <svg
                  className="h-7 w-7"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.7}
                    d="M12 16V4m0 0l-5 5m5-5l5 5M20 16.5v2A2.5 2.5 0 0117.5 21h-11A2.5 2.5 0 014 18.5v-2"
                  />
                </svg>
              )}
            </div>

            <p className="text-lg font-medium text-white">
              Click here to upload your PDF or drag it here
            </p>

            <p className="mt-2 text-sm text-white/50">
              Supported Format: PDF (up to 50MB)
            </p>
          </>
        )}
      </div>

      {/* --------------------------------------------- */}
      {/* Notifications */}
      {/* --------------------------------------------- */}

      {error && (
        <div className="mb-5 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 rounded-xl border border-green-400/20 bg-green-500/10 px-4 py-3 text-sm text-green-300">
          {success}
        </div>
      )}

      {/* --------------------------------------------- */}
      {/* Documents Table */}
      {/* --------------------------------------------- */}

      <div className="rounded-2xl border border-white/10 bg-white/[0.05] backdrop-blur-xl">

        {/* Table Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold">
              Attached Files{" "}
              <span className="ml-2 text-sm font-normal text-white/50">
                {documents.length} Total
              </span>
            </h2>

            <p className="mt-1 text-sm text-white/40">
              {readyCount} ready for AI chat
            </p>
          </div>

          <div className="relative">
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search files..."
              className="w-52 rounded-xl border border-white/10 bg-white/[0.06] py-2 pl-9 pr-4 text-sm outline-none placeholder:text-white/40 focus:border-purple-400/40"
            />

            <svg
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
        </div>

        {/* Table Body */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-white/50">
                <th className="px-6 py-4 font-medium">
                  File Name
                </th>

                <th className="px-6 py-4 font-medium">
                  File Size
                </th>

                <th className="px-6 py-4 font-medium">
                  Last Modified
                </th>

                <th className="px-6 py-4 font-medium">
                  Status
                </th>

                <th className="px-6 py-4 font-medium">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-white/50"
                  >
                    Loading your documents...
                  </td>
                </tr>
              ) : filteredDocuments.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-white/50"
                  >
                    {search
                      ? "No matching documents found."
                      : "No documents uploaded yet. Upload your first PDF above."}
                  </td>
                </tr>
              ) : (
                filteredDocuments.map((file) => (
                  <tr
                    key={file.id}
                    className="transition hover:bg-white/[0.03]"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-500/15 text-xs font-medium text-purple-300">
                          PDF
                        </div>

                        <div>
                          <p className="max-w-[220px] truncate font-medium">
                            {file.name}
                          </p>

                          <p className="mt-1 text-xs text-white/40">
                            {file.chunkCount} chunks · v{file.version}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-white/60">
                      {formatBytes(file.size)}
                    </td>

                    <td className="px-6 py-4 text-white/60">
                      {formatDate(file.createdAt)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          file.status === "READY"
                            ? "bg-green-500/10 text-green-300"
                            : file.status === "FAILED"
                              ? "bg-red-500/10 text-red-300"
                              : "bg-yellow-500/10 text-yellow-300"
                        }`}
                      >
                        {file.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          disabled={file.status !== "READY"}
                          onClick={() =>
                            router.push(`/dashboard/chat/${file.id}`)
                          }
                          className="text-sm text-purple-300 transition hover:text-purple-200 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          Chat
                        </button>

                        <button
                          type="button"
                          disabled={
                            deletingId === file.id ||
                            file.status === "PROCESSING"
                          }
                          onClick={() => handleDelete(file.id)}
                          className="text-sm text-white/50 transition hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          {deletingId === file.id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

   

   {pdfUrl && selectedFile && uploadedDocumentId && (
  <AskYourPDFModal
    key={uploadedDocumentId}
    isOpen={isAskModalOpen}
    onClose={() => setIsAskModalOpen(false)}
    pdfUrl={pdfUrl}
    fileName={selectedFile.name}
    documentId={uploadedDocumentId}
  />
)}
    </div>
  );
}
