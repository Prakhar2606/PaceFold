import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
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
  useFocusEffect,
  useRouter,
} from 'expo-router';

import {
  LinearGradient,
} from 'expo-linear-gradient';

import Animated, {
  FadeInDown,
} from 'react-native-reanimated';

import * as Haptics from 'expo-haptics';

import {
  AlertCircle,
  ArrowUpRight,
  CalendarDays,
  ChartNoAxesCombined,
  Check,
  ChevronRight,
  Clock,
  Dumbbell,
  Flame,
  History,
  Repeat,
  Shield,
  Target,
  Trophy,
  Zap,
} from 'lucide-react-native';

// ==============================
// STORES
// ==============================

import {
  useHistoryStore,
} from '@/store/useHistoryStore';

import {
  useFitnessStore,
} from '@/store/useFitnessStore';

import {
  useGamificationStore,
} from '@/store/useGamificationStore';

import {
  useStreakStore,
} from '@/store/useStreakStore';

import {
  useMissionStore,
} from '@/store/useMissionStore';

// ==============================
// ENGINES
// ==============================

import {
  AnalyticsEngine,
} from '@/engines/AnalyticsEngine';

import {
  AchievementEngine,
} from '@/engines/AchievementEngine';

import {
  GamificationEngine,
} from '@/engines/GamificationEngine';

// ==============================
// COMPONENTS
// ==============================

import StatCard from '@/components/progress/StatCard';

import WeeklyActivity from '@/components/progress/WeeklyActivity';

import WorkoutHistoryCard from '@/components/progress/WorkoutHistoryCard';

import AppButton from '@/components/common/AppButton';

import LevelCard from '@/components/gamification/LevelCard';

// ==============================
// HISTORY FILTERS
// ==============================

type HistoryFilter =
  | 'all'
  | 'completed'
  | 'cancelled';

const FILTERS: {
  id: HistoryFilter;
  title: string;
}[] = [

  {
    id: 'all',
    title: 'All',
  },

  {
    id: 'completed',
    title: 'Completed',
  },

  {
    id: 'cancelled',
    title: 'Partial',
  },
];

// ==============================
// PROGRESS SCREEN
// ==============================

export default function ProgressScreen() {

  const router = useRouter();

  // ==============================
  // HISTORY STORE
  // ==============================

  const {
    records,
    analytics,
    loading,
    initialized,
    error,
    pendingRecords,
    loadHistory,
    retryPending,
    deleteWorkout,
  } = useHistoryStore();

  // ==============================
  // FITNESS STORE
  // ==============================

  const onboardingCompleted =
    useFitnessStore(
      state => state.onboardingCompleted
    );

  // ==============================
  // GAMIFICATION STORE
  // ==============================

  const transactions =
    useGamificationStore(
      state => state.transactions
    );

  // ==============================
  // STREAK STORE
  // ==============================

  const streak =
    useStreakStore(
      state => state.streak
    );

  const streakInitialized =
    useStreakStore(
      state => state.initialized
    );

  // ==============================
  // MISSION STORE
  // ==============================

  const missionDashboard =
    useMissionStore(
      state => state.dashboard
    );

  const missionInitialized =
    useMissionStore(
      state => state.initialized
    );

  const refreshMissions =
    useMissionStore(
      state => state.refreshMissions
    );

  // ==============================
  // LOCAL STATE
  // ==============================

  const [filter, setFilter] =
    useState<HistoryFilter>('all');

  const [visibleCount, setVisibleCount] =
    useState(10);

  const [refreshing, setRefreshing] =
    useState(false);

  const [refreshError, setRefreshError] =
    useState<string | null>(null);

  const [now, setNow] =
    useState(() => new Date());

  const [hydrated, setHydrated] =
    useState(

      useFitnessStore.persist.hasHydrated() &&

      useGamificationStore.persist.hasHydrated()

    );

  // ==============================
  // STORE HYDRATION
  // ==============================

  useEffect(() => {

    const checkHydration = () => {

      setHydrated(

        useFitnessStore.persist.hasHydrated() &&

        useGamificationStore.persist.hasHydrated()

      );
    };

    const unsubscribeFitness =
      useFitnessStore.persist
        .onFinishHydration(checkHydration);

    const unsubscribeGame =
      useGamificationStore.persist
        .onFinishHydration(checkHydration);

    checkHydration();

    return () => {

      unsubscribeFitness();

      unsubscribeGame();
    };

  }, []);

  // ==============================
  // REFRESH DATA
  // ==============================

  const refreshData = useCallback(async () => {

    try {

      setRefreshError(null);

      await retryPending();

      await loadHistory();

      refreshMissions();

    } catch {

      setRefreshError(
        'Unable to refresh progress. Please try again.'
      );
    }

  }, [
    retryPending,
    loadHistory,
    refreshMissions,
  ]);

  // ==============================
  // SCREEN FOCUS
  // ==============================

  useFocusEffect(

    useCallback(() => {

      if (
        !hydrated ||
        !onboardingCompleted
      ) {
        return;
      }

      setNow(new Date());

      void refreshData();

      const interval = setInterval(() => {

        setNow(new Date());

      }, 30000);

      return () => clearInterval(interval);

    }, [
      hydrated,
      onboardingCompleted,
      refreshData,
    ])

  );

  const handleRefresh = async () => {

    if (refreshing) {
      return;
    }

    setRefreshing(true);

    setNow(new Date());

    try {

      await refreshData();

    } finally {

      setRefreshing(false);
    }
  };

  // ==============================
  // GAMIFICATION ANALYTICS
  // ==============================

  const today =
    GamificationEngine.getLocalDate(now);

  const gameAnalytics = useMemo(() => {

    const engine =
      new GamificationEngine(
        transactions
      );

    return {

      level: engine.getLevelProgress(),

      dailyXP: engine.getDailyXP(today),

    };

  }, [transactions, today]);

  // ==============================
  // ACHIEVEMENT ANALYTICS
  // ==============================

  const achievementAnalytics =
    useMemo(() => {

      const engine =
        new AchievementEngine(

          records,

          transactions

        );

      const progress =
        engine.getProgress();

      const unlocked =
        progress.filter(
          item => item.unlocked
        );

      return {

        total: progress.length,

        unlocked: unlocked.length,

        percentage: progress.length > 0

          ? Math.round(

              unlocked.length /
              progress.length * 100

            )

          : 0,

        achievementXP:
          engine.getAchievementXP(),
      };

    }, [records, transactions]);

  // ==============================
  // WORKOUT ANALYTICS
  // ==============================

  const completionRate =

    analytics.totalWorkouts > 0

      ? Math.round(

          analytics.completedWorkouts /
          analytics.totalWorkouts * 100

        )

      : 0;

  const weeklyActiveDays =
    analytics.weeklyActivity.filter(

      day => day.completedSets > 0

    ).length;

  const averageWorkoutDuration =

    analytics.totalWorkouts > 0

      ? Math.round(

          analytics.totalDurationSeconds /
          analytics.totalWorkouts

        )

      : 0;

  // ==============================
  // FILTER WORKOUT HISTORY
  // ==============================

  const filteredRecords = useMemo(() => {

    return records.filter(

      record =>

        filter === 'all' ||

        record.status === filter

    );

  }, [records, filter]);

  // ==============================
  // NAVIGATION
  // ==============================

  const feedback = () => {

    void Haptics.selectionAsync()
      .catch(() => {});
  };

  const openRewards = () => {

    feedback();

    router.navigate('./rewards-tab');
  };

  const openLevels = () => {

    feedback();

    router.push('/rewards');
  };

  const openStreaks = () => {

    feedback();

    router.push('/streaks');
  };

  const openAchievements = () => {

    feedback();

    router.push('/achievements');
  };

  const openMissions = () => {

    feedback();

    router.push('/missions');
  };

  const openTraining = () => {

    feedback();

    router.navigate('./train');
  };

  // ==============================
  // LOADING AND ROUTE GUARD
  // ==============================

  if (!hydrated) {

    return (

      <View style={styles.loadingScreen}>

        <ActivityIndicator
          size="large"
          color="#B6F43B"
        />

        <Text style={styles.subtitle}>
          Preparing your progress...
        </Text>

      </View>
    );
  }

  if (!onboardingCompleted) {

    return <Redirect href="/" />;
  }

  const weeklyMissionPercentage =

    missionInitialized &&
    missionDashboard.weeklyTotal > 0

      ? Math.round(

          missionDashboard.weeklyCompleted /
          missionDashboard.weeklyTotal * 100

        )

      : 0;

  // ==============================
  // MAIN UI
  // ==============================

  return (

    <SafeAreaView
      style={styles.container}
      edges={['top', 'left', 'right']}
    >

      <ScrollView

        contentContainerStyle={styles.content}

        showsVerticalScrollIndicator={false}

        refreshControl={

          <RefreshControl

            refreshing={refreshing || loading}

            onRefresh={handleRefresh}

            tintColor="#B6F43B"

            colors={['#B6F43B']}

          />
        }

      >

        {/* ============================== */}
        {/* HEADER */}
        {/* ============================== */}

        <View style={styles.header}>

          <View>

            <Text style={styles.brand}>

              pace

              <Text style={styles.accent}>
                fold.
              </Text>

            </Text>

            <Text style={styles.brandTagline}>
              FITNESS ON AUTOPILOT
            </Text>

          </View>

          <Pressable

            style={styles.headerIcon}

            onPress={openRewards}

            accessibilityRole="button"

            accessibilityLabel="Open Rewards Hub"

          >

            <Trophy
              size={23}
              color="#B6F43B"
            />

          </Pressable>

        </View>

        {/* ============================== */}
        {/* PAGE HEADING */}
        {/* ============================== */}

        <Animated.View

          entering={FadeInDown.duration(350)}

          style={styles.headingSection}

        >

          <Text style={styles.eyebrow}>
            YOUR FITNESS JOURNEY
          </Text>

          <Text style={styles.heading}>
            Your evolution.
          </Text>

          <Text style={styles.subtitle}>
            Small steps. Extraordinary results.
          </Text>

        </Animated.View>

        {/* ============================== */}
        {/* ERROR STATE */}
        {/* ============================== */}

        {(

          error ||

          refreshError ||

          pendingRecords.length > 0

        ) && (

          <View style={styles.errorCard}>

            <AlertCircle
              size={22}
              color="#F3A85B"
            />

            <View style={styles.flex}>

              <Text style={styles.errorText}>

                {pendingRecords.length > 0

                  ? `${pendingRecords.length} workout(s) are not saved yet.`

                  : refreshError || error}

              </Text>

              <Pressable

                onPress={handleRefresh}

                disabled={refreshing || loading}

                accessibilityRole="button"

              >

                <Text style={styles.retryText}>

                  {refreshing || loading

                    ? 'Retrying...'

                    : 'Retry'}

                </Text>

              </Pressable>

            </View>

          </View>

        )}

        {/* ============================== */}
        {/* LEVEL AND XP */}
        {/* ============================== */}

        <Animated.View

          entering={
            FadeInDown.delay(60).duration(350)
          }

          style={styles.section}

        >

          <View style={styles.sectionHeader}>

            <Text style={styles.sectionTitle}>
              Lifetime performance
            </Text>

            <Pressable
              onPress={openLevels}
              accessibilityRole="button"
            >

              <Text style={styles.link}>
                XP history
              </Text>

            </Pressable>

          </View>

          <LevelCard onPress={openLevels} />

          <View style={styles.xpSummary}>

            <View style={styles.xpItem}>

              <Zap
                size={22}
                color="#B6F43B"
              />

              <Text style={styles.xpValue}>

                +{gameAnalytics.dailyXP}

              </Text>

              <Text style={styles.smallLabel}>
                XP today
              </Text>

            </View>

            <View style={styles.verticalDivider} />

            <View style={styles.xpItem}>

              <Trophy
                size={22}
                color="#FACC15"
              />

              <Text style={styles.xpValue}>

                {initialized

                  ? achievementAnalytics
                      .achievementXP
                      .toLocaleString('en-IN')

                  : '--'}

              </Text>

              <Text style={styles.smallLabel}>
                Achievement XP
              </Text>

            </View>

            <View style={styles.verticalDivider} />

            <View style={styles.xpItem}>

              <Target
                size={22}
                color="#69D9C3"
              />

              <Text style={styles.xpValue}>

                {missionInitialized

                  ? missionDashboard
                      .earnedXP
                      .toLocaleString('en-IN')

                  : '--'}

              </Text>

              <Text style={styles.smallLabel}>
                Mission XP
              </Text>

            </View>

          </View>

        </Animated.View>

        {/* ============================== */}
        {/* LIFETIME WORKOUT STATISTICS */}
        {/* ============================== */}

        <Animated.View

          entering={
            FadeInDown.delay(120).duration(350)
          }

          style={styles.section}

        >

          <Text style={styles.sectionTitle}>
            Lifetime statistics
          </Text>

          {!initialized ? (

            <View style={styles.loadingCard}>

              {loading && (

                <ActivityIndicator
                  size="small"
                  color="#B6F43B"
                />

              )}

              <Text style={styles.subtitle}>

                {loading

                  ? 'Loading workout statistics...'

                  : 'Workout statistics unavailable.'}

              </Text>

              {!loading && (

                <Pressable
                  onPress={handleRefresh}
                  accessibilityRole="button"
                >

                  <Text style={styles.link}>
                    Retry
                  </Text>

                </Pressable>

              )}

            </View>

          ) : (

            <>

              <View style={styles.statsRow}>

                <StatCard

                  title="Recorded workouts"

                  value={analytics.totalWorkouts}

                  icon={Dumbbell}

                />

                <StatCard

                  title="Training time"

                  value={

                    AnalyticsEngine.formatDuration(
                      analytics.totalDurationSeconds
                    )

                  }

                  icon={Clock}

                  color="#69D9C3"

                />

              </View>

              <View style={styles.statsRow}>

                <StatCard

                  title="Total repetitions"

                  value={

                    analytics.totalReps
                      .toLocaleString('en-IN')

                  }

                  icon={Repeat}

                  color="#F3A85B"

                />

                <StatCard

                  title="Completed sets"

                  value={

                    analytics.totalSets
                      .toLocaleString('en-IN')

                  }

                  icon={Target}

                />

              </View>

            </>

          )}

        </Animated.View>

        {/* ============================== */}
        {/* WEEKLY ACTIVITY */}
        {/* ============================== */}

        {initialized && (

          <Animated.View

            entering={
              FadeInDown.delay(180).duration(350)
            }

            style={styles.section}

          >

            <View style={styles.sectionHeader}>

              <Text style={styles.sectionTitle}>
                Weekly performance
              </Text>

              <Text style={styles.link}>

                {weeklyActiveDays} active days

              </Text>

            </View>

            <WeeklyActivity
              days={analytics.weeklyActivity}
            />

            <View style={styles.statsRow}>

              <StatCard

                title="Weekly training"

                value={

                  AnalyticsEngine.formatDuration(
                    analytics.weeklyDurationSeconds
                  )

                }

                icon={CalendarDays}

                color="#69D9C3"

              />

              <StatCard

                title="Average session"

                value={

                  AnalyticsEngine.formatDuration(
                    averageWorkoutDuration
                  )

                }

                icon={Clock}

                color="#FACC15"

              />

            </View>

          </Animated.View>

        )}

        {/* ============================== */}
        {/* WORKOUT COMPLETION */}
        {/* ============================== */}

        {initialized && (

          <View style={styles.section}>

            <Text style={styles.sectionTitle}>
              Training consistency
            </Text>

            <LinearGradient

              colors={[
                '#293820',
                '#232725',
                '#191D1A',
              ]}

              style={styles.completionCard}

            >

              <View style={styles.row}>

                <View style={styles.completionIcon}>

                  <ChartNoAxesCombined
                    size={28}
                    color="#B6F43B"
                  />

                </View>

                <View style={styles.flex}>

                  <Text style={styles.smallTitle}>
                    Workout completion rate
                  </Text>

                  <Text style={styles.completionValue}>

                    {analytics.totalWorkouts > 0

                      ? `${completionRate}%`

                      : '--'}

                  </Text>

                </View>

              </View>

              <View style={styles.progressTrack}>

                <View

                  style={[
                    styles.progressFill,
                    {
                      width: `${completionRate}%`,
                    },
                  ]}

                />

              </View>

              <Text style={styles.smallSubtitle}>

                {analytics.totalWorkouts > 0

                  ? `${analytics.completedWorkouts} of ${analytics.totalWorkouts} recorded sessions completed.`

                  : 'Complete your first workout to see your completion rate.'}

              </Text>

              <View style={styles.divider} />

              <View style={styles.summaryRow}>

                <View style={styles.summaryItem}>

                  <Text style={styles.completedValue}>

                    {analytics.completedWorkouts}

                  </Text>

                  <Text style={styles.smallLabel}>
                    Completed
                  </Text>

                </View>

                <View style={styles.verticalDivider} />

                <View style={styles.summaryItem}>

                  <Text style={styles.partialValue}>

                    {analytics.partialWorkouts}

                  </Text>

                  <Text style={styles.smallLabel}>
                    Partial
                  </Text>

                </View>

                <View style={styles.verticalDivider} />

                <View style={styles.summaryItem}>

                  <Text style={styles.weeklyValue}>

                    {analytics.weeklyWorkouts}

                  </Text>

                  <Text style={styles.smallLabel}>
                    This week
                  </Text>

                </View>

              </View>

            </LinearGradient>

          </View>

        )}

        {/* ============================== */}
        {/* STREAK COMPARISON */}
        {/* ============================== */}

        <Animated.View

          entering={
            FadeInDown.delay(240).duration(350)
          }

          style={styles.section}

        >

          <View style={styles.sectionHeader}>

            <Text style={styles.sectionTitle}>
              Your consistency
            </Text>

            <Pressable

              onPress={openStreaks}

              accessibilityRole="button"

            >

              <Text style={styles.link}>
                View calendar
              </Text>

            </Pressable>

          </View>

          <View style={styles.statsRow}>

            {/* LIFESTYLE STREAK */}

            <Pressable

              style={styles.flexCard}

              onPress={openStreaks}

              accessibilityRole="button"

              accessibilityLabel="View lifestyle streak"

            >

              <LinearGradient

                colors={[
                  '#39291D',
                  '#2D241C',
                  '#232725',
                ]}

                style={[
                  styles.streakTile,
                  {
                    borderColor: '#513B28',
                  },
                ]}

              >

                <View style={styles.tileHeader}>

                  <View style={styles.flameIcon}>

                    <Flame

                      size={26}

                      color="#F3A85B"

                      fill="#F3A85B"

                    />

                  </View>

                  <ArrowUpRight
                    size={18}
                    color="#F3A85B"
                  />

                </View>

                <Text style={styles.streakValue}>

                  {streakInitialized

                    ? streak.currentStreak

                    : '--'}

                  <Text style={styles.streakUnit}>
                    {' days'}
                  </Text>

                </Text>

                <Text style={styles.smallTitle}>
                  Lifestyle streak
                </Text>

                <Text style={styles.orangeText}>

                  Best: {

                    streakInitialized

                      ? streak.longestStreak

                      : '--'

                  } days

                </Text>

              </LinearGradient>

            </Pressable>

            {/* WORKOUT STREAK */}

            <View style={styles.flexCard}>

              <LinearGradient

                colors={[
                  '#20372F',
                  '#192925',
                  '#232725',
                ]}

                style={[
                  styles.streakTile,
                  {
                    borderColor: '#304A40',
                  },
                ]}

              >

                <View style={styles.tileHeader}>

                  <View style={styles.workoutIcon}>

                    <Dumbbell
                      size={26}
                      color="#69D9C3"
                    />

                  </View>

                </View>

                <Text style={styles.streakValue}>

                  {initialized

                    ? analytics.currentStreak

                    : '--'}

                  <Text style={styles.streakUnit}>
                    {' days'}
                  </Text>

                </Text>

                <Text style={styles.smallTitle}>
                  Workout streak
                </Text>

                <Text style={styles.tealText}>

                  Best: {

                    initialized

                      ? analytics.longestStreak

                      : '--'

                  } days

                </Text>

              </LinearGradient>

            </View>

          </View>

          <Text style={styles.smallSubtitle}>

            Lifestyle streak includes healthy habits
            and recovery. Workout streak tracks
            consecutive training days.

          </Text>

          {/* STREAK PROTECTION */}

          {streakInitialized &&

            streak.protectionCredits > 0 && (

              <Pressable

                onPress={openStreaks}

                accessibilityRole="button"

                style={styles.protectionCard}

              >

                <Shield
                  size={25}
                  color="#69D9C3"
                />

                <View style={styles.flex}>

                  <Text style={styles.smallTitle}>
                    Streak protection
                  </Text>

                  <Text style={styles.smallSubtitle}>

                    {streak.protectionCredits}

                    {' protection '}

                    {streak.protectionCredits === 1

                      ? 'credit'

                      : 'credits'}

                    {' available'}

                  </Text>

                </View>

                <ChevronRight
                  size={20}
                  color="#69D9C3"
                />

              </Pressable>

            )}

          {/* WORKOUT WEEK CALENDAR */}

          {initialized && (

            <View style={styles.calendarCard}>

              <View style={styles.sectionHeader}>

                <Text style={styles.smallTitle}>
                  Training days
                </Text>

                <CalendarDays
                  size={19}
                  color="#B6F43B"
                />

              </View>

              <View style={styles.weekRow}>

                {analytics.weeklyActivity.map(

                  day => (

                    <View

                      key={day.date}

                      style={styles.dayItem}

                    >

                      <View

                        style={[

                          styles.dayCircle,

                          day.completedSets > 0 &&

                            styles.completedDay,

                          day.isToday &&

                            styles.todayCircle,
                        ]}

                      >

                        {day.completedSets > 0 ? (

                          <Check

                            size={18}

                            color="#101211"

                            strokeWidth={3}

                          />

                        ) : (

                          <View
                            style={styles.emptyDot}
                          />

                        )}

                      </View>

                      <Text

                        style={[

                          styles.dayLabel,

                          day.isToday &&
                            styles.accent,
                        ]}

                      >

                        {day.label}

                      </Text>

                    </View>

                  )
                )}

              </View>

              <Text style={styles.smallSubtitle}>

                Green indicates a day with
                completed workout sets.

              </Text>

            </View>

          )}

        </Animated.View>

        {/* ============================== */}
        {/* ACHIEVEMENT PROGRESS */}
        {/* ============================== */}

        <Animated.View

          entering={
            FadeInDown.delay(300).duration(350)
          }

        >

          <Pressable

            onPress={openAchievements}

            accessibilityRole="button"

            accessibilityLabel="View achievements"

          >

            <LinearGradient

              colors={[
                '#343020',
                '#2C2B22',
                '#232725',
              ]}

              style={styles.achievementCard}

            >

              <View style={styles.row}>

                <View style={styles.trophyIcon}>

                  <Trophy
                    size={29}
                    color="#FACC15"
                  />

                </View>

                <View style={styles.flex}>

                  <Text style={styles.goldEyebrow}>
                    YOUR COLLECTION
                  </Text>

                  <Text style={styles.cardTitle}>
                    Achievements
                  </Text>

                </View>

                <ChevronRight
                  size={23}
                  color="#FACC15"
                />

              </View>

              <View style={styles.sectionHeader}>

                <Text style={styles.achievementValue}>

                  {initialized

                    ? achievementAnalytics.unlocked

                    : '--'}

                  <Text style={styles.achievementUnit}>

                    {' / '}

                    {achievementAnalytics.total}

                  </Text>

                </Text>

                <Text style={styles.goldText}>

                  {initialized

                    ? `${achievementAnalytics.percentage}% unlocked`

                    : 'Loading...'}

                </Text>

              </View>

              <View style={styles.achievementTrack}>

                <View

                  style={[

                    styles.achievementFill,

                    {
                      width: `${
                        initialized

                          ? achievementAnalytics.percentage

                          : 0
                      }%`,
                    },
                  ]}

                />

              </View>

              <Text style={styles.smallSubtitle}>

                Celebrate every milestone
                in your fitness journey.

              </Text>

            </LinearGradient>

          </Pressable>

        </Animated.View>

        {/* ============================== */}
        {/* WEEKLY CHALLENGES */}
        {/* ============================== */}

        <Animated.View

          entering={
            FadeInDown.delay(350).duration(350)
          }

          style={styles.section}

        >

          <View style={styles.sectionHeader}>

            <Text style={styles.sectionTitle}>
              Weekly challenges
            </Text>

            <Pressable

              onPress={openMissions}

              accessibilityRole="button"

            >

              <Text style={styles.link}>
                View all
              </Text>

            </Pressable>

          </View>

          <Pressable

            onPress={openMissions}

            accessibilityRole="button"

          >

            <LinearGradient

              colors={[
                '#2C4020',
                '#232D20',
                '#191D1A',
              ]}

              style={styles.missionCard}

            >

              <View style={styles.row}>

                <View style={styles.missionIcon}>

                  <Target
                    size={28}
                    color="#B6F43B"
                  />

                </View>

                <View style={styles.flex}>

                  <Text style={styles.cardTitle}>
                    Weekly progress
                  </Text>

                  <Text style={styles.smallSubtitle}>

                    {missionInitialized

                      ? `${missionDashboard.weeklyCompleted} of ${missionDashboard.weeklyTotal} challenges completed`

                      : 'Preparing challenges...'}

                  </Text>

                </View>

                <ChevronRight
                  size={22}
                  color="#B6F43B"
                />

              </View>

              <View style={styles.progressTrack}>

                <View

                  style={[

                    styles.progressFill,

                    {
                      width:
                        `${weeklyMissionPercentage}%`,
                    },
                  ]}

                />

              </View>

              {missionInitialized && (

                <>

                  <View style={styles.divider} />

                  {missionDashboard.weeklyMissions.map(

                    item => (

                      <View

                        key={item.eventId}

                        style={styles.missionItem}

                      >

                        <View

                          style={[

                            styles.missionStatus,

                            item.completed &&

                              styles.missionStatusComplete,
                          ]}

                        >

                          {item.completed ? (

                            <Check

                              size={15}

                              color="#101211"

                              strokeWidth={3}

                            />

                          ) : (

                            <Clock

                              size={14}

                              color="#A4AAA5"

                            />

                          )}

                        </View>

                        <View style={styles.flex}>

                          <Text style={styles.smallTitle}>

                            {item.mission.title}

                          </Text>

                          <Text style={styles.smallSubtitle}>

                            {item.current}

                            {' / '}

                            {item.target}

                            {item.rewarded

                              ? ' · XP earned'

                              : item.completed

                                ? ' · Reward pending'

                                : ' · In progress'}

                          </Text>

                        </View>

                        <Text style={styles.missionXP}>

                          +{item.mission.xp} XP

                        </Text>

                      </View>

                    )
                  )}

                </>

              )}

            </LinearGradient>

          </Pressable>

        </Animated.View>

        {/* ============================== */}
        {/* WORKOUT HISTORY */}
        {/* ============================== */}

        <View style={styles.section}>

          <View style={styles.sectionHeader}>

            <Text style={styles.sectionTitle}>
              Workout history
            </Text>

            <Text style={styles.historyCount}>

              {initialized

                ? `${records.length} sessions`

                : '--'}

            </Text>

          </View>

          <View style={styles.filters}>

            {FILTERS.map(item => (

              <Pressable

                key={item.id}

                accessibilityRole="radio"

                accessibilityState={{

                  selected: filter === item.id,

                }}

                style={[

                  styles.filter,

                  filter === item.id &&
                    styles.activeFilter,
                ]}

                onPress={() => {

                  feedback();

                  setFilter(item.id);

                  setVisibleCount(10);
                }}

              >

                <Text

                  style={[

                    styles.filterText,

                    filter === item.id &&
                      styles.activeFilterText,
                  ]}

                >

                  {item.title}

                </Text>

              </Pressable>

            ))}

          </View>

          {!initialized ? (

            <View style={styles.loadingCard}>

              {loading && (

                <ActivityIndicator
                  size="small"
                  color="#B6F43B"
                />

              )}

              <Text style={styles.subtitle}>

                {loading

                  ? 'Loading workout history...'

                  : 'Workout history unavailable.'}

              </Text>

              {!loading && (

                <Pressable

                  onPress={handleRefresh}

                  accessibilityRole="button"

                >

                  <Text style={styles.link}>
                    Retry
                  </Text>

                </Pressable>

              )}

            </View>

          ) : filteredRecords.length === 0 ? (

            <View style={styles.emptyCard}>

              <View style={styles.emptyIcon}>

                <History
                  size={35}
                  color="#B6F43B"
                />

              </View>

              <Text style={styles.emptyTitle}>

                {records.length === 0

                  ? 'Your journey starts here.'

                  : 'No matching workouts'}

              </Text>

              <Text style={styles.emptyText}>

                {records.length === 0

                  ? 'Complete your first workout to unlock your training statistics.'

                  : 'Select another filter to explore your workout history.'}

              </Text>

              {records.length === 0 && (

                <AppButton

                  title="Explore training"

                  onPress={openTraining}

                />

              )}

            </View>

          ) : (

            filteredRecords

              .slice(0, visibleCount)

              .map(record => (

                <WorkoutHistoryCard

                  key={record.id}

                  record={record}

                  onDelete={() => {

                    void deleteWorkout(record.id)

                      .then(() => {

                        refreshMissions();

                      })

                      .catch(() => {

                        setRefreshError(
                          'Unable to delete workout. Please try again.'
                        );

                      });
                  }}

                />

              ))

          )}

          {initialized &&

            filteredRecords.length >
              visibleCount && (

              <AppButton

                title="Load more workouts"

                variant="secondary"

                showArrow={false}

                onPress={() => {

                  setVisibleCount(
                    count => count + 10
                  );
                }}

              />

            )}

        </View>

        {/* ============================== */}
        {/* REWARDS HUB */}
        {/* ============================== */}

        <Pressable

          onPress={openRewards}

          accessibilityRole="button"

        >

          <LinearGradient

            colors={[
              '#2C4020',
              '#232D20',
              '#191D1A',
            ]}

            style={styles.rewardsBanner}

          >

            <View style={styles.missionIcon}>

              <Trophy
                size={28}
                color="#B6F43B"
              />

            </View>

            <View style={styles.flex}>

              <Text style={styles.cardTitle}>
                Your Rewards Hub
              </Text>

              <Text style={styles.smallSubtitle}>

                Level {gameAnalytics.level.level}

                {' · '}

                {gameAnalytics.level.rank}

              </Text>

              <Text style={styles.missionXP}>

                {gameAnalytics.level.totalXP
                  .toLocaleString('en-IN')}

                {' lifetime XP'}

              </Text>

            </View>

            <ChevronRight
              size={23}
              color="#B6F43B"
            />

          </LinearGradient>

        </Pressable>

        {/* FOOTER */}

        <Text style={styles.footer}>
          PROGRESS, NOT PERFECTION.
        </Text>

      </ScrollView>

    </SafeAreaView>
  );
}

// ==============================
// STYLES
// ==============================

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#101211',
  },

  loadingScreen: {
    flex: 1,
    backgroundColor: '#101211',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },

  content: {
    padding: 20,
    paddingBottom: 35,
    gap: 24,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  brand: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 30,
    letterSpacing: -1.5,
  },

  accent: {
    color: '#B6F43B',
  },

  brandTagline: {
    color: '#8A948B',
    fontFamily: 'Inter_500Medium',
    fontSize: 7,
    letterSpacing: 1.4,
  },

  headerIcon: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: '#293820',
    borderWidth: 1,
    borderColor: '#405332',
    alignItems: 'center',
    justifyContent: 'center',
  },

  headingSection: {
    gap: 7,
  },

  eyebrow: {
    color: '#B6F43B',
    fontFamily: 'Inter_700Bold',
    fontSize: 10,
    letterSpacing: 1.7,
  },

  heading: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 36,
    letterSpacing: -1,
  },

  subtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 21,
  },

  flex: {
    flex: 1,
    gap: 5,
  },

  flexCard: {
    flex: 1,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  section: {
    gap: 13,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },

  sectionTitle: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 20,
  },

  link: {
    color: '#B6F43B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
  },

  smallTitle: {
    color: '#F5F7F5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },

  smallSubtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    lineHeight: 18,
  },

  smallLabel: {
    color: '#A4AAA5',
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
    textAlign: 'center',
  },

  cardTitle: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 20,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },

  xpSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#232725',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#343B34',
    padding: 14,
    gap: 8,
  },

  xpItem: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },

  xpValue: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 23,
  },

  verticalDivider: {
    width: 1,
    height: 42,
    backgroundColor: '#343B34',
  },

  divider: {
    height: 1,
    backgroundColor: '#405332',
  },

  loadingCard: {
    backgroundColor: '#232725',
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },

  completionCard: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#405332',
    padding: 20,
    gap: 16,
  },

  completionIcon: {
    width: 55,
    height: 55,
    borderRadius: 18,
    backgroundColor: '#344B26',
    alignItems: 'center',
    justifyContent: 'center',
  },

  completionValue: {
    color: '#B6F43B',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 35,
  },

  progressTrack: {
    height: 8,
    borderRadius: 10,
    backgroundColor: '#405332',
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    borderRadius: 10,
    backgroundColor: '#B6F43B',
  },

  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  summaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },

  completedValue: {
    color: '#B6F43B',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 26,
  },

  partialValue: {
    color: '#F3A85B',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 26,
  },

  weeklyValue: {
    color: '#69D9C3',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 26,
  },

  streakTile: {
    flex: 1,
    borderRadius: 23,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },

  tileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  flameIcon: {
    width: 47,
    height: 47,
    borderRadius: 15,
    backgroundColor: '#493322',
    alignItems: 'center',
    justifyContent: 'center',
  },

  workoutIcon: {
    width: 47,
    height: 47,
    borderRadius: 15,
    backgroundColor: '#263C34',
    alignItems: 'center',
    justifyContent: 'center',
  },

  streakValue: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 33,
  },

  streakUnit: {
    color: '#A4AAA5',
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
  },

  orangeText: {
    color: '#F3A85B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
  },

  tealText: {
    color: '#69D9C3',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
  },

  protectionCard: {
    backgroundColor: '#192925',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#304A40',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  calendarCard: {
    backgroundColor: '#232725',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#343B34',
    padding: 16,
    gap: 17,
  },

  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },

  dayItem: {
    flex: 1,
    alignItems: 'center',
    gap: 7,
  },

  dayCircle: {
    width: 33,
    height: 33,
    borderRadius: 17,
    backgroundColor: '#343B34',
    borderWidth: 1,
    borderColor: '#454A45',
    alignItems: 'center',
    justifyContent: 'center',
  },

  completedDay: {
    backgroundColor: '#B6F43B',
    borderColor: '#B6F43B',
  },

  todayCircle: {
    borderColor: '#B6F43B',
    borderWidth: 2,
  },

  emptyDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#8A948B',
  },

  dayLabel: {
    color: '#A4AAA5',
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
  },

  achievementCard: {
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#49432C',
    padding: 20,
    gap: 17,
  },

  trophyIcon: {
    width: 55,
    height: 55,
    borderRadius: 18,
    backgroundColor: '#454026',
    alignItems: 'center',
    justifyContent: 'center',
  },

  goldEyebrow: {
    color: '#FACC15',
    fontFamily: 'Inter_700Bold',
    fontSize: 9,
    letterSpacing: 1.2,
  },

  achievementValue: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 35,
  },

  achievementUnit: {
    color: '#A4AAA5',
    fontSize: 20,
  },

  goldText: {
    color: '#FACC15',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
  },

  achievementTrack: {
    height: 8,
    borderRadius: 8,
    backgroundColor: '#49432C',
    overflow: 'hidden',
  },

  achievementFill: {
    height: '100%',
    borderRadius: 8,
    backgroundColor: '#FACC15',
  },

  missionCard: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#405332',
    padding: 18,
    gap: 17,
  },

  missionIcon: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: '#344B26',
    alignItems: 'center',
    justifyContent: 'center',
  },

  missionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  missionStatus: {
    width: 29,
    height: 29,
    borderRadius: 10,
    backgroundColor: '#343B34',
    alignItems: 'center',
    justifyContent: 'center',
  },

  missionStatusComplete: {
    backgroundColor: '#B6F43B',
  },

  missionXP: {
    color: '#B6F43B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
  },

  historyCount: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
  },

  filters: {
    flexDirection: 'row',
    gap: 8,
  },

  filter: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: '#232725',
    borderWidth: 1,
    borderColor: '#343B34',
    borderRadius: 14,
    alignItems: 'center',
  },

  activeFilter: {
    backgroundColor: '#26391D',
    borderColor: '#B6F43B',
  },

  filterText: {
    color: '#A4AAA5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },

  activeFilterText: {
    color: '#B6F43B',
  },

  emptyCard: {
    backgroundColor: '#232725',
    borderRadius: 24,
    padding: 24,
    gap: 15,
  },

  emptyIcon: {
    alignSelf: 'center',
    width: 75,
    height: 75,
    borderRadius: 25,
    backgroundColor: '#26391D',
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyTitle: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 21,
    textAlign: 'center',
  },

  emptyText: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
  },

  errorCard: {
    backgroundColor: '#33291F',
    borderRadius: 16,
    padding: 15,
    flexDirection: 'row',
    gap: 10,
  },

  errorText: {
    color: '#F3A85B',
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
  },

  retryText: {
    color: '#B6F43B',
    fontFamily: 'Inter_700Bold',
    fontSize: 12,
  },

  rewardsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#405332',
  },

  footer: {
    color: '#8A948B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 9,
    letterSpacing: 2,
    textAlign: 'center',
  },

});