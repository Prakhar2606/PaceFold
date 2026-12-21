

import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import {
    Activity,
    Dumbbell,
    Moon,
} from 'lucide-react-native';

import * as Haptics from 'expo-haptics';

import type { WorkoutDay } from '@/types/workout';

interface WeeklyScheduleProps {
  days: WorkoutDay[];

  selectedDay: number;

  onSelectDay: (
    dayIndex: number
  ) => void;
}

export default function WeeklySchedule({
  days,
  selectedDay,
  onSelectDay,
}: WeeklyScheduleProps) {

  const todayIndex =
    (new Date().getDay() + 6) % 7;

  const handleSelect = (
    index: number
  ) => {
    Haptics.selectionAsync()
      .catch(() => {});

    onSelectDay(index);
  };

  return (
    <View style={styles.container}>

      <Text style={styles.heading}>
        Weekly schedule
      </Text>

      <View style={styles.daysRow}>

        {days.map((day) => {
          const selected =
            selectedDay === day.dayIndex;

          const isToday =
            todayIndex === day.dayIndex;

          const isRecovery =
            day.workout?.name ===
              'Active Recovery';

          const Icon = day.isRestDay
            ? Moon
            : isRecovery
              ? Activity
              : Dumbbell;

          const iconColor = selected
            ? '#101211'
            : day.isRestDay
              ? '#8A948B'
              : isRecovery
                ? '#69D9C3'
                : '#B6F43B';

          return (
            <Pressable
              key={day.dayIndex}
              style={styles.dayItem}
              accessibilityRole="button"
              accessibilityLabel={
                `${day.dayName}, ${
                  day.isRestDay
                    ? 'Rest day'
                    : isRecovery
                      ? 'Active recovery'
                      : 'Workout day'
                }`
              }
              accessibilityState={{
                selected,
              }}
              onPress={() =>
                handleSelect(day.dayIndex)
              }
            >

              <Text
                style={[
                  styles.dayLabel,
                  selected &&
                    styles.selectedLabel,
                ]}
              >
                {day.shortName}
              </Text>

              <View
                style={[
                  styles.dayBox,
                  selected &&
                    styles.selectedBox,
                  isToday &&
                    !selected &&
                    styles.todayBox,
                ]}
              >
                <Icon
                  size={19}
                  color={iconColor}
                  strokeWidth={2}
                />
              </View>

              <View
                style={[
                  styles.indicator,
                  isToday &&
                    styles.todayIndicator,
                ]}
              />

            </Pressable>
          );
        })}

      </View>

      <View style={styles.legend}>

        <View style={styles.legendItem}>
          <View
            style={[
              styles.dot,
              { backgroundColor: '#B6F43B' },
            ]}
          />
          <Text style={styles.legendText}>
            Training
          </Text>
        </View>

        <View style={styles.legendItem}>
          <View
            style={[
              styles.dot,
              { backgroundColor: '#69D9C3' },
            ]}
          />
          <Text style={styles.legendText}>
            Recovery
          </Text>
        </View>

        <View style={styles.legendItem}>
          <View
            style={[
              styles.dot,
              { backgroundColor: '#8A948B' },
            ]}
          />
          <Text style={styles.legendText}>
            Rest
          </Text>
        </View>

      </View>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    backgroundColor: '#191D1A',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#343B34',
    padding: 16,
    gap: 18,
  },

  heading: {
    fontFamily: 'Inter_700Bold',
    fontSize: 17,
    color: '#F5F7F5',
  },

  daysRow: {
    flexDirection: 'row',
    gap: 6,
  },

  dayItem: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },

  dayLabel: {
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
    color: '#A4AAA5',
  },

  selectedLabel: {
    color: '#B6F43B',
  },

  dayBox: {
    width: '100%',
    height: 46,
    backgroundColor: '#232725',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },

  selectedBox: {
    backgroundColor: '#B6F43B',
    borderColor: '#B6F43B',
  },

  todayBox: {
    borderColor: '#B6F43B',
  },

  indicator: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'transparent',
  },

  todayIndicator: {
    backgroundColor: '#B6F43B',
  },

  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 16,
  },

  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  legendText: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 10,
  },
});
