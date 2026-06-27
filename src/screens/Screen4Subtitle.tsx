import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Pressable, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import { useApp } from '../state/AppContext';
import { PreviewPlayer } from '../components/PreviewPlayer';
import { MapPlace } from '../components/RouteMap';
import { FlowBar } from '../components/FlowBar';
import { SubtitleLang } from '../types';

const LANGS: { key: SubtitleLang; label: string; font: string }[] = [
  { key: 'ja', label: '日本語', font: fonts.jpBlack },
  { key: 'en', label: 'English', font: fonts.arBold },
  { key: 'off', label: 'なし', font: fonts.jpBold },
];

export function Screen4Subtitle() {
  const { clips, subtitleLang, setSubtitleLang } = useApp();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  // showcase a "spot/arrival" clip when available — that's where subtitles read best
  const clip = useMemo(
    () => clips.find((c) => c.kind === 'spot' && c.place) ?? clips[0],
    [clips]
  );
  const routePlaces: MapPlace[] = useMemo(
    () => clips.filter((c) => c.location).map((c) => ({ point: c.location!, label: c.place })),
    [clips]
  );

  if (!clip) return null;
  const main = subtitleLang === 'en' ? clip.subtitleEn : clip.subtitleJa;
  const sub = subtitleLang === 'en' ? clip.subtitleJa : clip.subtitleEn;

  return (
    <View style={styles.root}>
      <PreviewPlayer
        clip={clip}
        subtitleLang="off"
        routePlaces={routePlaces}
        width={width}
        height={height}
      />
      <View style={[StyleSheet.absoluteFill, styles.scrim]} pointerEvents="none" />

      {/* AUTO chip */}
      <View style={[styles.topChipWrap, { top: insets.top + 12 }]} pointerEvents="none">
        <View style={styles.chip}>
          <Text style={styles.chipAuto}>AUTO</Text>
          <Text style={styles.chipText}>自動字幕 · ルート連動</Text>
        </View>
      </View>

      {/* live subtitle */}
      {subtitleLang !== 'off' && (
        <View style={styles.subWrap} pointerEvents="none">
          <Text style={styles.subMain}>{main}</Text>
          <Text style={styles.subSub}>{sub}</Text>
        </View>
      )}

      {/* controls */}
      <View style={[styles.controls, { paddingBottom: insets.bottom + 14 }]}>
        <Text style={styles.hint}>SUBTITLE LANGUAGE — 字幕言語</Text>
        <View style={styles.segment}>
          {LANGS.map((l) => {
            const on = subtitleLang === l.key;
            return (
              <Pressable
                key={l.key}
                style={[styles.segItem, on && styles.segItemOn]}
                onPress={() => setSubtitleLang(l.key)}
              >
                <Text style={[{ fontFamily: l.font, fontSize: 14 }, on ? styles.segTextOn : styles.segTextOff]}>
                  {l.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.note}>
          <View style={styles.noteDot} />
          <Text style={styles.noteText}>音声がないシーンは位置情報・移動手段から自動生成</Text>
        </View>
        <FlowBar tint="dark" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
  scrim: { backgroundColor: 'rgba(0,0,0,0.35)' },
  topChipWrap: { position: 'absolute', top: 12, left: 0, right: 0, alignItems: 'center' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderColor: 'rgba(255,255,255,0.32)',
    borderWidth: 1,
    borderRadius: 24,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipAuto: { fontFamily: fonts.arExtra, fontSize: 11, color: '#fff' },
  chipText: { fontFamily: fonts.monoReg, fontSize: 11, color: '#fff' },

  subWrap: { position: 'absolute', left: 0, right: 0, top: '46%', alignItems: 'center', paddingHorizontal: 24 },
  subMain: {
    fontFamily: fonts.jpBlack,
    fontSize: 27,
    color: '#fff',
    textAlign: 'center',
    lineHeight: 34,
    textShadowColor: 'rgba(0,0,0,0.75)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 14,
  },
  subSub: { fontFamily: fonts.arBold, fontSize: 15, color: 'rgba(255,255,255,0.82)', marginTop: 7, textAlign: 'center' },

  controls: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 18, paddingBottom: 14 },
  hint: {
    fontFamily: fonts.monoReg,
    fontSize: 9,
    letterSpacing: 0.8,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    marginBottom: 9,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderColor: 'rgba(255,255,255,0.25)',
    borderWidth: 1,
    borderRadius: 30,
    padding: 5,
  },
  segItem: { flex: 1, alignItems: 'center', paddingVertical: 13, borderRadius: 24 },
  segItemOn: { backgroundColor: '#fff' },
  segTextOn: { color: colors.ink },
  segTextOff: { color: 'rgba(255,255,255,0.85)' },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 14,
  },
  noteDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },
  noteText: { fontFamily: fonts.jpMedium, fontSize: 11, color: 'rgba(255,255,255,0.85)' },
});
