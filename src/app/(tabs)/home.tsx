
import { useEffect, useState } from 'react';

import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { Redirect, useRouter } from 'expo-router';

import Animated, {
    FadeInDown,
} from 'react-native-reanimated';

import {
    ArrowUpRight,
    CalendarDays,
    Clock,
    Moon,
    Target,
} from 'lucide-react-native';

import ActivityRings from '@/components/dashboard/ActivityRings';

import AutopilotCard from '@/components/dashboard/AutopilotCard';

import WorkoutCard from '@/components/dashboard/WorkoutCard';

import { useFitnessStore } from '@/store/useFitnessStore';

import { useWorkoutStore } from '@/store/useWorkoutStore';

export default function HomeScreen() {

  const router = useRouter();

  // ==============================
  // FITNESS STORE
  // ==============================

  const profile = useFitnessStore(
    (state) => state.profile
  );

  const onboardingCompleted = useFitnessStore(
    (state) => state.onboardingCompleted
  );

  // ==============================
  // WORKOUT STORE
  // ==============================

  const weeklyPlan = useWorkoutStore(
    (state) => state.weeklyPlan
  );

  const ensurePlan = useWorkoutStore(
    (state) => state.ensurePlan
  );

  const [hydrated, setHydrated] = useState(
    useWorkoutStore.persist.hasHydrated() &&
    useFitnessStore.persist.hasHydrated()
  );

  // ==============================
  // STORE HYDRATION
  // ==============================

  useEffect(() => {

    const checkHydration = () => {
      setHydrated(
        useWorkoutStore.persist.hasHydrated() &&
        useFitnessStore.persist.hasHydrated()
      );
    };

    const unsubscribeWorkout =
      useWorkoutStore.persist
        .onFinishHydration(checkHydration);

    const unsubscribeFitness =
      useFitnessStore.persist
        .onFinishHydration(checkHydration);

    checkHydration();

    return () => {
      unsubscribeWorkout();
      unsubscribeFitness();
    };

  }, []);

  // ==============================
  // GENERATE PERSONALIZED PLAN
  // ==============================

  useEffect(() => {

    if (hydrated && onboardingCompleted) {
      ensurePlan(profile);
    }

  }, [
    hydrated,
    onboardingCompleted,
    profile,
    ensurePlan,
  ]);

  // ==============================
  // LOADING & ROUTE GUARD
  // ==============================

  if (!hydrated) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator
          size="large"
          color="#B6F43B"
        />

        <Text style={styles.loadingText}>
          Preparing your dashboard...
        </Text>
      </View>
    );
  }

  if (!onboardingCompleted) {
    return <Redirect href="/" />;
  }

  // ==============================
  // DASHBOARD DATA
  // ==============================

  const firstName =
    profile.name.trim().split(' ')[0] ||
    'Champion';

  const hour = new Date().getHours();

  const greeting =
    hour < 12
      ? 'Good morning'
      : hour < 17
        ? 'Good afternoon'
        : 'Good evening';

  const currentDate =
    new Date().toLocaleDateString(
      'en-IN',
      {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }
    );

  const todayIndex =
    (new Date().getDay() + 6) % 7;

  const todayPlan =
    weeklyPlan?.days[todayIndex];

  const todayWorkout =
    todayPlan?.workout;

  const openTraining = () => {
    router.navigate('./train');
  };

  const openProfile = () => {
    router.navigate('./profile');
  };

  // ==============================
  // MAIN UI
  // ==============================

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'left', 'right']}
    >

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >

        {/* HEADER */}

        <Animated.View
          entering={FadeInDown.duration(400)}
          style={styles.header}
        >

          <Text style={styles.brand}>
            pace
            <Text style={styles.accent}>
              fold.
            </Text>
          </Text>

          <Pressable
            style={styles.avatar}
            onPress={openProfile}
            accessibilityRole="button"
            accessibilityLabel="Open profile"
          >
            <Text style={styles.avatarText}>
              {firstName.charAt(0).toUpperCase()}
            </Text>
          </Pressable>

        </Animated.View>

        {/* GREETING */}

        <Animated.View
          entering={
            FadeInDown.delay(80).duration(400)
          }
          style={styles.greetingSection}
        >

          <Text style={styles.date}>
            {currentDate}
          </Text>

          <Text style={styles.greeting}>
            {greeting},
          </Text>

          <Text style={styles.userName}>
            {firstName}.
          </Text>

          <Text style={styles.subtitle}>
            A better you starts today.
          </Text>

        </Animated.View>

        {/* ACTIVITY RINGS */}

        <Animated.View
          entering={
            FadeInDown.delay(160).duration(400)
          }
        >
          <ActivityRings />
        </Animated.View>

        {/* AUTOPILOT */}

        {todayWorkout && (
          <Animated.View
            entering={
              FadeInDown.delay(240).duration(400)
            }
          >

            <AutopilotCard
              workoutMinutes={
                todayWorkout.estimatedMinutes
              }
              onPress={openTraining}
            />

          </Animated.View>
        )}

        {/* TODAY'S WORKOUT */}

        <Animated.View
          entering={
            FadeInDown.delay(320).duration(400)
          }
          style={styles.section}
        >

          <View style={styles.sectionHeader}>

            <Text style={styles.sectionTitle}>
              Today's plan
            </Text>

            <Pressable
              onPress={openTraining}
              accessibilityRole="button"
            >
              <Text style={styles.link}>
                View schedule
              </Text>
            </Pressable>

          </View>

          {todayWorkout ? (

            <WorkoutCard
              title={todayWorkout.name}
              duration={
                todayWorkout.estimatedMinutes
              }
              level={todayWorkout.difficulty}
              onPress={openTraining}
            />

          ) : todayPlan?.isRestDay ? (

            <Pressable
              style={styles.restCard}
              onPress={openTraining}
              accessibilityRole="button"
            >

              <View style={styles.restHeader}>

                <View style={styles.restIcon}>
                  <Moon
                    size={28}
                    color="#69D9C3"
                  />
                </View>

                <ArrowUpRight
                  size={22}
                  color="#69D9C3"
                />

              </View>

              <Text style={styles.restLabel}>
                RECOVERY DAY
              </Text>

              <Text style={styles.restTitle}>
                Rest & recover.
              </Text>

              <Text style={styles.restDescription}>
                Recovery is part of your progress.
                Stay hydrated, move gently and
                prepare for your next workout.
              </Text>

              <Text style={styles.restLink}>
                Explore weekly schedule
              </Text>

            </Pressable>

          ) : (

            <View style={styles.targetCard}>

              <ActivityIndicator
                size="small"
                color="#B6F43B"
              />

              <Text style={styles.subtitle}>
                Preparing your training plan...
              </Text>

            </View>

          )}

        </Animated.View>

        {/* WEEKLY TARGETS */}

        <Animated.View
          entering={
            FadeInDown.delay(400).duration(400)
          }
          style={styles.section}
        >

          <Text style={styles.sectionTitle}>
            Weekly targets
          </Text>

          <View style={styles.statsRow}>

            <View style={styles.statCard}>

              <CalendarDays
                size={24}
                color="#B6F43B"
              />

              <Text style={styles.statValue}>
                {weeklyPlan?.totalWorkoutDays ?? '--'}
              </Text>

              <Text style={styles.statLabel}>
                Scheduled days
              </Text>

            </View>

            <View style={styles.statCard}>

              <Clock
                size={24}
                color="#69D9C3"
              />

              <Text style={styles.statValue}>
                {weeklyPlan?.totalMinutes ?? '--'}

                <Text style={styles.statUnit}>
                  {' min'}
                </Text>
              </Text>

              <Text style={styles.statLabel}>
                Weekly training
              </Text>

            </View>

          </View>

          <View style={styles.targetCard}>

            <View style={styles.targetIcon}>

              <Target
                size={27}
                color="#B6F43B"
              />

            </View>

            <View style={styles.targetInfo}>

              <Text style={styles.targetTitle}>
                Target weight
              </Text>

              <Text style={styles.subtitle}>
                Your personal fitness goal
              </Text>

            </View>

            <Text style={styles.targetValue}>
              {profile.targetWeight || '--'}

              <Text style={styles.statUnit}>
                {' kg'}
              </Text>
            </Text>

          </View>

        </Animated.View>

        {/* FOOTER */}

        <Text style={styles.footer}>
          YOUR FITNESS. ON AUTOPILOT.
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

  loading: {
    flex: 1,
    backgroundColor: '#101211',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 15,
  },

  loadingText: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 30,
    gap: 24,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  brand: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 30,
    letterSpacing: -1.5,
    color: '#F5F7F5',
  },

  accent: {
    color: '#B6F43B',
  },

  avatar: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: '#293820',
    borderWidth: 1,
    borderColor: '#405332',
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    color: '#B6F43B',
    fontFamily: 'Inter_700Bold',
    fontSize: 18,
  },

  greetingSection: {
    gap: 5,
  },

  date: {
    color: '#8A948B',
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    marginBottom: 5,
  },

  greeting: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 34,
    letterSpacing: -1,
  },

  userName: {
    color: '#B6F43B',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 39,
    letterSpacing: -1.5,
  },

  subtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 21,
  },

  section: {
    gap: 14,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  sectionTitle: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 19,
  },

  link: {
    color: '#B6F43B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },

  statCard: {
    flex: 1,
    backgroundColor: '#232725',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: '#343B34',
    gap: 12,
  },

  statValue: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 32,
  },

  statUnit: {
    color: '#A4AAA5',
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
  },

  statLabel: {
    color: '#A4AAA5',
    fontFamily: 'Inter_500Medium',
    fontSize: 11,
  },

  targetCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#232725',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#343B34',
    padding: 16,
    gap: 12,
  },

  targetIcon: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: '#303B2A',
    justifyContent: 'center',
    alignItems: 'center',
  },

  targetInfo: {
    flex: 1,
    gap: 5,
  },

  targetTitle: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 14,
  },

  targetValue: {
    color: '#B6F43B',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 25,
  },

  restCard: {
    backgroundColor: '#192925',
    borderRadius: 26,
    borderWidth: 1,
    borderColor: '#304A40',
    padding: 22,
    gap: 14,
  },

  restHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  restIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: '#263C34',
    justifyContent: 'center',
    alignItems: 'center',
  },

  restLabel: {
    color: '#69D9C3',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
    letterSpacing: 1.4,
  },

  restTitle: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 30,
  },

  restDescription: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 22,
  },

  restLink: {
    color: '#69D9C3',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    marginTop: 4,
  },

  footer: {
    color: '#8A948B',
    fontFamily: 'Inter_500Medium',
    fontSize: 9,
    letterSpacing: 2,
    textAlign: 'center',
    marginTop: 5,
  },

});
