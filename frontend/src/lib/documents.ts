
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface UserDocument {
  id: string;
  name: string;
  mimeType: string;
  size: string;
  status: "PROCESSING" | "READY" | "FAILED";
  version: number;
  createdAt: string;
  chunkCount: number;
}

async function handleResponse<T>(
  response: Response
): Promise<T> {
  const data = await response.json().catch(() => ({}));

  if (response.status === 401) {
    throw new Error(
      data.message || "Session expired. Please login again."
    );
  }

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data as T;
}

export async function getDocuments() {
  const response = await fetch(`${API_URL}/documents`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  return handleResponse<{
    success: boolean;
    documents: UserDocument[];
    total: number;
  }>(response);
}

export async function uploadDocument(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_URL}/documents`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  return handleResponse<{
    success: boolean;
    document: UserDocument;
    message: string;
  }>(response);
}

export async function removeDocument(id: string) {
  const response = await fetch(
    `${API_URL}/documents/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      credentials: "include",
    }
  );

  return handleResponse<{
    success: boolean;
    message: string;
  }>(response);
}
