
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface ChatResponse {
  success: boolean;
  data: {
    answer: string;
    citations: {
      pageNumber: number;
    }[];
  };
}

export async function askPdfQuestion(
  documentId: string,
  question: string
): Promise<ChatResponse> {
  const response = await fetch(`${API_URL}/chat/ask`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      documentId,
      question,
    }),
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(result.message || "Unable to get an answer");
  }

  if (
    !result.success ||
    typeof result.data?.answer !== "string" ||
    !Array.isArray(result.data?.citations)
  ) {
    throw new Error("Invalid response received from chat API.");
  }

  return result as ChatResponse;
}
