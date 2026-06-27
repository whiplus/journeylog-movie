import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Image, Pressable, ScrollView } from 'react-native';
import { colors, fonts } from '../theme';
import { useApp } from '../state/AppContext';
import { Check, Play } from '../components/icons';

export function Screen2Timeline() {
  const { clips, next, back } = useApp();
  const totalSec = (clips.length * 2).toFixed(1);
  const hero = clips[0];

  // group consecutive clips by calendar day for the DAY markers
  const days = useMemo(() => {
    const map = new Map<string, number>();
    clips.forEach((c) => {
      const key = new Date(c.creationTime).toDateString();
      map.set(key, (map.get(key) ?? 0) + 1);
    });
    return [...map.keys()];
  }, [clips]);

  const heroDate = hero ? new Date(hero.creationTime) : null;
  const heroLabel = heroDate
    ? `DAY 01 · ${String(heroDate.getHours()).padStart(2, '0')}:${String(
        heroDate.getMinutes()
      ).padStart(2, '0')}`
    : 'DAY 01';

  return (
    <View style={styles.root}>
      <View style={styles.headRow}>
        <View style={styles.checkCircle}>
          <Check size={15} color="#fff" />
        </View>
        <Text style={styles.title}>自動編集 完了</Text>
      </View>
      <Text style={styles.subtitle}>
        全クリップを2.0秒にトリミング・撮影順に整列しました
      </Text>

      {/* hero preview */}
      <View style={styles.heroWrap}>
        <View style={styles.hero}>
          {hero?.thumbUri ? (
            <Image source={{ uri: hero.thumbUri }} style={StyleSheet.absoluteFill} />
          ) : null}
          <View style={styles.heroChip}>
            <Text style={styles.heroChipText}>{heroLabel}</Text>
          </View>
          <View style={styles.heroPlay}>
            <View style={styles.heroPlayBtn}>
              <Play size={22} color="#fff" />
            </View>
          </View>
          <View style={styles.heroBar}>
            <View style={styles.heroBarTrack}>
              <View style={[styles.heroBarFill, { width: '38%' }]} />
            </View>
            <View style={styles.heroBarTimes}>
              <Text style={styles.heroBarTime}>0:00</Text>
              <Text style={styles.heroBarTime}>0:02</Text>
            </View>
          </View>
        </View>
      </View>

      {/* timeline header */}
      <View style={styles.tlHead}>
        <Text style={styles.tlTitle}>タイムライン</Text>
        <Text style={styles.tlMeta}>
          {clips.length} CLIPS · {totalSec}s
        </Text>
      </View>

      {/* timeline strip */}
      <View style={styles.tlStripWrap}>
        <View style={styles.playhead} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.tlStrip}>
            {clips.map((c) => (
              <View key={c.id} style={styles.tlClip}>
                {c.thumbUri ? (
                  <Image source={{ uri: c.thumbUri }} style={StyleSheet.absoluteFill} />
                ) : (
                  <View style={[StyleSheet.absoluteFill, styles.tlClipDark]} />
                )}
                <View style={styles.tlClipTag}>
                  <Text style={styles.tlClipTagText}>2.0s</Text>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
      <View style={styles.dayRow}>
        {days.map((d, i) => (
          <React.Fragment key={d}>
            <Text style={styles.dayActive}>DAY {String(i + 1).padStart(2, '0')}</Text>
            {i < days.length - 1 && <Text style={styles.dayDash}>————</Text>}
          </React.Fragment>
        ))}
      </View>

      {/* footer */}
      <View style={styles.footer}>
        <View style={styles.note}>
          <View style={styles.noteDot} />
          <Text style={styles.noteText}>撮影日時の古い順に自動整列</Text>
        </View>
        <Pressable style={styles.nextBtn} onPress={next}>
          <Text style={styles.nextText}>次へ</Text>
          <Text style={styles.nextArrow}>→</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 20, paddingTop: 6 },
  headRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  checkCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontFamily: fonts.jpBlack, fontSize: 26, color: colors.ink },
  subtitle: { fontFamily: fonts.jpMedium, fontSize: 13, color: colors.textSoft, marginTop: 8 },

  heroWrap: { alignItems: 'center', marginTop: 18 },
  hero: {
    width: 158,
    height: 281,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: colors.ink2,
  },
  heroChip: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderColor: 'rgba(255,255,255,0.25)',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  heroChipText: { fontFamily: fonts.monoReg, fontSize: 9, color: '#fff' },
  heroPlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroPlayBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderColor: 'rgba(255,255,255,0.6)',
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBar: { position: 'absolute', bottom: 14, left: 12, right: 12 },
  heroBarTrack: { height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.3)', overflow: 'hidden' },
  heroBarFill: { height: '100%', backgroundColor: '#fff' },
  heroBarTimes: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  heroBarTime: { fontFamily: fonts.monoReg, fontSize: 8, color: 'rgba(255,255,255,0.85)' },

  tlHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 20 },
  tlTitle: { fontFamily: fonts.jpBold, fontSize: 13, color: colors.ink },
  tlMeta: { fontFamily: fonts.monoReg, fontSize: 10, color: colors.textFaint },

  tlStripWrap: { marginTop: 10 },
  playhead: {
    position: 'absolute',
    top: -4,
    bottom: -4,
    left: '31%',
    width: 2,
    backgroundColor: colors.ink,
    zIndex: 4,
  },
  tlStrip: { flexDirection: 'row', gap: 5 },
  tlClip: { width: 56, height: 84, borderRadius: 8, overflow: 'hidden', backgroundColor: colors.ink2 },
  tlClipDark: { backgroundColor: colors.ink2 },
  tlClipTag: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: '#fff',
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  tlClipTagText: { fontFamily: fonts.arExtra, fontSize: 9, color: colors.ink },
  dayRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  dayActive: {
    fontFamily: fonts.monoReg,
    fontSize: 9,
    color: colors.ink,
    borderBottomWidth: 2,
    borderBottomColor: colors.ink,
    paddingBottom: 2,
  },
  dayDash: { fontFamily: fonts.monoReg, fontSize: 9, color: colors.textFaint },

  footer: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 'auto', paddingTop: 16 },
  note: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.panel,
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  noteDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.ink },
  noteText: { fontFamily: fonts.jpMedium, fontSize: 11, color: colors.textMid, flex: 1 },
  nextBtn: {
    backgroundColor: colors.ink,
    borderRadius: 30,
    paddingHorizontal: 22,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  nextText: { fontFamily: fonts.jpBlack, fontSize: 16, color: '#fff' },
  nextArrow: { fontFamily: fonts.arBold, fontSize: 16, color: '#fff' },
});
