/**
 * Image generation stub — Manus Forge service removed.
 * Implement with a real image generation API (e.g. Stability AI, OpenAI Images) when needed.
 */

export type GenerateImageOptions = {
  prompt: string;
  originalImages?: Array<{
    url?: string;
    b64Json?: string;
    mimeType?: string;
  }>;
};

export type GenerateImageResponse = {
  url?: string;
};

export async function generateImage(
  _options: GenerateImageOptions
): Promise<GenerateImageResponse> {
  throw new Error(
    "generateImage is not implemented: the Manus Forge dependency was removed. Replace with a real image generation integration."
  );
}
