export type ClipKind = 'transit' | 'spot';
export type MediaType = 'photo' | 'video';
export type SubtitleLang = 'ja' | 'en' | 'off';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface Clip {
  id: string;
  assetId?: string;
  type: MediaType;
  uri: string;
  /** Thumbnail uri for timeline / grid (photo: same uri, video: extracted frame). */
  thumbUri?: string;
  /** Original capture time (ms epoch) used for ordering. */
  creationTime: number;
  /** Original media duration in ms (videos only). */
  durationMs?: number;
  /** Fixed trim window — every clip is 2.0s per spec F-1-2. */
  trimStartMs: number;
  trimEndMs: number;
  location?: GeoPoint;
  /** Resolved place name (reverse geocoded or manually entered). */
  place?: string;
  /** transit = moving (map ON) / spot = place (map OFF) per F-3. */
  kind: ClipKind;
  /** True when kind was auto-detected (vs. manually toggled). */
  kindAuto: boolean;
  subtitleJa: string;
  subtitleEn: string;
}

export const CLIP_DURATION_MS = 2000;
