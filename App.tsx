import React, { useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  ZenKakuGothicNew_400Regular,
  ZenKakuGothicNew_500Medium,
  ZenKakuGothicNew_700Bold,
  ZenKakuGothicNew_900Black,
} from '@expo-google-fonts/zen-kaku-gothic-new';
import {
  Archivo_500Medium,
  Archivo_600SemiBold,
  Archivo_700Bold,
  Archivo_800ExtraBold,
  Archivo_900Black,
} from '@expo-google-fonts/archivo';
import {
  JetBrainsMono_400Regular,
  JetBrainsMono_500Medium,
  JetBrainsMono_700Bold,
} from '@expo-google-fonts/jetbrains-mono';

import { AppProvider, useApp } from './src/state/AppContext';
import { Screen } from './src/components/Screen';
import { colors } from './src/theme';
import { Screen1MediaSelect } from './src/screens/Screen1MediaSelect';
import { Screen2Timeline } from './src/screens/Screen2Timeline';
import { Screen3MapToggle } from './src/screens/Screen3MapToggle';
import { Screen4Subtitle } from './src/screens/Screen4Subtitle';
import { Screen5Route } from './src/screens/Screen5Route';
import { Screen6Export } from './src/screens/Screen6Export';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Router() {
  const { screen } = useApp();

  switch (screen) {
    case 1:
      return (
        <Screen background={colors.light} barStyle="dark">
          <Screen1MediaSelect />
        </Screen>
      );
    case 2:
      return (
        <Screen background={colors.light} barStyle="dark">
          <Screen2Timeline />
        </Screen>
      );
    case 3:
      return (
        <Screen background={colors.ink} barStyle="light" padded={false}>
          <Screen3MapToggle />
        </Screen>
      );
    case 4:
      return (
        <Screen background={colors.ink} barStyle="light" padded={false}>
          <Screen4Subtitle />
        </Screen>
      );
    case 5:
      return (
        <Screen background={colors.ink} barStyle="light" padded={false}>
          <Screen5Route />
        </Screen>
      );
    case 6:
      return (
        <Screen background={colors.ink2} barStyle="light" padded={false}>
          <Screen6Export />
        </Screen>
      );
  }
}

export default function App() {
  const [loaded] = useFonts({
    ZenKakuGothicNew_400Regular,
    ZenKakuGothicNew_500Medium,
    ZenKakuGothicNew_700Bold,
    ZenKakuGothicNew_900Black,
    Archivo_500Medium,
    Archivo_600SemiBold,
    Archivo_700Bold,
    Archivo_800ExtraBold,
    Archivo_900Black,
    JetBrainsMono_400Regular,
    JetBrainsMono_500Medium,
    JetBrainsMono_700Bold,
  });

  const onLayout = useCallback(async () => {
    if (loaded) await SplashScreen.hideAsync().catch(() => {});
  }, [loaded]);

  if (!loaded) return null;

  return (
    <SafeAreaProvider>
      <View style={styles.root} onLayout={onLayout}>
        <AppProvider>
          <Router />
        </AppProvider>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
});
