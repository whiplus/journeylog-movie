import React from 'react';
import Svg, { Path, Rect, Circle, Line } from 'react-native-svg';

type P = { size?: number; color?: string };

export const Check = ({ size = 15, color = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M5 13l4 4 10-11"
      stroke={color}
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const Play = ({ size = 22, color = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M8 5v14l11-7z" fill={color} />
  </Svg>
);

export const Vehicle = ({ size = 20, color = '#fff', accent = '#0A0A0A' }: P & { accent?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x={5} y={6} width={14} height={9} rx={2.5} fill={color} />
    <Rect x={7.5} y={8.5} width={9} height={2} rx={1} fill={accent} />
    <Circle cx={8.5} cy={18} r={1.6} fill={color} />
    <Circle cx={15.5} cy={18} r={1.6} fill={color} />
  </Svg>
);

export const Pin = ({ size = 15, color = 'rgba(255,255,255,0.9)', hole = '#1C1C1C' }: P & { hole?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M12 2C7.6 2 4 5.6 4 10c0 6 8 12 8 12s8-6 8-12c0-4.4-3.6-8-8-8z"
      fill={color}
    />
    <Circle cx={12} cy={10} r={3} fill={hole} />
  </Svg>
);

export const ArrowMove = ({ size = 16, color = '#0A0A0A' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M4 12h12M13 7l5 5-5 5"
      stroke={color}
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const Search = ({ size = 17, color = '#0A0A0A' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx={11} cy={11} r={7} stroke={color} strokeWidth={2.4} />
    <Path d="M21 21l-4.3-4.3" stroke={color} strokeWidth={2.4} strokeLinecap="round" />
  </Svg>
);

export const Lock = ({ size = 11, color = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x={5} y={11} width={14} height={9} rx={2} fill={color} />
    <Path d="M8 11V8a4 4 0 018 0v3" stroke={color} strokeWidth={2} />
  </Svg>
);

/** Battery / signal cluster used in the status bar. */
export const Signal = ({ color = '#0A0A0A' }: P) => (
  <Svg width={18} height={11} viewBox="0 0 18 11">
    <Rect x={0} y={7} width={3} height={4} rx={1} fill={color} />
    <Rect x={5} y={5} width={3} height={6} rx={1} fill={color} />
    <Rect x={10} y={3} width={3} height={8} rx={1} fill={color} />
    <Rect x={15} y={0} width={3} height={11} rx={1} fill={color} />
  </Svg>
);
