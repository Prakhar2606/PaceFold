import { useEffect } from 'react';

import {
    StyleSheet,
    Text,
    View,
} from 'react-native';

import Svg, { Circle } from 'react-native-svg';

import Animated, {
    Easing,
    useAnimatedProps,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';

const AnimatedCircle =
  Animated.createAnimatedComponent(Circle);

interface SessionRingProps {
  value: string;
  label: string;
  progress: number;
  color?: string;
  size?: number;
}

export default function SessionRing({
  value,
  label,
  progress,
  color = '#B6F43B',
  size = 250,
}: SessionRingProps) {

  const strokeWidth = 13;

  const radius = (size - strokeWidth - 8) / 2;

  const center = size / 2;

  const circumference = 2 * Math.PI * radius;

  const safeProgress = Number.isFinite(progress)
    ? Math.max(0, Math.min(1, progress))
    : 0;

  const animatedProgress = useSharedValue(
    safeProgress
  );

  useEffect(() => {

    animatedProgress.value = withTiming(
      safeProgress,
      {
        duration: 350,
        easing: Easing.out(Easing.cubic),
      }
    );

  }, [safeProgress, animatedProgress]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset:
      circumference *
      (1 - animatedProgress.value),

    opacity:
      animatedProgress.value > 0 ? 1 : 0,
  }));

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
        },
      ]}
      accessible
      accessibilityLabel={`${value}, ${label}`}
    >

      <Svg
        width={size}
        height={size}
      >

        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke="#29342A"
          strokeWidth={strokeWidth}
          fill="none"
        />

        <AnimatedCircle
          cx={center}
          cy={center}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={[
            circumference,
            circumference,
          ]}
          animatedProps={animatedProps}
          rotation={-90}
          originX={center}
          originY={center}
          fill="none"
        />

      </Svg>

      <View
        pointerEvents="none"
        style={styles.center}
      >

        <Text
          style={[
            styles.value,
            {
              fontSize: value.length > 4
                ? size * 0.21
                : size * 0.27,
            },
          ]}
        >
          {value}
        </Text>

        <Text style={styles.label}>
          {label}
        </Text>

      </View>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  center: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },

  value: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontVariant: ['tabular-nums'],
    letterSpacing: -2,
  },

  label: {
    color: '#A4AAA5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
    letterSpacing: 1.5,
    textAlign: 'center',
  },
});