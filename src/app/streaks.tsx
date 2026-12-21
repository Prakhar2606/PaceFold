
import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import {
    SafeAreaView,
} from 'react-native-safe-area-context';

import {
    Redirect,
    useRouter,
} from 'expo-router';

import {
    ArrowLeft,
    CalendarDays,
    CheckCircle2,
    Flame,
    Info,
    Lock,
    Medal,
    ShieldCheck,
    Trophy,
} from 'lucide-react-native';

import {
    LinearGradient,
} from 'expo-linear-gradient';

import Animated, {
    FadeInDown,
    FadeInUp,
} from 'react-native-reanimated';

import StreakCalendar from '@/components/gamification/StreakCalendar';

import AppButton from '@/components/common/AppButton';

import {
    useStreakStore,
} from '@/store/useStreakStore';

import {
    useFitnessStore,
} from '@/store/useFitnessStore';

import {
    STREAK_CONFIG,
} from '@/types/streak';

export default function StreakScreen() {

  const router = useRouter();

  const streak = useStreakStore(
    state => state.streak
  );

  const initialized = useStreakStore(
    state => state.initialized
  );

  const onboardingCompleted =
    useFitnessStore(
      state => state.onboardingCompleted
    );

  const nextMilestone =
    streak.milestones.find(
      milestone => !milestone.unlocked
    );

  const progress = nextMilestone

    ? Math.min(

        100,

        Math.round(

          streak.currentStreak /
            nextMilestone.days * 100
        )
      )

    : 100;

  const protectionProgress =

    streak.totalActiveDays %
      STREAK_CONFIG.daysPerProtection;

  const unlockedCount =
    streak.milestones.filter(
      milestone => milestone.unlocked
    ).length;

  const showProtectionInfo = () => {

    Alert.alert(

      'Streak protection',

      'Earn one protection credit for every seven genuine active days.\n\n' +

      'You can hold a maximum of two credits.\n\n' +

      'If you miss a day during an existing streak, an available credit automatically protects it.\n\n' +

      'Protected days do not earn activity XP or additional credits.'
    );
  };

  if (!useFitnessStore.persist.hasHydrated()) {

    return (

      <View style={styles.loading}>

        <ActivityIndicator
          size="large"
          color="#B6F43B"
        />

      </View>
    );
  }

  if (!onboardingCompleted) {

    return <Redirect href="/" />;
  }

  if (!initialized) {

    return (

      <View style={styles.loading}>

        <ActivityIndicator
          size="large"
          color="#B6F43B"
        />

        <Text style={styles.subtitle}>
          Loading your streak...
        </Text>

      </View>
    );
  }

  return (

    <SafeAreaView style={styles.container}>

      <View style={styles.header}>

        <Pressable
          style={styles.backButton}
          accessibilityLabel="Go back"
          onPress={() => {

            if (router.canGoBack()) {

              router.back();

            } else {

              router.replace('/rewards-tab');
            }
          }}
        >

          <ArrowLeft
            size={23}
            color="#F5F7F5"
          />

        </Pressable>

        <Text style={styles.headerTitle}>
          Your Streak
        </Text>

        <View style={{ flex: 1 }} />

        <Flame
          size={25}
          color="#F3A85B"
        />

      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >

        <Animated.View
          entering={FadeInDown.duration(400)}
        >

          <LinearGradient
            colors={[
              '#35291D',
              '#232725',
              '#191D1A',
            ]}
            style={styles.hero}
          >

            <View style={styles.flameCircle}>

              <Flame
                size={75}
                color="#F3A85B"
                fill="#F3A85B"
                strokeWidth={1.5}
              />

            </View>

            <Text style={styles.eyebrow}>
              CURRENT STREAK
            </Text>

            <Text style={styles.streakValue}>

              {streak.currentStreak}

              <Text style={styles.daysText}>
                {' '}days
              </Text>

            </Text>

            <Text style={styles.heroTitle}>

              {streak.currentStreak === 0

                ? 'Your journey starts today.'

                : streak.currentStreak >= 30

                  ? 'Consistency is your superpower.'

                  : 'You are building momentum!'}

            </Text>

            <Text style={styles.centerSubtitle}>

              {streak.todayCompleted

                ? 'Today is complete. Great work!'

                : 'Make one healthy choice today.'}

            </Text>

            <View style={styles.divider} />

            <View style={styles.statsRow}>

              <View style={styles.stat}>

                <Trophy
                  size={22}
                  color="#FACC15"
                />

                <Text style={styles.statValue}>

                  {streak.longestStreak}

                </Text>

                <Text style={styles.subtitle}>
                  Personal best
                </Text>

              </View>

              <View style={styles.verticalDivider} />

              <View style={styles.stat}>

                <CalendarDays
                  size={22}
                  color="#B6F43B"
                />

                <Text style={styles.statValue}>

                  {streak.totalActiveDays}

                </Text>

                <Text style={styles.subtitle}>
                  Active days
                </Text>

              </View>

            </View>

          </LinearGradient>

        </Animated.View>

        {!streak.todayCompleted && (

          <AppButton
            title="Complete a daily mission"
            onPress={() => router.push('./missions')}
          />
        )}

        {streak.todayCompleted && (

          <View style={styles.successCard}>

            <CheckCircle2
              size={24}
              color="#B6F43B"
            />

            <View style={styles.flex}>

              <Text style={styles.title}>
                Today's streak secured
              </Text>

              <Text style={styles.subtitle}>
                Take time to rest and recharge.
              </Text>

            </View>

          </View>
        )}

        <Text style={styles.sectionTitle}>
          Streak Protection
        </Text>

        <Animated.View
          entering={
            FadeInDown.delay(100).duration(350)
          }
          style={styles.card}
        >

          <View style={styles.row}>

            <View style={styles.shieldBox}>

              <ShieldCheck
                size={32}
                color="#69D9C3"
              />

            </View>

            <View style={styles.flex}>

              <Text style={styles.title}>
                Your protection credits
              </Text>

              <Text style={styles.subtitle}>

                {streak.protectionCredits}
                {' of '}
                {STREAK_CONFIG.maxProtectionCredits}
                {' available'}

              </Text>

            </View>

            <Pressable
              accessibilityLabel="About streak protection"
              onPress={showProtectionInfo}
            >

              <Info
                size={22}
                color="#A4AAA5"
              />

            </Pressable>

          </View>

          <View style={styles.shields}>

            {Array.from({

              length:
                STREAK_CONFIG.maxProtectionCredits,

            }, (_, index) => (

              <View
                key={index}
                style={[
                  styles.credit,

                  index < streak.protectionCredits &&
                    styles.creditActive,
                ]}
              >

                <ShieldCheck
                  size={36}
                  color={

                    index < streak.protectionCredits

                      ? '#69D9C3'

                      : '#495049'
                  }
                />

                <Text style={styles.subtitle}>

                  {index < streak.protectionCredits

                    ? 'Available'

                    : 'Empty'}

                </Text>

              </View>
            ))}

          </View>

          <Text style={styles.title}>
            Next protection credit
          </Text>

          <View style={styles.track}>

            <View
              style={[
                styles.fill,
                {
                  backgroundColor: '#69D9C3',

                  width: `${
                    streak.protectionCredits >=
                      STREAK_CONFIG.maxProtectionCredits

                      ? 100

                      : protectionProgress /
                          STREAK_CONFIG.daysPerProtection *
                          100
                  }%`,
                },
              ]}
            />

          </View>

          <Text style={styles.subtitle}>

            {streak.protectionCredits >=
              STREAK_CONFIG.maxProtectionCredits

              ? 'Your protection inventory is full.'

              : `${protectionProgress} / 7 genuine active days`}

          </Text>

          <Text style={styles.subtitle}>

            Life happens. Protection helps you
            maintain momentum when you need a break.

          </Text>

        </Animated.View>

        <Text style={styles.sectionTitle}>
          Activity Calendar
        </Text>

        <StreakCalendar streak={streak} />

        <Text style={styles.sectionTitle}>
          Next Milestone
        </Text>

        <View style={styles.card}>

          <View style={styles.row}>

            <View style={styles.medalBox}>

              <Medal
                size={30}
                color="#FACC15"
              />

            </View>

            <View style={styles.flex}>

              <Text style={styles.title}>

                {nextMilestone?.title ??
                  'All milestones unlocked'}

              </Text>

              <Text style={styles.subtitle}>

                {nextMilestone?.description ??
                  'Keep building healthy habits.'}

              </Text>

            </View>

          </View>

          <View style={styles.track}>

            <View
              style={[
                styles.fill,
                {
                  width: `${progress}%`,
                },
              ]}
            />

          </View>

          <Text style={styles.gold}>

            {nextMilestone

              ? `${streak.currentStreak} / ${nextMilestone.days} days`

              : '100% complete'}

          </Text>

        </View>

        <View style={styles.row}>

          <Text style={styles.sectionTitle}>
            Milestones
          </Text>

          <View style={{ flex: 1 }} />

          <Text style={styles.gold}>

            {unlockedCount}
            {' / '}
            {streak.milestones.length}

          </Text>

        </View>

        <View style={styles.milestoneGrid}>

          {streak.milestones.map(
            (milestone, index) => (

              <Animated.View
                key={milestone.id}
                entering={
                  FadeInUp
                    .delay(index * 60)
                    .duration(300)
                }
                style={[
                  styles.milestone,

                  milestone.unlocked &&
                    styles.unlockedMilestone,
                ]}
              >

                {milestone.unlocked ? (

                  <Medal
                    size={34}
                    color="#FACC15"
                  />

                ) : (

                  <Lock
                    size={28}
                    color="#69746B"
                  />
                )}

                <Text style={styles.milestoneDays}>

                  {milestone.days} days

                </Text>

                <Text style={styles.milestoneName}>

                  {milestone.title}

                </Text>

                <Text
                  style={[
                    styles.subtitle,

                    milestone.unlocked &&
                      styles.gold,
                  ]}
                >

                  {milestone.unlocked

                    ? 'Unlocked'

                    : 'Locked'}

                </Text>

              </Animated.View>
            )
          )}

        </View>

        <View style={styles.infoCard}>

          <Info
            size={23}
            color="#69D9C3"
          />

          <View style={styles.flex}>

            <Text style={styles.title}>
              Consistency, not perfection.
            </Text>

            <Text style={styles.subtitle}>

              Workouts, meal tracking, hydration
              and recovery check-ins can maintain
              your streak. Listen to your body
              and progress at your own pace.

            </Text>

          </View>

        </View>

      </ScrollView>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#101211',
  },

  loading: {
    flex: 1,
    backgroundColor: '#101211',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 12,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#232725',
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerTitle: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 18,
  },

  content: {
    padding: 20,
    paddingBottom: 40,
    gap: 18,
  },

  hero: {
    borderRadius: 28,
    borderWidth: 1,
    borderColor: '#51402D',
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },

  flameCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#4B3421',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },

  eyebrow: {
    color: '#F3A85B',
    fontFamily: 'Inter_700Bold',
    fontSize: 11,
    letterSpacing: 1.5,
  },

  streakValue: {
    color: '#F3A85B',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 64,
  },

  daysText: {
    fontSize: 30,
  },

  heroTitle: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 17,
    textAlign: 'center',
  },

  centerSubtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    textAlign: 'center',
  },

  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#343B34',
    marginVertical: 8,
  },

  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },

  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },

  statValue: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 28,
  },

  verticalDivider: {
    width: 1,
    height: 65,
    backgroundColor: '#343B34',
  },

  subtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    lineHeight: 18,
  },

  sectionTitle: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 23,
  },

  card: {
    backgroundColor: '#232725',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: '#343B34',
    gap: 14,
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

  title: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 14,
  },

  shieldBox: {
    width: 55,
    height: 55,
    borderRadius: 17,
    backgroundColor: '#234D4A',
    alignItems: 'center',
    justifyContent: 'center',
  },

  shields: {
    flexDirection: 'row',
    gap: 12,
  },

  credit: {
    flex: 1,
    padding: 18,
    borderRadius: 18,
    backgroundColor: '#191D1A',
    borderWidth: 1,
    borderColor: '#343B34',
    alignItems: 'center',
    gap: 8,
  },

  creditActive: {
    backgroundColor: '#192925',
    borderColor: '#478F89',
  },

  track: {
    height: 8,
    borderRadius: 10,
    backgroundColor: '#343B34',
    overflow: 'hidden',
  },

  fill: {
    height: '100%',
    backgroundColor: '#B6F43B',
    borderRadius: 10,
  },

  medalBox: {
    width: 55,
    height: 55,
    borderRadius: 17,
    backgroundColor: '#403820',
    alignItems: 'center',
    justifyContent: 'center',
  },

  gold: {
    color: '#FACC15',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },

  milestoneGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },

  milestone: {
    width: '31.5%',
    backgroundColor: '#232725',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#343B34',
    paddingVertical: 20,
    paddingHorizontal: 5,
    alignItems: 'center',
    gap: 8,
  },

  unlockedMilestone: {
    backgroundColor: '#302B1C',
    borderColor: '#66522B',
  },

  milestoneDays: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 17,
  },

  milestoneName: {
    color: '#A4AAA5',
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
    textAlign: 'center',
    minHeight: 30,
  },

  successCard: {
    backgroundColor: '#26391D',
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  infoCard: {
    backgroundColor: '#192925',
    borderRadius: 18,
    padding: 18,
    flexDirection: 'row',
    gap: 12,
  },
});