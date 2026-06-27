import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { colors, fonts } from '../theme';
import { useApp } from '../state/AppContext';
import { Check } from '../components/icons';

export function Screen1MediaSelect() {
  const { clips, busy, pickAndBuild, next } = useApp();
  const photos = clips.filter((c) => c.type === 'photo').length;
  const videos = clips.filter((c) => c.type === 'video').length;

  return (
    <View style={styles.root}>
      {/* header */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>素材をえらぶ</Text>
          <Text style={styles.subtitle}>カメラロールから一括インポート</Text>
        </View>
        <View style={styles.stepChip}>
          <Text style={styles.stepChipText}>STEP 1/6</Text>
        </View>
      </View>

      {/* grid */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.gridPad}
        showsVerticalScrollIndicator={false}
      >
        {clips.length === 0 ? (
          <Pressable style={styles.emptyTile} onPress={pickAndBuild} disabled={busy}>
            {busy ? (
              <ActivityIndicator color={colors.ink} />
            ) : (
              <>
                <Text style={styles.emptyPlus}>＋</Text>
                <Text style={styles.emptyText}>カメラロールから選ぶ</Text>
                <Text style={styles.emptyHint}>写真・動画を複数選択できます</Text>
              </>
            )}
          </Pressable>
        ) : (
          <View style={styles.grid}>
            {clips.map((c, i) => (
              <View key={c.id} style={styles.cell}>
                {c.thumbUri ? (
                  <Image source={{ uri: c.thumbUri }} style={styles.cellImg} />
                ) : (
                  <View style={[styles.cellImg, styles.cellPlaceholder]} />
                )}
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{i + 1}</Text>
                </View>
                {c.type === 'video' && (
                  <View style={styles.videoTag}>
                    <Text style={styles.videoTagText}>▶ 2.0s</Text>
                  </View>
                )}
              </View>
            ))}
            <Pressable style={[styles.cell, styles.addCell]} onPress={pickAndBuild}>
              <Text style={styles.addCellText}>＋</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      {/* footer */}
      <View style={styles.footer}>
        <View style={{ flex: 1 }}>
          <View style={styles.countRow}>
            <Text style={styles.countNum}>{clips.length}</Text>
            <Text style={styles.countLabel}>点を選択中</Text>
          </View>
          <Text style={styles.countMeta}>
            PHOTO {photos} · VIDEO {videos}
          </Text>
        </View>
        <Pressable
          style={[styles.nextBtn, clips.length === 0 && styles.nextBtnOff]}
          onPress={next}
          disabled={clips.length === 0}
        >
          <Text style={styles.nextText}>次へ</Text>
          <Text style={styles.nextArrow}>→</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 20, paddingTop: 8 },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  title: { fontFamily: fonts.jpBlack, fontSize: 31, color: colors.ink, lineHeight: 34 },
  subtitle: { fontFamily: fonts.jpMedium, fontSize: 13, color: colors.textSoft, marginTop: 8 },
  stepChip: {
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  stepChipText: { fontFamily: fonts.monoReg, fontSize: 10, color: colors.textFaint },

  gridPad: { paddingVertical: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cell: {
    width: '31.8%',
    aspectRatio: 1,
    borderRadius: 9,
    overflow: 'hidden',
    backgroundColor: '#E6E5E0',
  },
  cellImg: { width: '100%', height: '100%' },
  cellPlaceholder: { backgroundColor: '#D8D7D1' },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontFamily: fonts.arExtra, fontSize: 12, color: '#fff' },
  videoTag: {
    position: 'absolute',
    bottom: 5,
    left: 6,
    backgroundColor: 'rgba(244,243,239,0.85)',
    borderRadius: 5,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  videoTagText: { fontFamily: fonts.monoReg, fontSize: 9, color: '#1A1A1A' },
  addCell: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.borderLight,
    borderStyle: 'dashed',
    backgroundColor: 'transparent',
  },
  addCellText: { fontFamily: fonts.arMedium, fontSize: 28, color: colors.textFaint },

  emptyTile: {
    height: 320,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: colors.borderLight,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  emptyPlus: { fontFamily: fonts.arMedium, fontSize: 44, color: colors.ink },
  emptyText: { fontFamily: fonts.jpBold, fontSize: 16, color: colors.ink },
  emptyHint: { fontFamily: fonts.jpMedium, fontSize: 12, color: colors.textSoft },

  footer: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 8 },
  countRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  countNum: { fontFamily: fonts.arExtra, fontSize: 24, color: colors.ink },
  countLabel: { fontFamily: fonts.jpBold, fontSize: 14, color: colors.ink },
  countMeta: { fontFamily: fonts.monoReg, fontSize: 10, color: colors.textFaint, marginTop: 4 },
  nextBtn: {
    backgroundColor: colors.ink,
    borderRadius: 30,
    paddingHorizontal: 26,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  nextBtnOff: { opacity: 0.35 },
  nextText: { fontFamily: fonts.jpBlack, fontSize: 16, color: '#fff' },
  nextArrow: { fontFamily: fonts.arBold, fontSize: 16, color: '#fff' },
});
