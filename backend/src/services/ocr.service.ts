
import { createWorker } from "tesseract.js";

type OcrWorker = Awaited<ReturnType<typeof createWorker>>;

export async function createOcrWorker(): Promise<OcrWorker> {
  return createWorker("eng");
}

export async function recognizePage(
  worker: OcrWorker,
  imageBuffer: Buffer
): Promise<string> {
  const result = await worker.recognize(imageBuffer);

  return result.data.text
    .replace(/\s+/g, " ")
    .trim();
}
