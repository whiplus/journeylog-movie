import { Clip } from '../types';

/**
 * F-2-2 (A2): generate route-linked subtitles in JA/EN when a clip has no
 * speech. Uses the clip kind (transit/spot), the place name and whether the
 * place just changed from the previous clip ("arrived" vs "exploring").
 */
export function generateSubtitles(clips: Clip[]): Clip[] {
  return clips.map((clip, i) => {
    const place = clip.place?.trim();
    const prevPlace = clips[i - 1]?.place?.trim();
    const arrived = !!place && place !== prevPlace;

    let ja = '';
    let en = '';

    if (clip.kind === 'transit') {
      if (place) {
        ja = `${place}へ移動中`;
        en = `On the way to ${place}`;
      } else {
        ja = '特急列車で移動中';
        en = 'On the express train';
      }
    } else {
      if (place && arrived) {
        ja = `${place}に到着！`;
        en = `Arrived in ${place}`;
      } else if (place) {
        ja = `${place}を散策`;
        en = `Exploring ${place}`;
      } else {
        ja = 'すてきな景色';
        en = 'A beautiful view';
      }
    }

    return { ...clip, subtitleJa: ja, subtitleEn: en };
  });
}
