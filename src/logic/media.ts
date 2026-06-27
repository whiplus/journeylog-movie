import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import * as VideoThumbnails from 'expo-video-thumbnails';
import { Clip, CLIP_DURATION_MS, GeoPoint, MediaType } from '../types';
import { classifyClips } from './geo';
import { generateSubtitles } from './subtitles';

let idSeq = 0;
const nextId = () => `clip_${Date.now()}_${idSeq++}`;

/** F-1-1: open the photo library for a multi-select of photos + videos. */
export async function pickMedia(): Promise<ImagePicker.ImagePickerAsset[] | null> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) return null;

  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images', 'videos'],
    allowsMultipleSelection: true,
    selectionLimit: 0,
    quality: 1,
    exif: true,
  });
  if (res.canceled) return null;
  return res.assets;
}

/** Pull capture time + GPS for an asset, preferring MediaLibrary, then EXIF. */
async function enrichMeta(
  asset: ImagePicker.ImagePickerAsset,
  index: number
): Promise<{ creationTime: number; location?: GeoPoint }> {
  let creationTime = Date.now() + index * 1000;
  let location: GeoPoint | undefined;

  if (asset.assetId) {
    try {
      const info = await MediaLibrary.getAssetInfoAsync(asset.assetId);
      if (info.creationTime) creationTime = info.creationTime;
      if (info.location) {
        location = { lat: info.location.latitude, lng: info.location.longitude };
      }
    } catch {
      /* permission may be limited — fall through to EXIF */
    }
  }

  const exif = asset.exif as Record<string, any> | undefined;
  if (!location && exif) {
    const lat = exif.GPSLatitude ?? exif['{GPS}']?.Latitude;
    const lng = exif.GPSLongitude ?? exif['{GPS}']?.Longitude;
    if (typeof lat === 'number' && typeof lng === 'number') {
      const latRef = exif.GPSLatitudeRef ?? exif['{GPS}']?.LatitudeRef;
      const lngRef = exif.GPSLongitudeRef ?? exif['{GPS}']?.LongitudeRef;
      location = {
        lat: latRef === 'S' ? -Math.abs(lat) : lat,
        lng: lngRef === 'W' ? -Math.abs(lng) : lng,
      };
    }
  }
  if (!location && exif?.DateTimeOriginal) {
    // "2024:05:01 12:04:33" → epoch
    const m = String(exif.DateTimeOriginal).match(
      /(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2}):(\d{2})/
    );
    if (m) {
      creationTime = new Date(
        +m[1],
        +m[2] - 1,
        +m[3],
        +m[4],
        +m[5],
        +m[6]
      ).getTime();
    }
  }
  return { creationTime, location };
}

async function makeThumb(
  uri: string,
  type: MediaType
): Promise<string | undefined> {
  if (type === 'photo') return uri;
  try {
    const { uri: t } = await VideoThumbnails.getThumbnailAsync(uri, { time: 0 });
    return t;
  } catch {
    return undefined;
  }
}

/**
 * Build the processed clip list: applies the fixed 2.0s trim (F-1-2),
 * sorts by capture time (F-1-3), auto-classifies transit/spot (F-3-1),
 * then generates JA/EN subtitles (F-2-2).
 */
export async function buildClips(
  assets: ImagePicker.ImagePickerAsset[]
): Promise<Clip[]> {
  const raw: Clip[] = [];
  for (let i = 0; i < assets.length; i++) {
    const a = assets[i];
    const type: MediaType = a.type === 'video' ? 'video' : 'photo';
    const { creationTime, location } = await enrichMeta(a, i);
    const thumbUri = await makeThumb(a.uri, type);
    raw.push({
      id: nextId(),
      assetId: a.assetId ?? undefined,
      type,
      uri: a.uri,
      thumbUri,
      creationTime,
      durationMs: a.duration ?? undefined,
      trimStartMs: 0,
      trimEndMs: CLIP_DURATION_MS,
      location,
      kind: 'spot',
      kindAuto: true,
      subtitleJa: '',
      subtitleEn: '',
    });
  }

  // F-1-3: oldest first
  raw.sort((x, y) => x.creationTime - y.creationTime);
  return generateSubtitles(classifyClips(raw));
}

/** Re-run classification + subtitle generation after edits (e.g. place added). */
export function reprocess(clips: Clip[]): Clip[] {
  return generateSubtitles(classifyClips(clips));
}
