import * as Location from 'expo-location';
import { Clip, ClipKind, GeoPoint } from '../types';

/** Haversine distance in meters. */
export function distanceMeters(a: GeoPoint, b: GeoPoint): number {
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * F-3-1: auto-classify each clip as transit (moving) or spot (place).
 * Looks at distance & speed to the neighbouring clip. Large displacement or
 * high implied speed ⇒ transit; staying within a small radius ⇒ spot.
 */
export function classifyClips(clips: Clip[]): Clip[] {
  const SPOT_RADIUS_M = 120; // within ~120m of neighbour ⇒ same place
  const TRANSIT_SPEED_KMH = 12; // faster than a brisk walk ⇒ moving

  return clips.map((clip, i) => {
    if (!clip.kindAuto) return clip; // respect manual override
    const prev = clips[i - 1];
    const next = clips[i + 1];

    const neighbours = [prev, next].filter(
      (c): c is Clip => !!c && !!c.location
    );
    if (!clip.location || neighbours.length === 0) {
      return { ...clip, kind: 'spot' as ClipKind };
    }

    let moving = false;
    for (const nb of neighbours) {
      const d = distanceMeters(clip.location, nb.location!);
      const dtSec = Math.abs(clip.creationTime - nb.creationTime) / 1000 || 1;
      const speedKmh = (d / dtSec) * 3.6;
      if (d > SPOT_RADIUS_M && speedKmh > TRANSIT_SPEED_KMH) {
        moving = true;
        break;
      }
    }
    return { ...clip, kind: (moving ? 'transit' : 'spot') as ClipKind };
  });
}

export interface Projected {
  point: GeoPoint;
  x: number; // 0..1 within the bounding box
  y: number; // 0..1, already flipped so north is up
}

/**
 * Project geo points into a normalized [0..1] box for the minimal SVG map.
 * Equirectangular with latitude-scaled longitude and a small inset padding.
 */
export function projectPoints(points: GeoPoint[], pad = 0.12): Projected[] {
  if (points.length === 0) return [];
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);

  const midLat = (minLat + maxLat) / 2;
  const cos = Math.cos((midLat * Math.PI) / 180) || 1;
  const spanLat = Math.max(maxLat - minLat, 1e-4);
  const spanLng = Math.max((maxLng - minLng) * cos, 1e-4);
  const span = Math.max(spanLat, spanLng); // keep aspect square-ish, no squash

  return points.map((p) => {
    const nx = ((p.lng - minLng) * cos) / span; // 0..(<=1)
    const ny = (p.lat - minLat) / span;
    // center within the box, then apply padding
    const cx = 0.5 + (nx - ((maxLng - minLng) * cos) / span / 2);
    const cy = 0.5 + (ny - spanLat / span / 2);
    return {
      point: p,
      x: pad + cx * (1 - 2 * pad),
      y: pad + (1 - cy) * (1 - 2 * pad), // flip Y: north up
    };
  });
}

/** F-4-2: resolve a typed place name to coordinates. */
export async function geocodePlace(query: string): Promise<GeoPoint | null> {
  try {
    const results = await Location.geocodeAsync(query);
    if (results && results.length > 0) {
      return { lat: results[0].latitude, lng: results[0].longitude };
    }
  } catch {
    /* offline / not permitted — caller falls back */
  }
  return null;
}

/** Reverse-geocode a coordinate to a short place label (city level). */
export async function reverseGeocode(p: GeoPoint): Promise<string | null> {
  try {
    const r = await Location.reverseGeocodeAsync({
      latitude: p.lat,
      longitude: p.lng,
    });
    if (r && r.length > 0) {
      const a = r[0];
      return a.city || a.subregion || a.region || a.country || null;
    }
  } catch {
    /* ignore */
  }
  return null;
}
