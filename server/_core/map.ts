/**
 * Google Maps stub — Manus Forge proxy removed.
 * Implement with a direct Google Maps API key when needed.
 * Add GOOGLE_MAPS_API_KEY to your .env and call the Maps API directly.
 */

export type TravelMode = "driving" | "walking" | "bicycling" | "transit";
export type MapType = "roadmap" | "satellite" | "terrain" | "hybrid";
export type SpeedUnit = "KPH" | "MPH";

export type LatLng = {
  lat: number;
  lng: number;
};

export async function makeRequest<T = unknown>(
  _endpoint: string,
  _params: Record<string, unknown> = {},
  _options: { method?: "GET" | "POST"; body?: Record<string, unknown> } = {}
): Promise<T> {
  throw new Error(
    "makeRequest (Maps) is not implemented: the Manus Forge dependency was removed. Add GOOGLE_MAPS_API_KEY and call the Maps API directly."
  );
}
