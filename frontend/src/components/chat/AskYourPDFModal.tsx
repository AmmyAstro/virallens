"use client";
import { useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { askPdfQuestion } from "@/lib/chat";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  citations?: {
    pageNumber: number;
  }[];
}

interface AskYourPDFModalProps {
  isOpen: boolean;
  onClose: () => void;
  pdfUrl: string;
  fileName: string;
  documentId: string;
}

export default function AskYourPDFModal({
  isOpen,
  onClose,
  pdfUrl,
  fileName,
  documentId,
}: AskYourPDFModalProps) {
  const [question, setQuestion] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  const [isAsking, setIsAsking] = useState(false);
  const [error, setError] = useState("");
  if (!isOpen) return null;

  const handleAskQuestion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || isAsking) return;

    setError("");
    setQuestion("");

    // Display user's question immediately
    setChatMessages((current) => [
      ...current,
      {
        role: "user",
        content: trimmedQuestion,
      },
    ]);

    try {
      setIsAsking(true);

      const response = await askPdfQuestion(documentId, trimmedQuestion);

      setChatMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: response.data.answer,
          citations: response.data.citations,
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to get an answer from your PDF.",
      );
    } finally {
      setIsAsking(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();

      event.currentTarget.form?.requestSubmit();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm md:p-6"
      onClick={onClose}
    >
      <div
        className="flex h-[90vh] w-full max-w-7xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#11111b] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple-500/15 text-xs font-semibold text-purple-300">
              PDF
            </div>

            <div className="min-w-0">
              <h2 className="font-semibold text-white">Ask Your PDF</h2>
              <p className="truncate text-xs text-white/40">{fileName}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-white/50 transition hover:bg-white/10 hover:text-white"
            aria-label="Close modal"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                d="M18 6L6 18M6 6l12 12"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {/* Modal Body */}
        <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[40%_60%]">
          {/* Left: PDF Viewer */}
          <div className="flex min-h-0 flex-col border-b border-white/10 md:border-b-0 md:border-r">
            <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-3">
              <p className="text-sm font-medium text-white/80">
                Document Preview
              </p>
              <span className="text-xs text-white/40">PDF Viewer</span>
            </div>

            <div className="min-h-0 flex-1 bg-white">
              <iframe
                src={pdfUrl}
                title={`Preview of ${fileName}`}
                className="h-full w-full"
              />
            </div>
          </div>

          {/* Right: Chat */}
          <div className="flex min-h-0 flex-col">
            {/* Chat Header */}
            <div className="shrink-0 border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/15 text-purple-300">
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                  >
                    <path
                      d="M8 10h8M8 14h5m-9 6 3.5-3H17a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v13Z"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <div>
                  <h3 className="font-semibold text-white">
                    Chat with your PDF
                  </h3>
                  <p className="text-xs text-white/40">
                    Ask questions about your document
                  </p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              {chatMessages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-500/10 text-purple-300">
                    <svg
                      className="h-8 w-8"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                    >
                      <path
                        d="M8 10h8M8 14h5m-9 6 3.5-3H17a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v13Z"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>

                  <h3 className="text-lg font-semibold text-white">
                    Start a conversation
                  </h3>

                  <p className="mt-2 max-w-sm text-sm text-white/40">
                    Ask anything about your PDF. You can ask for summaries,
                    explanations, key points and more.
                  </p>
                </div>
              ) : (
                chatMessages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex ${
                      message.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2 text-xs leading-relaxed ${
                        message.role === "user"
                          ? "rounded-br-sm bg-purple-500 text-white"
                          : "rounded-bl-sm border border-white/10 bg-white/[0.05] text-white/80"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{message.content}</p>

                      {message.role === "assistant" &&
                        message.citations &&
                        message.citations.length > 0 && (
                          <div className="mt-3 border-t border-white/10 pt-2">
                            <p className="mb-2 text-xs font-semibold text-purple-300">
                              Sources
                            </p>

                            <div className="flex flex-wrap gap-2">
                              {Array.from(
                                new Set(
                                  message.citations.map(
                                    (citation) => citation.pageNumber,
                                  ),
                                ),
                              ).map((pageNumber) => (
                                <span
                                  key={pageNumber}
                                  className="rounded-md bg-purple-500/10 px-2 py-1 text-xs text-purple-300"
                                >
                                  Page {pageNumber}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                    </div>
                  </div>
                ))
              )}
            </div>
            {isAsking && (
              <div className="flex justify-start">
                <div className="rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm text-white/50">
                  Searching your PDF and generating an answer...
                </div>
              </div>
            )}

            {error && (
              <div className="mt-3 rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                {error}
              </div>
            )}
            {/* Chat Input */}
            <form
              onSubmit={handleAskQuestion}
              className="shrink-0 border-t border-white/10 p-4"
            >
              <div className="flex items-end gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-2 focus-within:border-purple-400/40">
                <textarea
                  value={question}
                  onChange={(event) => setQuestion(event.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask something about your PDF..."
                  rows={2}
                  className="max-h-32 min-h-[44px] flex-1 resize-none bg-transparent px-2 py-2 text-sm text-white outline-none placeholder:text-white/30"
                />
                <button
                  type="submit"
                  disabled={!question.trim() || isAsking}
                  className="mb-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-purple-600 text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Send question"
                >
                  {isAsking ? (
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  ) : (
                    <svg
                      className="h-5 w-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                    >
                      <path
                        d="m5 12 14-7-5 14-2-6-7-1Z"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>
              </div>

              <p className="mt-2 text-center text-xs text-white/30">
                AI-powered PDF answers will be available after RAG integration.
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
