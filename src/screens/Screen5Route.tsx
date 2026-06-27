import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ActivityIndicator,
  useWindowDimensions,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import { useApp } from '../state/AppContext';
import { RouteMap, MapPlace } from '../components/RouteMap';
import { Search } from '../components/icons';
import { geocodePlace } from '../logic/geo';

export function Screen5Route() {
  const { clips, addManualPlace, resolvePlaceNames, next } = useApp();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    resolvePlaceNames();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const located = clips.filter((c) => c.location);
  const missing = clips.length - located.length;
  const places: MapPlace[] = useMemo(
    () => located.map((c) => ({ point: c.location!, label: c.place })),
    [clips]
  );

  const onSearch = async () => {
    const q = query.trim();
    if (!q) return;
    setSearching(true);
    try {
      const point = await geocodePlace(q);
      if (point) {
        addManualPlace(q, point);
        setQuery('');
      } else {
        Alert.alert('見つかりませんでした', `「${q}」の場所を特定できませんでした。`);
      }
    } finally {
      setSearching(false);
    }
  };

  return (
    <View style={styles.root}>
      {/* minimal transparent route map */}
      <RouteMap
        places={places}
        width={width}
        height={height}
        showGrid
        showLabels
        vehicleAt={located.length > 1 ? 0.55 : undefined}
      />

      {/* search */}
      <View style={[styles.searchWrap, { top: insets.top + 8 }]}>
        <View style={styles.searchBar}>
          <Search size={17} color={colors.ink} />
          <TextInput
            style={styles.searchInput}
            placeholder="場所を検索（例：イスタンブール）"
            placeholderTextColor={colors.textFaint}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={onSearch}
            returnKeyType="search"
          />
          {searching ? (
            <ActivityIndicator size="small" color={colors.ink} />
          ) : query.length > 0 ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <View style={styles.clear}>
                <Text style={styles.clearText}>×</Text>
              </View>
            </Pressable>
          ) : null}
        </View>
        {missing > 0 && (
          <View style={styles.gpsHintRow}>
            <View style={styles.gpsDot} />
            <Text style={styles.gpsHint}>
              GPSなし {missing}件 → 場所を入力してください
            </Text>
          </View>
        )}
      </View>

      {/* bottom card */}
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 18 }]}>
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>ルートを自動生成</Text>
              <Text style={styles.cardSub}>Exif位置情報から自動プロット</Text>
            </View>
            <View style={styles.countCol}>
              <Text style={styles.countNum}>{String(located.length).padStart(2, '0')}</Text>
              <Text style={styles.countLabel}>地点</Text>
            </View>
          </View>
          <Pressable style={styles.approve} onPress={next}>
            <Text style={styles.approveText}>ルートを承認</Text>
            <Text style={styles.approveArrow}>→</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
  searchWrap: { position: 'absolute', top: 8, left: 18, right: 18 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 16,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  searchInput: { flex: 1, fontFamily: fonts.jpBold, fontSize: 15, color: colors.ink, padding: 0 },
  clear: { width: 20, height: 20, borderRadius: 10, backgroundColor: colors.panel, alignItems: 'center', justifyContent: 'center' },
  clearText: { fontFamily: fonts.arBold, fontSize: 13, color: colors.textMid, lineHeight: 15 },
  gpsHintRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 9, paddingLeft: 4 },
  gpsDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.7)' },
  gpsHint: { fontFamily: fonts.jpMedium, fontSize: 11, color: 'rgba(255,255,255,0.8)' },

  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 18 },
  card: {
    backgroundColor: 'rgba(20,20,20,0.72)',
    borderColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderRadius: 22,
    padding: 18,
  },
  cardHead: { flexDirection: 'row', alignItems: 'flex-start' },
  cardTitle: { fontFamily: fonts.jpBlack, fontSize: 18, color: '#fff' },
  cardSub: { fontFamily: fonts.jpMedium, fontSize: 12, color: 'rgba(255,255,255,0.65)', marginTop: 4 },
  countCol: { alignItems: 'flex-end' },
  countNum: { fontFamily: fonts.arExtra, fontSize: 26, color: '#fff', lineHeight: 26 },
  countLabel: { fontFamily: fonts.monoReg, fontSize: 9, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  approve: {
    backgroundColor: '#fff',
    borderRadius: 24,
    paddingVertical: 14,
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  approveText: { fontFamily: fonts.jpBlack, fontSize: 15, color: colors.ink },
  approveArrow: { fontFamily: fonts.arBold, fontSize: 15, color: colors.ink },
});
