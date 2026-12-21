import {
    useState,
} from 'react';

import {
    Alert,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import {
    Check,
    ChevronLeft,
    ChevronRight,
    HeartPulse,
    ShieldCheck,
} from 'lucide-react-native';

import {
    StreakEngine,
} from '@/engines/StreakEngine';

import type {
    StreakDay,
    StreakState,
} from '@/types/streak';

interface Props {

  streak: StreakState;
}

const WEEK_DAYS = [
  'M', 'T', 'W', 'T', 'F', 'S', 'S',
];

const ACTIVITY_LABELS: Record<string, string> = {

  workout: 'Completed workout',

  'partial-workout': 'Workout activity',

  meal: 'Meal tracking',

  hydration: 'Hydration goal',

  recovery: 'Recovery check-in',
};

export default function StreakCalendar({

  streak,

}: Props) {

  const now = new Date();

  const today =
    StreakEngine.getLocalDate(now);

  const [monthDate, setMonthDate] =
    useState(

      new Date(
        now.getFullYear(),
        now.getMonth(),
        1
      )
    );

  const year = monthDate.getFullYear();

  const month = monthDate.getMonth();

  const days =
    StreakEngine.getMonthDays(
      streak,
      year,
      month
    );

  const offset =
    (new Date(year, month, 1).getDay() + 6) % 7;

  const isCurrentMonth =

    year === now.getFullYear() &&

    month === now.getMonth();

  const changeMonth = (amount: number) => {

    if (amount > 0 && isCurrentMonth) {

      return;
    }

    setMonthDate(previous =>

      new Date(

        previous.getFullYear(),

        previous.getMonth() + amount,

        1
      )
    );
  };

  const showDay = (day: StreakDay) => {

    if (day.status === 'future') {

      return;
    }

    const title = new Date(
      `${day.date}T12:00:00`
    ).toLocaleDateString('en-IN', {

      weekday: 'long',

      day: 'numeric',

      month: 'long',

      year: 'numeric',
    });

    if (day.status === 'protected') {

      Alert.alert(

        title,

        'Your streak was maintained using one protection credit.'
      );

      return;
    }

    if (day.activities.length === 0) {

      Alert.alert(

        title,

        day.status === 'pending'

          ? 'Today is still in progress.'

          : 'No qualifying activity recorded.'
      );

      return;
    }

    Alert.alert(

      title,

      day.activities

        .map(activity =>

          `• ${ACTIVITY_LABELS[activity] ?? activity}`

        )

        .join('\n')
    );
  };

  return (

    <View style={styles.card}>

      <View style={styles.header}>

        <Pressable
          style={styles.arrow}
          accessibilityLabel="Previous month"
          onPress={() => changeMonth(-1)}
        >

          <ChevronLeft
            size={22}
            color="#F5F7F5"
          />

        </Pressable>

        <Text style={styles.month}>

          {monthDate.toLocaleDateString(
            'en-IN',
            {
              month: 'long',
              year: 'numeric',
            }
          )}

        </Text>

        <Pressable
          disabled={isCurrentMonth}
          style={styles.arrow}
          accessibilityLabel="Next month"
          onPress={() => changeMonth(1)}
        >

          <ChevronRight
            size={22}
            color={

              isCurrentMonth

                ? '#495049'

                : '#F5F7F5'
            }
          />

        </Pressable>

      </View>

      <View style={styles.grid}>

        {WEEK_DAYS.map((label, index) => (

          <View
            key={`label-${index}`}
            style={styles.cell}
          >

            <Text style={styles.label}>
              {label}
            </Text>

          </View>
        ))}

        {Array.from(
          { length: offset },

          (_, index) => (

            <View
              key={`empty-${index}`}
              style={styles.cell}
            />
          )
        )}

        {days.map(day => {

          const active =
            day.status === 'active';

          const recovery =
            day.status === 'recovery';

          const protectedDay =
            day.status === 'protected';

          const completed =
            active || recovery || protectedDay;

          const Icon = protectedDay

            ? ShieldCheck

            : recovery

              ? HeartPulse

              : Check;

          return (

            <View
              key={day.date}
              style={styles.cell}
            >

              <Pressable
                disabled={day.status === 'future'}
                accessibilityLabel={
                  `${day.date}, ${day.status}`
                }
                onPress={() => showDay(day)}
                style={[
                  styles.dateCell,

                  active && styles.active,

                  recovery && styles.recovery,

                  protectedDay && styles.protected,

                  day.date === today &&
                    styles.today,
                ]}
              >

                <Text
                  style={[
                    styles.date,

                    completed &&
                      styles.activeText,

                    day.status === 'future' &&
                      styles.futureText,
                  ]}
                >

                  {Number(day.date.slice(-2))}

                </Text>

                {completed && (

                  <Icon
                    size={11}
                    color={

                      recovery || protectedDay

                        ? '#69D9C3'

                        : '#B6F43B'
                    }
                  />
                )}

              </Pressable>

            </View>
          );
        })}

      </View>

      <View style={styles.legend}>

        {[
          {
            title: 'Active',
            color: '#B6F43B',
          },
          {
            title: 'Recovery',
            color: '#69D9C3',
          },
          {
            title: 'Protected',
            color: '#478F89',
          },
          {
            title: 'Inactive',
            color: '#69746B',
          },
        ].map(item => (

          <View
            key={item.title}
            style={styles.legendItem}
          >

            <View
              style={[
                styles.dot,
                {
                  backgroundColor: item.color,
                },
              ]}
            />

            <Text style={styles.legendText}>
              {item.title}
            </Text>

          </View>
        ))}

      </View>

      <Text style={styles.hint}>
        Tap a date to view activity details.
      </Text>

    </View>
  );
}

const styles = StyleSheet.create({

  card: {
    backgroundColor: '#232725',
    borderRadius: 24,
    padding: 14,
    gap: 16,
    borderWidth: 1,
    borderColor: '#343B34',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  arrow: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#191D1A',
    alignItems: 'center',
    justifyContent: 'center',
  },

  month: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 15,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },

  cell: {
    width: `${100 / 7}%`,
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },

  label: {
    color: '#A4AAA5',
    fontFamily: 'Inter_500Medium',
    fontSize: 11,
    paddingBottom: 6,
  },

  dateCell: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#191D1A',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },

  active: {
    backgroundColor: '#344B26',
  },

  recovery: {
    backgroundColor: '#28423C',
  },

  protected: {
    backgroundColor: '#234D4A',
  },

  today: {
    borderColor: '#B6F43B',
  },

  date: {
    color: '#A4AAA5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },

  activeText: {
    color: '#F5F7F5',
  },

  futureText: {
    color: '#495049',
  },

  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },

  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  legendText: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 10,
  },

  hint: {
    color: '#8A948B',
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    textAlign: 'center',
  },
});