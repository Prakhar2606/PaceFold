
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

import {
    Activity,
    Flame,
    Footprints,
    Moon,
} from 'lucide-react-native';

const AnimatedCircle =
  Animated.createAnimatedComponent(Circle);

interface RingProps {
  radius: number;
  progress: number;
  color: string;
}

function Ring({
  radius,
  progress,
  color,
}: RingProps) {
  const circumference =
    2 * Math.PI * radius;

  const animatedProgress = useSharedValue(0);

  useEffect(() => {
    animatedProgress.value = withTiming(
      Math.min(Math.max(progress, 0), 1),
      {
        duration: 1400,
        easing: Easing.out(Easing.cubic),
      }
    );
  }, [progress, animatedProgress]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset:
      circumference *
      (1 - animatedProgress.value),
  }));

  return (
    <>
      <Circle
        cx={110}
        cy={110}
        r={radius}
        stroke={color}
        strokeOpacity={0.12}
        strokeWidth={12}
        fill="none"
      />

      <AnimatedCircle
        cx={110}
        cy={110}
        r={radius}
        stroke={color}
        strokeWidth={12}
        strokeLinecap="round"
        strokeDasharray={[
          circumference,
          circumference,
        ]}
        animatedProps={animatedProps}
        rotation={-90}
        originX={110}
        originY={110}
        opacity={progress > 0 ? 1 : 0}
        fill="none"
      />
    </>
  );
}

interface ActivityRingsProps {
  steps?: number | null;
  calories?: number | null;
  sleep?: number | null;
  stepGoal?: number;
  calorieGoal?: number;
  sleepGoal?: number;
}

export default function ActivityRings({
  steps = null,
  calories = null,
  sleep = null,
  stepGoal = 8000,
  calorieGoal = 400,
  sleepGoal = 8,
}: ActivityRingsProps) {
  const metrics = [
    {
      value: steps,
      goal: stepGoal,
      color: '#B6F43B',
      radius: 94,
    },
    {
      value: calories,
      goal: calorieGoal,
      color: '#F3A85B',
      radius: 74,
    },
    {
      value: sleep,
      goal: sleepGoal,
      color: '#69D9C3',
      radius: 54,
    },
  ];

  const allAvailable = metrics.every(
    (metric) => metric.value !== null
  );

  const completion = allAvailable
    ? Math.round(
        metrics.reduce(
          (total, metric) =>
            total +
            Math.min(
              Math.max(
                (metric.value ?? 0) /
                  Math.max(metric.goal, 1),
                0
              ),
              1
            ),
          0
        ) / 3 * 100
      )
    : null;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.heading}>
          Daily activity
        </Text>

        <Activity
          size={22}
          color="#B6F43B"
        />
      </View>

      <View style={styles.ringContainer}>
        <Svg
          width={220}
          height={220}
          viewBox="0 0 220 220"
        >
          {metrics.map((metric) => (
            <Ring
              key={metric.radius}
              radius={metric.radius}
              progress={
                (metric.value ?? 0) /
                Math.max(metric.goal, 1)
              }
              color={metric.color}
            />
          ))}
        </Svg>

        <View
          pointerEvents="none"
          style={styles.center}
        >
          <Text style={styles.percentage}>
            {completion === null
              ? '--'
              : `${completion}%`}
          </Text>

          <Text style={styles.centerLabel}>
            DAILY GOALS
          </Text>
        </View>
      </View>

      <View style={styles.metrics}>
        <View style={styles.metric}>
          <Footprints
            size={23}
            color="#B6F43B"
          />

          <Text style={styles.value}>
            {steps?.toLocaleString() ?? '--'}
          </Text>

          <Text style={styles.label}>
            Steps
          </Text>
        </View>

        <View style={styles.metric}>
          <Flame
            size={23}
            color="#F3A85B"
          />

          <Text style={styles.value}>
            {calories ?? '--'}
          </Text>

          <Text style={styles.label}>
            Active kcal
          </Text>
        </View>

        <View style={styles.metric}>
          <Moon
            size={23}
            color="#69D9C3"
          />

          <Text style={styles.value}>
            {sleep === null
              ? '--'
              : `${sleep}h`}
          </Text>

          <Text style={styles.label}>
            Sleep
          </Text>
        </View>
      </View>

      {!allAvailable && (
        <Text style={styles.connectionText}>
          Health data not connected yet
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#191D1A',
    borderRadius: 26,
    borderWidth: 1,
    borderColor: '#343B34',
    padding: 20,
    gap: 16,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  heading: {
    fontFamily: 'Inter_700Bold',
    fontSize: 17,
    color: '#F5F7F5',
  },

  ringContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  center: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },

  percentage: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 28,
    color: '#F5F7F5',
  },

  centerLabel: {
    fontFamily: 'Inter_500Medium',
    fontSize: 8,
    color: '#A4AAA5',
    letterSpacing: 0.5,
  },

  metrics: {
    flexDirection: 'row',
  },

  metric: {
    flex: 1,
    alignItems: 'center',
    gap: 7,
  },

  value: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 23,
    color: '#F5F7F5',
  },

  label: {
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    color: '#A4AAA5',
  },

  connectionText: {
    color: '#8A948B',
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    textAlign: 'center',
  },
});
