import { PDFParse } from "pdf-parse";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export async function extractTextFromPdf(buffer: Buffer): Promise<string> {
  if (buffer.length > MAX_FILE_SIZE) {
    throw new Error("O arquivo excede o tamanho máximo de 10MB");
  }

  const parser = new PDFParse({ data: buffer } as any);
  await (parser as any).load();
  const result = await parser.getText();

  const text = (result?.text ?? "").trim();

  if (text.length === 0) {
    throw new Error(
      "Não foi possível extrair texto do PDF. O documento pode ser uma imagem escaneada."
    );
  }

  return text;
}
