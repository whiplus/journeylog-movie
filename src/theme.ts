// Design tokens extracted from "JourneyLog Movie UI.dc.html"
export const colors = {
  canvas: '#D9D8D3',
  light: '#F4F3EF',
  panel: '#ECEBE6',
  ink: '#0A0A0A',
  ink2: '#1C1C1C',
  ink3: '#0E0E0E',
  ink4: '#111111',
  white: '#FFFFFF',
  textMid: '#56564F',
  textSoft: '#8A8A85',
  textFaint: '#9A9A95',
  textDark: '#3A3A36',
  textMono: '#6B6B66',
  borderLight: '#D6D6D0',
  borderHair: '#E4E3DE',
};

// Font family identifiers (must match the keys loaded via useFonts in App.tsx)
export const fonts = {
  // Zen Kaku Gothic New — Japanese UI
  jpRegular: 'ZenKakuGothicNew_400Regular',
  jpMedium: 'ZenKakuGothicNew_500Medium',
  jpBold: 'ZenKakuGothicNew_700Bold',
  jpBlack: 'ZenKakuGothicNew_900Black',
  // Archivo — latin display
  arMedium: 'Archivo_500Medium',
  arSemi: 'Archivo_600SemiBold',
  arBold: 'Archivo_700Bold',
  arExtra: 'Archivo_800ExtraBold',
  arBlack: 'Archivo_900Black',
  // JetBrains Mono — labels / codes
  monoReg: 'JetBrainsMono_400Regular',
  monoMed: 'JetBrainsMono_500Medium',
  monoBold: 'JetBrainsMono_700Bold',
};

// 9:16 phone canvas used across screens (matches the 353×790 inner frame ratio)
export const PHONE = { width: 353, height: 790, radius: 44 };
