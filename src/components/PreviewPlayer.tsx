import React, { useEffect, useRef } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Clip, GeoPoint, SubtitleLang } from '../types';
import { colors, fonts } from '../theme';
import { RouteMap, MapPlace } from './RouteMap';

/**
 * Composited preview of a single clip: media fill + (for transit clips) the
 * transparent route map overlay + the active subtitle. This is the live
 * Canvas-equivalent the spec calls for (N-1-1) — what you see is the export.
 */
export function PreviewPlayer({
  clip,
  subtitleLang,
  routePlaces,
  width,
  height,
  vehicleAt = 0.5,
}: {
  clip: Clip;
  subtitleLang: SubtitleLang;
  routePlaces: MapPlace[];
  width: number;
  height: number;
  vehicleAt?: number;
}) {
  const isVideo = clip.type === 'video';

  const player = useVideoPlayer(isVideo ? clip.uri : null, (p) => {
    p.loop = true;
    p.muted = true;
  });

  // swap source when the active clip changes
  const lastUri = useRef<string | null>(null);
  useEffect(() => {
    if (!isVideo) return;
    if (lastUri.current !== clip.uri) {
      lastUri.current = clip.uri;
      try {
        player.replace(clip.uri);
        player.play();
      } catch {
        /* player may be transitioning */
      }
    }
  }, [clip.uri, isVideo, player]);

  const mapOn = clip.kind === 'transit';
  const subtitle =
    subtitleLang === 'off'
      ? null
      : subtitleLang === 'ja'
      ? clip.subtitleJa
      : clip.subtitleEn;
  const subtitleSub =
    subtitleLang === 'ja' ? clip.subtitleEn : clip.subtitleJa;

  return (
    <View style={[styles.root, { width, height }]}>
      {/* media layer */}
      {isVideo ? (
        <VideoView
          player={player}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          nativeControls={false}
        />
      ) : (
        <Image
          source={{ uri: clip.thumbUri || clip.uri }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
      )}

      {/* F-3-2: transparent map overlay ON for transit, OFF for spot */}
      {mapOn && (
        <View style={StyleSheet.absoluteFill}>
          <View style={[StyleSheet.absoluteFill, styles.mapScrim]} />
          <RouteMap
            places={routePlaces}
            width={width}
            height={height}
            showLabels={false}
            vehicleAt={vehicleAt}
          />
        </View>
      )}

      {/* subtitle */}
      {subtitle ? (
        <View style={styles.subtitleWrap} pointerEvents="none">
          <Text style={styles.subtitleMain}>{subtitle}</Text>
          {subtitleSub ? (
            <Text style={styles.subtitleSub}>{subtitleSub}</Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { overflow: 'hidden', backgroundColor: colors.ink },
  mapScrim: { backgroundColor: 'rgba(0,0,0,0.35)' },
  subtitleWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: '14%',
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  subtitleMain: {
    fontFamily: fonts.jpBlack,
    fontSize: 25,
    color: '#fff',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.75)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 14,
    lineHeight: 31,
  },
  subtitleSub: {
    fontFamily: fonts.arBold,
    fontSize: 14,
    color: 'rgba(255,255,255,0.82)',
    marginTop: 7,
    textAlign: 'center',
  },
});
