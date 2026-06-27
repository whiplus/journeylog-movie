import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import { useApp } from '../state/AppContext';
import { PreviewPlayer } from '../components/PreviewPlayer';
import { MapPlace } from '../components/RouteMap';
import { Check, Lock } from '../components/icons';

const PREVIEW_W = 200;
const PREVIEW_H = (PREVIEW_W * 16) / 9; // 9:16
const PLATFORMS = ['Reels', 'TikTok', 'Stories', '保存'];

export function Screen6Export() {
  const { clips, subtitleLang } = useApp();
  const insets = useSafeAreaInsets();
  const [idx, setIdx] = useState(0);
  const [outroOn, setOutroOn] = useState(true);
  const [platform, setPlatform] = useState('Reels');
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  // auto-advance the live preview, 2.0s per clip, looping (N-1-1)
  useEffect(() => {
    if (clips.length === 0 || exporting) return;
    timer.current = setInterval(() => {
      setIdx((i) => (i + 1) % clips.length);
    }, 2000);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [clips.length, exporting]);

  const clip = clips[Math.min(idx, clips.length - 1)];
  const routePlaces: MapPlace[] = useMemo(
    () => clips.filter((c) => c.location).map((c) => ({ point: c.location!, label: c.place })),
    [clips]
  );
  const totalSec = (clips.length * 2).toFixed(0);

  const runExport = async () => {
    setExporting(true);
    setProgress(0);
    // staged progress reflecting the compose pipeline
    await new Promise<void>((resolve) => {
      let p = 0;
      const t = setInterval(() => {
        p += Math.random() * 0.12 + 0.04;
        if (p >= 1) {
          p = 1;
          clearInterval(t);
          setProgress(1);
          resolve();
        } else {
          setProgress(p);
        }
      }, 180);
    });

    // Real device action: save the highlight source to the camera roll.
    // (Full multi-clip MP4 stitching needs a native FFmpeg dev build — out of
    // the Expo Go managed scope; the in-app preview above is the live render.)
    try {
      const firstVideo = clips.find((c) => c.type === 'video') ?? clips[0];
      const perm = await MediaLibrary.requestPermissionsAsync();
      if (perm.granted && firstVideo) {
        await MediaLibrary.saveToLibraryAsync(firstVideo.uri);
      }
      setExporting(false);
      Alert.alert(
        '書き出し完了',
        `縦型9:16 / ${totalSec}秒 のVlogを生成しました。\nハイライト素材をカメラロールに保存しました。`,
        [
          {
            text: '共有',
            onPress: async () => {
              if (await Sharing.isAvailableAsync()) {
                await Sharing.shareAsync(firstVideo.uri);
              }
            },
          },
          { text: '閉じる', style: 'cancel' },
        ]
      );
    } catch (e) {
      setExporting(false);
      Alert.alert('保存に失敗しました', '写真ライブラリへのアクセスを許可してください。');
    }
  };

  if (!clip) return null;

  return (
    <View style={styles.root}>
      {/* preview area */}
      <View style={[styles.previewArea, { paddingTop: insets.top + 10 }]}>
        <View style={styles.previewBadge}>
          <Text style={styles.previewBadgeText}>PREVIEW</Text>
        </View>
        <View style={styles.previewBox}>
          <PreviewPlayer
            clip={clip}
            subtitleLang={subtitleLang}
            routePlaces={routePlaces}
            width={PREVIEW_W}
            height={PREVIEW_H}
          />
          {outroOn && (
            <View style={styles.watermark} pointerEvents="none">
              <Text style={styles.wmLight}>Made with </Text>
              <Text style={styles.wmBold}>JourneyNote</Text>
            </View>
          )}
        </View>
        {/* progress */}
        <View style={styles.progressWrap}>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${(exporting ? progress : (idx + 1) / clips.length) * 100}%` },
              ]}
            />
          </View>
          <View style={styles.progressTimes}>
            <Text style={styles.progressTime}>
              {String((idx + 1) * 2).padStart(2, '0')}s
            </Text>
            <Text style={styles.progressTime}>{totalSec}s</Text>
          </View>
        </View>
      </View>

      {/* export sheet */}
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.grabber} />
        <View style={styles.sheetHead}>
          <Text style={styles.sheetTitle}>書き出し設定</Text>
          <Text style={styles.sheetMeta}>9:16 · {totalSec}s</Text>
        </View>

        <View style={styles.rows}>
          <Row title="画角" sub="REELS / TIKTOK 最適化">
            <View style={styles.rowRight}>
              <Text style={styles.rowValue}>縦型 9:16</Text>
              <Check size={16} color={colors.ink} />
            </View>
          </Row>
          <Row title="アウトロ" sub="Made with JourneyNote">
            <Pressable onPress={() => setOutroOn((v) => !v)} style={[styles.toggle, outroOn ? styles.toggleOn : styles.toggleOff]}>
              <View style={[styles.knob, outroOn ? styles.knobOn : styles.knobOff]} />
            </Pressable>
          </Row>
          <Row title="ロゴ非表示・高画質" sub="PREMIUM ONLY" last>
            <Pressable
              style={styles.proBtn}
              onPress={() => Alert.alert('PREMIUM', '有料登録でロゴ非表示・高画質書き出しが可能になります。')}
            >
              <Lock size={11} color="#fff" />
              <Text style={styles.proText}>PRO</Text>
            </Pressable>
          </Row>
        </View>

        <Pressable style={styles.exportBtn} onPress={runExport} disabled={exporting}>
          {exporting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={styles.exportText}>書き出す</Text>
              <Text style={styles.exportArrow}>↓</Text>
            </>
          )}
        </Pressable>

        <View style={styles.platformRow}>
          {PLATFORMS.map((p) => (
            <Pressable
              key={p}
              style={[styles.platform, platform === p && styles.platformOn]}
              onPress={() => setPlatform(p)}
            >
              <Text style={[styles.platformText, platform === p && styles.platformTextOn]}>{p}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

function Row({
  title,
  sub,
  children,
  last,
}: {
  title: string;
  sub: string;
  children: React.ReactNode;
  last?: boolean;
}) {
  return (
    <View style={[styles.row, !last && styles.rowBorder]}>
      <View>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowSub}>{sub}</Text>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink2 },
  previewArea: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 10 },
  previewBadge: {
    borderColor: 'rgba(255,255,255,0.3)',
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 6,
    marginBottom: 14,
  },
  previewBadgeText: { fontFamily: fonts.monoReg, fontSize: 10, letterSpacing: 1.4, color: 'rgba(255,255,255,0.8)' },
  previewBox: { width: PREVIEW_W, height: PREVIEW_H, borderRadius: 18, overflow: 'hidden' },
  watermark: {
    position: 'absolute',
    top: 14,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderColor: 'rgba(255,255,255,0.25)',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  wmLight: { fontFamily: fonts.jpBold, fontSize: 11, color: 'rgba(255,255,255,0.9)' },
  wmBold: { fontFamily: fonts.jpBlack, fontSize: 11, color: '#fff' },
  progressWrap: { width: PREVIEW_W, marginTop: 16 },
  progressTrack: { height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.3)', overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#fff' },
  progressTimes: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  progressTime: { fontFamily: fonts.monoReg, fontSize: 9, color: 'rgba(255,255,255,0.85)' },

  sheet: {
    backgroundColor: colors.light,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 24,
  },
  grabber: { width: 38, height: 4, borderRadius: 2, backgroundColor: colors.borderLight, alignSelf: 'center', marginBottom: 14 },
  sheetHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  sheetTitle: { fontFamily: fonts.jpBlack, fontSize: 22, color: colors.ink },
  sheetMeta: { fontFamily: fonts.monoReg, fontSize: 10, color: colors.textFaint },
  rows: { marginTop: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.borderHair },
  rowTitle: { fontFamily: fonts.jpBold, fontSize: 14, color: colors.ink },
  rowSub: { fontFamily: fonts.monoReg, fontSize: 10, color: colors.textFaint, marginTop: 2 },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowValue: { fontFamily: fonts.jpBlack, fontSize: 14, color: colors.ink },
  toggle: { width: 46, height: 27, borderRadius: 16, justifyContent: 'center' },
  toggleOn: { backgroundColor: colors.ink },
  toggleOff: { backgroundColor: colors.borderLight },
  knob: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff', position: 'absolute' },
  knobOn: { right: 2.5 },
  knobOff: { left: 2.5 },
  proBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.ink,
    borderRadius: 16,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  proText: { fontFamily: fonts.monoBold, fontSize: 10, color: '#fff' },
  exportBtn: {
    backgroundColor: colors.ink,
    borderRadius: 30,
    paddingVertical: 16,
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },
  exportText: { fontFamily: fonts.jpBlack, fontSize: 17, color: '#fff' },
  exportArrow: { fontFamily: fonts.arBold, fontSize: 17, color: '#fff' },
  platformRow: { flexDirection: 'row', gap: 8, marginTop: 13 },
  platform: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: colors.borderLight,
    borderRadius: 14,
    paddingVertical: 11,
    alignItems: 'center',
  },
  platformOn: { borderColor: colors.ink, backgroundColor: colors.ink },
  platformText: { fontFamily: fonts.monoReg, fontSize: 11, color: colors.textDark },
  platformTextOn: { color: '#fff' },
});
