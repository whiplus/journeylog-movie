import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { colors, fonts } from '../theme';
import { useApp } from '../state/AppContext';

/**
 * Minimal shared flow navigation: back / next chevrons + 6 step dots.
 * `tint` adapts it to light or dark screen backgrounds.
 */
export function FlowBar({
  tint = 'light',
  nextLabel,
  onNext,
  hideNext = false,
}: {
  tint?: 'light' | 'dark';
  nextLabel?: string;
  onNext?: () => void;
  hideNext?: boolean;
}) {
  const { screen, next, back } = useApp();
  const fg = tint === 'dark' ? '#fff' : colors.ink;
  const faint = tint === 'dark' ? 'rgba(255,255,255,0.3)' : colors.borderLight;

  return (
    <View style={styles.row}>
      <Pressable
        style={[styles.chev, { opacity: screen === 1 ? 0.25 : 1 }]}
        onPress={back}
        disabled={screen === 1}
        hitSlop={10}
      >
        <Text style={[styles.chevText, { color: fg }]}>‹</Text>
      </Pressable>

      <View style={styles.dots}>
        {[1, 2, 3, 4, 5, 6].map((d) => (
          <View
            key={d}
            style={[
              styles.dot,
              { backgroundColor: d === screen ? fg : faint, width: d === screen ? 18 : 6 },
            ]}
          />
        ))}
      </View>

      {hideNext ? (
        <View style={styles.chev} />
      ) : (
        <Pressable
          style={[styles.chev, { opacity: screen === 6 ? 0.25 : 1 }]}
          onPress={onNext ?? next}
          disabled={screen === 6 && !onNext}
          hitSlop={10}
        >
          {nextLabel ? (
            <Text style={[styles.nextLabel, { color: fg }]}>{nextLabel}</Text>
          ) : (
            <Text style={[styles.chevText, { color: fg }]}>›</Text>
          )}
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 14,
    paddingHorizontal: 4,
  },
  chev: { minWidth: 44, alignItems: 'center', justifyContent: 'center', height: 28 },
  chevText: { fontFamily: fonts.arBold, fontSize: 26, lineHeight: 28 },
  nextLabel: { fontFamily: fonts.jpBold, fontSize: 13 },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { height: 6, borderRadius: 3 },
});
