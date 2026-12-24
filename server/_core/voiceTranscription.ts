/**
 * Voice transcription stub — Manus Forge service removed.
 * Implement with a real transcription API (e.g. OpenAI Whisper) when needed.
 */

export type TranscribeOptions = {
  audioUrl: string;
  language?: string;
  prompt?: string;
};

export type WhisperSegment = {
  id: number;
  seek: number;
  start: number;
  end: number;
  text: string;
  tokens: number[];
  temperature: number;
  avg_logprob: number;
  compression_ratio: number;
  no_speech_prob: number;
};

export type TranscribeResponse = {
  text: string;
  language?: string;
  segments?: WhisperSegment[];
};

export async function transcribeAudio(
  _options: TranscribeOptions
): Promise<TranscribeResponse> {
  throw new Error(
    "transcribeAudio is not implemented: the Manus Forge dependency was removed. Replace with a real transcription integration."
  );
}
