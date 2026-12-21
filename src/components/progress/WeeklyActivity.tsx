import { useEffect } from 'react';

import {
    StyleSheet,
    Text,
    View,
} from 'react-native';

import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';

import { ChartNoAxesCombined } from 'lucide-react-native';

import type {
    DailyActivity,
} from '@/types/history';

interface ActivityBarProps {
  day: DailyActivity;
  maximum: number;
}

function ActivityBar({
  day,
  maximum,
}: ActivityBarProps) {

  const minutes =
    day.durationSeconds / 60;

  const height = useSharedValue(0);

  useEffect(() => {

    height.value = withTiming(
      Math.min(
        120,
        (minutes / maximum) * 120
      ),
      {
        duration: 700,
        easing: Easing.out(Easing.cubic),
      }
    );

  }, [minutes, maximum, height]);

  const animatedStyle =
    useAnimatedStyle(() => ({
      height: height.value,
    }));

  return (
    <View style={styles.barColumn}>

      <Text style={styles.barValue}>
        {minutes > 0
          ? minutes < 1
            ? '<1'
            : Math.round(minutes)
          : '–'}
      </Text>

      <View style={styles.track}>

        <Animated.View
          style={[
            styles.bar,
            animatedStyle,
            {
              backgroundColor:
                day.isToday
                  ? '#B6F43B'
                  : '#789E39',
            },
          ]}
        />

      </View>

      <Text
        style={[
          styles.dayLabel,
          day.isToday &&
            styles.todayLabel,
        ]}
      >
        {day.label}
      </Text>

    </View>
  );
}

interface WeeklyActivityProps {
  days: DailyActivity[];
}

export default function WeeklyActivity({
  days,
}: WeeklyActivityProps) {

  const maximum = Math.max(
    30,
    ...days.map(
      (day) =>
        day.durationSeconds / 60
    )
  );

  const totalMinutes = Math.round(
    days.reduce(
      (sum, day) =>
        sum + day.durationSeconds,
      0
    ) / 60
  );

  return (
    <View style={styles.card}>

      <View style={styles.header}>

        <View style={styles.headerText}>

          <Text style={styles.title}>
            Weekly activity
          </Text>

          <Text style={styles.subtitle}>
            Training minutes · This week
          </Text>

        </View>

        <ChartNoAxesCombined
          size={25}
          color="#B6F43B"
        />

      </View>

      <Text style={styles.total}>
        {totalMinutes}
        <Text style={styles.unit}>
          {' '}min
        </Text>
      </Text>

      <View style={styles.chart}>

        {days.map((day) => (

          <ActivityBar
            key={day.date}
            day={day}
            maximum={maximum}
          />

        ))}

      </View>

      <View style={styles.legend}>

        <View style={styles.dot} />

        <Text style={styles.subtitle}>
          Recorded training activity
        </Text>

      </View>

    </View>
  );
}

const styles = StyleSheet.create({

  card: {
    backgroundColor: '#232725',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#343B34',
    padding: 20,
    gap: 20,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  headerText: {
    flex: 1,
    gap: 5,
  },

  title: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 17,
  },

  subtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
  },

  total: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 35,
  },

  unit: {
    color: '#A4AAA5',
    fontSize: 16,
  },

  chart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },

  barColumn: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },

  barValue: {
    color: '#A4AAA5',
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
  },

  track: {
    height: 120,
    width: '100%',
    maxWidth: 28,
    borderRadius: 7,
    backgroundColor: '#343B34',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },

  bar: {
    width: '100%',
    borderRadius: 7,
  },

  dayLabel: {
    color: '#8A948B',
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
  },

  todayLabel: {
    color: '#B6F43B',
    fontFamily: 'Inter_700Bold',
  },

  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#B6F43B',
  },
});