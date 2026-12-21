import {
    useEffect,
} from 'react';

import {
    StyleSheet,
    Text,
    View,
} from 'react-native';

import Svg, {
    Circle,
} from 'react-native-svg';

import Animated, {
    Easing,
    useAnimatedProps,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';

interface Props {
  consumed: number;
  target: number;
  size?: number;
}

const AnimatedCircle =
  Animated.createAnimatedComponent(Circle);

export default function CalorieRing({

  consumed,

  target,

  size = 230,

}: Props) {

  const radius = 92;

  const circumference =
    2 * Math.PI * radius;

  const hasTarget =
    Number.isFinite(target) &&
    target > 0;

  const percentage = hasTarget

    ? Math.min(
        Math.max(consumed / target, 0),
        1
      )

    : 0;

  const progress = useSharedValue(0);

  useEffect(() => {

    progress.value = withTiming(

      percentage,

      {

        duration: 850,

        easing: Easing.out(Easing.cubic),
      }
    );

  }, [percentage, progress]);

  const animatedProps = useAnimatedProps(
    () => ({

      strokeDashoffset:
        circumference *
        (1 - progress.value),

      opacity:
        progress.value > 0 ? 1 : 0,
    })
  );

  return (

    <View
      style={{
        width: size,
        height: size,
      }}
    >

      <Svg
        width={size}
        height={size}
        viewBox="0 0 220 220"
      >

        <Circle
          cx={110}
          cy={110}
          r={radius}
          stroke="#343B34"
          strokeWidth={13}
          fill="none"
        />

        <AnimatedCircle
          cx={110}
          cy={110}
          r={radius}
          stroke="#B6F43B"
          strokeWidth={13}
          strokeLinecap="round"
          strokeDasharray={
            `${circumference} ${circumference}`
          }
          rotation={-90}
          originX={110}
          originY={110}
          fill="none"
          animatedProps={animatedProps}
        />

      </Svg>

      <View
        pointerEvents="none"
        style={styles.center}
      >

        <Text style={styles.label}>
          CONSUMED
        </Text>

        <Text
          style={styles.value}
          adjustsFontSizeToFit
          numberOfLines={1}
        >
          {Math.round(consumed).toLocaleString('en-IN')}
        </Text>

        <Text style={styles.target}>
          {hasTarget
            ? `of ${Math.round(target)} kcal`
            : 'kcal logged'}
        </Text>

      </View>

    </View>
  );
}

const styles = StyleSheet.create({

  center: {

    ...StyleSheet.absoluteFill,

    justifyContent: 'center',

    alignItems: 'center',

    paddingHorizontal: 35,

    gap: 4,
  },

  label: {

    color: '#A4AAA5',

    fontFamily: 'Inter_600SemiBold',

    fontSize: 11,

    letterSpacing: 1.5,
  },

  value: {

    color: '#F5F7F5',

    fontFamily: 'SpaceGrotesk_700Bold',

    fontSize: 44,
  },

  target: {

    color: '#B6F43B',

    fontFamily: 'Inter_600SemiBold',

    fontSize: 13,
  },
});