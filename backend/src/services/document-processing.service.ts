
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { createCanvas } from "@napi-rs/canvas";
import { getEncoding } from "js-tiktoken";
import {
  createOcrWorker,
  recognizePage,
} from "./ocr.service";

const encoding = getEncoding("cl100k_base");

const MIN_TEXT_LENGTH_FOR_DIGITAL_EXTRACTION = 30;
const OCR_RENDER_SCALE = 2;

export interface ExtractedChunk {
  content: string;
  pageNumber: number;
  chunkIndex: number;
  tokenCount: number;
}

export async function extractPdfPages(buffer: Buffer) {
const loadingTask = getDocument({
  data: new Uint8Array(buffer),
  useSystemFonts: true,
});

const pdf = await loadingTask.promise;

  const pages: { pageNumber: number; text: string }[] = [];

  let ocrWorker: Awaited<ReturnType<typeof createOcrWorker>> | null = null;

  try {
    for (
      let pageNumber = 1;
      pageNumber <= pdf.numPages;
      pageNumber++
    ) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();

      let text = content.items
        .map((item: any) => ("str" in item ? item.str : ""))
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();

      // Use OCR when the page has insufficient extractable text.
      if (text.length < MIN_TEXT_LENGTH_FOR_DIGITAL_EXTRACTION) {
        console.log(
          `[PDF] Page ${pageNumber}: insufficient digital text. Running OCR...`
        );

        // Initialize the OCR worker only when it is actually needed.
        if (!ocrWorker) {
          ocrWorker = await createOcrWorker();
        }

        const viewport = page.getViewport({
          scale: OCR_RENDER_SCALE,
        });

        const canvas = createCanvas(
          Math.ceil(viewport.width),
          Math.ceil(viewport.height)
        );

        const context = canvas.getContext("2d");

   await page.render({
  canvas: canvas as unknown as HTMLCanvasElement,
  canvasContext:
    context as unknown as CanvasRenderingContext2D,
  viewport,
}).promise;

        const imageBuffer = canvas.toBuffer("image/png");

        const ocrText = await recognizePage(
          ocrWorker,
          imageBuffer
        );

        if (ocrText) {
          text = ocrText;

          console.log(
            `[PDF] Page ${pageNumber}: OCR extracted ${text.length} characters.`
          );
        } else {
          console.log(
            `[PDF] Page ${pageNumber}: OCR found no readable text.`
          );
        }
      }

      if (text) {
        pages.push({
          pageNumber,
          text,
        });
      }
    }

    return pages;
  } finally {
  if (ocrWorker) {
    await ocrWorker.terminate();
  }

  await loadingTask.destroy();
}
}

export function chunkPages(
  pages: { pageNumber: number; text: string }[],
  chunkSize = 800,
  overlap = 120
): ExtractedChunk[] {
  if (overlap >= chunkSize) {
    throw new Error("Chunk overlap must be smaller than chunk size");
  }

  const chunks: ExtractedChunk[] = [];
  let chunkIndex = 0;

  for (const page of pages) {
    const tokens = encoding.encode(page.text);

    for (let start = 0; start < tokens.length;) {
      const end = Math.min(start + chunkSize, tokens.length);
      const chunkTokens = tokens.slice(start, end);
      const content = encoding.decode(chunkTokens);

      if (content.trim()) {
        chunks.push({
          content,
          pageNumber: page.pageNumber,
          chunkIndex: chunkIndex++,
          tokenCount: chunkTokens.length,
        });
      }

      if (end >= tokens.length) break;
      start = end - overlap;
    }
  }

  return chunks;
}
