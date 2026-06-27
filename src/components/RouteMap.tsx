import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Line } from 'react-native-svg';
import { GeoPoint } from '../types';
import { projectPoints } from '../logic/geo';
import { colors, fonts } from '../theme';
import { Vehicle } from './icons';

const AnimatedPath = Animated.createAnimatedComponent(Path);

export interface MapPlace {
  point: GeoPoint;
  label?: string;
}

/**
 * F-5: the single minimal transparent map theme — white route + grid on a
 * near-black backdrop, projected from real coordinates. `vehicleAt` (0..1)
 * places the moving vehicle marker along the route for transit scenes.
 */
export function RouteMap({
  places,
  width,
  height,
  showGrid = true,
  showLabels = true,
  vehicleAt,
}: {
  places: MapPlace[];
  width: number;
  height: number;
  showGrid?: boolean;
  showLabels?: boolean;
  vehicleAt?: number; // 0..1 fraction of the route
}) {
  const dash = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(dash, {
        toValue: -42,
        duration: 1700,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [dash]);

  const pts = projectPoints(places.map((p) => p.point));
  const screen = pts.map((p) => ({ x: p.x * width, y: p.y * height }));

  const pathD =
    screen.length >= 2
      ? screen
          .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
          .join(' ')
      : '';

  // interpolate the vehicle position along straight segments
  let vehicle: { x: number; y: number } | null = null;
  if (vehicleAt != null && screen.length >= 2) {
    const segCount = screen.length - 1;
    const t = Math.max(0, Math.min(0.999, vehicleAt)) * segCount;
    const seg = Math.floor(t);
    const f = t - seg;
    const a = screen[seg];
    const b = screen[seg + 1];
    vehicle = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
  }

  return (
    <View style={{ width, height }}>
      {showGrid && (
        <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
          {[0.25, 0.5, 0.75].map((g) => (
            <Line
              key={`h${g}`}
              x1={0}
              y1={height * g}
              x2={width}
              y2={height * g}
              stroke="#fff"
              strokeWidth={1}
              strokeDasharray="1 9"
              opacity={0.22}
            />
          ))}
          {[0.34, 0.68].map((g) => (
            <Line
              key={`v${g}`}
              x1={width * g}
              y1={0}
              x2={width * g}
              y2={height}
              stroke="#fff"
              strokeWidth={1}
              strokeDasharray="1 9"
              opacity={0.18}
            />
          ))}
        </Svg>
      )}

      {pathD !== '' && (
        <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
          <AnimatedPath
            d={pathD}
            fill="none"
            stroke="#fff"
            strokeWidth={3}
            strokeLinecap="round"
            strokeDasharray="2 13"
            strokeDashoffset={dash as unknown as number}
            opacity={0.96}
          />
          {screen.map((p, i) => {
            const isEnd = i === screen.length - 1;
            return (
              <Circle
                key={i}
                cx={p.x}
                cy={p.y}
                r={isEnd ? 7 : 5}
                fill={isEnd ? colors.ink : '#fff'}
                stroke="#fff"
                strokeWidth={isEnd ? 3 : 0}
              />
            );
          })}
        </Svg>
      )}

      {showLabels &&
        places.map((pl, i) =>
          pl.label ? (
            <View
              key={i}
              pointerEvents="none"
              style={[
                styles.label,
                {
                  left: screen[i].x,
                  top: screen[i].y + 12,
                },
              ]}
            >
              <Text style={styles.labelText} numberOfLines={1}>
                {pl.label}
              </Text>
            </View>
          ) : null
        )}

      {vehicle && (
        <View
          pointerEvents="none"
          style={[styles.vehicle, { left: vehicle.x - 20, top: vehicle.y - 20 }]}
        >
          <Vehicle size={20} color="#fff" accent={colors.ink} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    position: 'absolute',
    transform: [{ translateX: -40 }],
    width: 80,
    alignItems: 'center',
  },
  labelText: {
    fontFamily: fonts.jpBold,
    fontSize: 10,
    color: '#fff',
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderColor: 'rgba(255,255,255,0.25)',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 14,
    overflow: 'hidden',
  },
  vehicle: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.ink,
    borderColor: '#fff',
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
