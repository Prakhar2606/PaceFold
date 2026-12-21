
import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import {
    Check,
    ChevronRight,
    Circle,
    Flame,
    HeartPulse,
    ShieldCheck,
} from 'lucide-react-native';

import {
    LinearGradient,
} from 'expo-linear-gradient';

import {
    useStreakStore,
} from '@/store/useStreakStore';

import {
    StreakEngine,
} from '@/engines/StreakEngine';

import * as Haptics from 'expo-haptics';

interface Props {

  onPress: () => void;
}

const WEEK_LABELS = [
  'M', 'T', 'W', 'T', 'F', 'S', 'S',
];

export default function StreakCard({

  onPress,

}: Props) {

  const streak = useStreakStore(
    state => state.streak
  );

  const initialized = useStreakStore(
    state => state.initialized
  );

  const week =
    StreakEngine.getWeekDays(streak);

  return (

    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Open streak dashboard"
      onPress={() => {

        void Haptics.selectionAsync()
          .catch(() => {});

        onPress();
      }}
    >

      <LinearGradient
        colors={[
          '#35291D',
          '#232725',
          '#191D1A',
        ]}
        style={styles.card}
      >

        <View style={styles.row}>

          <View style={styles.iconBox}>

            <Flame
              size={36}
              color="#F3A85B"
              fill="#F3A85B"
            />

          </View>

          <View style={styles.flex}>

            <Text style={styles.eyebrow}>
              YOUR CONSISTENCY
            </Text>

            <Text style={styles.heading}>

              {initialized
                ? streak.currentStreak
                : '--'}

              {' '}day streak

            </Text>

          </View>

          <ChevronRight
            size={24}
            color="#F3A85B"
          />

        </View>

        <Text style={styles.subtitle}>

          {!initialized

            ? 'Loading your activity...'

            : streak.todayCompleted

              ? 'Today is complete. Keep it going!'

              : 'One healthy action can keep your streak alive.'}

        </Text>

        <View style={styles.week}>

          {week.map((day, index) => {

            const completed =

              day.status === 'active' ||

              day.status === 'recovery' ||

              day.status === 'protected';

            const Icon =

              day.status === 'recovery'

                ? HeartPulse

                : day.status === 'protected'

                  ? ShieldCheck

                  : completed

                    ? Check

                    : Circle;

            return (

              <View
                key={day.date}
                style={styles.day}
              >

                <Text style={styles.dayLabel}>
                  {WEEK_LABELS[index]}
                </Text>

                <View
                  style={[
                    styles.dayCircle,

                    completed &&
                      styles.completedCircle,

                    day.status === 'protected' &&
                      styles.protectedCircle,
                  ]}
                >

                  <Icon
                    size={17}
                    color={

                      day.status === 'protected' ||
                      day.status === 'recovery'

                        ? '#69D9C3'

                        : completed

                          ? '#B6F43B'

                          : '#69746B'
                    }
                  />

                </View>

              </View>
            );
          })}

        </View>

        <View style={styles.footer}>

          <Text style={styles.subtitle}>

            Best: {streak.longestStreak} days

          </Text>

          <View style={styles.protection}>

            <ShieldCheck
              size={17}
              color="#69D9C3"
            />

            <Text style={styles.teal}>

              {streak.protectionCredits}
              {' '}protected

            </Text>

          </View>

        </View>

      </LinearGradient>

    </Pressable>
  );
}

const styles = StyleSheet.create({

  card: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#51402D',
    padding: 20,
    gap: 16,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  flex: {
    flex: 1,
    gap: 5,
  },

  iconBox: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: '#4B3421',
    alignItems: 'center',
    justifyContent: 'center',
  },

  eyebrow: {
    color: '#F3A85B',
    fontFamily: 'Inter_700Bold',
    fontSize: 9,
    letterSpacing: 1.2,
  },

  heading: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 27,
  },

  subtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    lineHeight: 19,
  },

  week: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  day: {
    alignItems: 'center',
    gap: 8,
  },

  dayLabel: {
    color: '#A4AAA5',
    fontFamily: 'Inter_500Medium',
    fontSize: 11,
  },

  dayCircle: {
    width: 33,
    height: 33,
    borderRadius: 17,
    backgroundColor: '#343B34',
    alignItems: 'center',
    justifyContent: 'center',
  },

  completedCircle: {
    backgroundColor: '#344B26',
  },

  protectedCircle: {
    backgroundColor: '#234D4A',
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  protection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  teal: {
    color: '#69D9C3',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
  },
});