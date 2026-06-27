import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Image, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import { useApp } from '../state/AppContext';
import { PreviewPlayer } from '../components/PreviewPlayer';
import { MapPlace } from '../components/RouteMap';
import { ArrowMove, Pin } from '../components/icons';
import { FlowBar } from '../components/FlowBar';

export function Screen3MapToggle() {
  const { clips, subtitleLang, toggleClipKind } = useApp();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [sel, setSel] = useState(0);
  const clip = clips[Math.min(sel, clips.length - 1)];

  const routePlaces: MapPlace[] = useMemo(
    () => clips.filter((c) => c.location).map((c) => ({ point: c.location!, label: c.place })),
    [clips]
  );

  if (!clip) return null;
  const mapOn = clip.kind === 'transit';
  const subtitle = subtitleLang === 'en' ? clip.subtitleEn : clip.subtitleJa;
  const subtitleAlt = subtitleLang === 'en' ? clip.subtitleJa : clip.subtitleEn;

  return (
    <View style={styles.root}>
      {/* full-bleed composited preview (subtitle handled in the control block) */}
      <PreviewPlayer
        clip={clip}
        subtitleLang="off"
        routePlaces={routePlaces}
        width={width}
        height={height}
        vehicleAt={clips.length > 1 ? sel / (clips.length - 1) : 0.5}
      />

      {/* status chip */}
      <View style={[styles.topChipWrap, { top: insets.top + 12 }]} pointerEvents="none">
        <View style={styles.chip}>
          <View style={styles.chipDot} />
          <Text style={styles.chipText}>
            {mapOn ? '透過地図 ON · 移動シーン' : '透過地図 OFF · 場所シーン'}
          </Text>
        </View>
      </View>

      {/* bottom control block */}
      <View style={[styles.controls, { paddingBottom: insets.bottom + 14 }]}>
        <View style={styles.sceneWrap}>
          <Text style={styles.sceneTitle}>{subtitle}</Text>
          <Text style={styles.sceneSub}>{subtitleAlt}</Text>
        </View>
        <Text style={styles.hint}>TAP TO SWITCH — 瞬時切替・フェードなし</Text>

        <View style={styles.segment}>
          <Pressable
            style={[styles.segItem, mapOn && styles.segItemOn]}
            onPress={() => !mapOn && toggleClipKind(clip.id)}
          >
            <ArrowMove size={16} color={mapOn ? colors.ink : 'rgba(255,255,255,0.85)'} />
            <Text style={[styles.segText, mapOn ? styles.segTextOn : styles.segTextOff]}>移動</Text>
          </Pressable>
          <Pressable
            style={[styles.segItem, !mapOn && styles.segItemOn]}
            onPress={() => mapOn && toggleClipKind(clip.id)}
          >
            <Pin size={15} color={!mapOn ? colors.ink : 'rgba(255,255,255,0.85)'} hole={!mapOn ? '#fff' : colors.ink2} />
            <Text style={[styles.segText, !mapOn ? styles.segTextOn : styles.segTextOff]}>場所</Text>
          </Pressable>
        </View>

        {/* filmstrip */}
        <View style={styles.strip}>
          {clips.map((c, i) => (
            <Pressable key={c.id} onPress={() => setSel(i)} style={[styles.stripCell, i === sel && styles.stripCellOn]}>
              {c.thumbUri ? (
                <Image source={{ uri: c.thumbUri }} style={StyleSheet.absoluteFill} />
              ) : (
                <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(255,255,255,0.18)' }]} />
              )}
              <View style={[styles.stripKind, c.kind === 'transit' ? styles.stripTransit : styles.stripSpot]} />
            </Pressable>
          ))}
        </View>

        <FlowBar />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
  topChipWrap: { position: 'absolute', top: 12, left: 0, right: 0, alignItems: 'center' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderColor: 'rgba(255,255,255,0.32)',
    borderWidth: 1,
    borderRadius: 24,
    paddingHorizontal: 15,
    paddingVertical: 9,
  },
  chipDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#fff' },
  chipText: { fontFamily: fonts.jpBold, fontSize: 13, color: '#fff' },

  controls: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 18, paddingBottom: 14 },
  sceneWrap: { alignItems: 'center', marginBottom: 14 },
  sceneTitle: {
    fontFamily: fonts.jpBlack,
    fontSize: 21,
    color: '#fff',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.7)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 12,
  },
  sceneSub: { fontFamily: fonts.arBold, fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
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
  segItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 13,
    borderRadius: 24,
  },
  segItemOn: { backgroundColor: '#fff' },
  segText: { fontSize: 15 },
  segTextOn: { fontFamily: fonts.jpBlack, color: colors.ink },
  segTextOff: { fontFamily: fonts.jpBold, color: 'rgba(255,255,255,0.85)' },

  strip: { flexDirection: 'row', gap: 5, justifyContent: 'center', marginTop: 14 },
  stripCell: { width: 34, height: 46, borderRadius: 6, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.18)' },
  stripCellOn: { borderWidth: 2, borderColor: '#fff' },
  stripKind: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 3 },
  stripTransit: { backgroundColor: '#fff' },
  stripSpot: { backgroundColor: 'rgba(255,255,255,0.4)' },
});
