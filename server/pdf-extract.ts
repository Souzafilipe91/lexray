import * as pdfParse from "pdf-parse";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export async function extractTextFromPdf(buffer: Buffer): Promise<string> {
  if (buffer.length > MAX_FILE_SIZE) {
    throw new Error("O arquivo excede o tamanho máximo de 10MB");
  }

  const parse = typeof pdfParse === "function" ? pdfParse : (pdfParse as any).default;
  const data = await parse(buffer);

  if (!data.text || data.text.trim().length === 0) {
    throw new Error(
      "Não foi possível extrair texto do PDF. O documento pode ser uma imagem escaneada."
    );
  }

  return data.text.trim();
}
