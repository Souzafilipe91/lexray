/**
 * Data API stub — Manus Forge service removed.
 * Implement with a real external API when needed.
 */

export type DataApiCallOptions = {
  query?: Record<string, unknown>;
  body?: Record<string, unknown>;
  pathParams?: Record<string, unknown>;
  formData?: Record<string, unknown>;
};

export async function callDataApi(
  _apiId: string,
  _options: DataApiCallOptions = {}
): Promise<unknown> {
  throw new Error(
    "callDataApi is not implemented: the Manus Forge dependency was removed. Replace with a real API integration."
  );
}
