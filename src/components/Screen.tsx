import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Full-screen page wrapper. On a real device the OS supplies the notch /
 * status bar / home indicator that the mockup drew as chrome, so we only
 * manage the safe-area padding, background colour and status-bar style.
 */
export function Screen({
  children,
  background,
  barStyle = 'dark',
  padded = true,
  style,
}: {
  children: React.ReactNode;
  background: string;
  barStyle?: 'light' | 'dark';
  padded?: boolean;
  style?: ViewStyle;
}) {
  const insets = useSafeAreaInsets();
  // padded screens sit inside the safe area; bleed screens (padded=false) draw
  // edge-to-edge and manage insets themselves (see useSafeAreaInsets in screens).
  return (
    <View style={[styles.root, { backgroundColor: background }, style]}>
      <StatusBar style={barStyle === 'light' ? 'light' : 'dark'} />
      <View
        style={{
          flex: 1,
          paddingTop: padded ? insets.top + 4 : 0,
          paddingBottom: padded ? Math.max(insets.bottom, 12) : 0,
        }}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
