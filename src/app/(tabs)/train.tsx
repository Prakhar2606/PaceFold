import {
    useEffect,
    useState,
} from 'react';

import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { LinearGradient } from 'expo-linear-gradient';

import Animated, {
    FadeInDown,
} from 'react-native-reanimated';

import {
    CalendarDays,
    Clock,
    Droplets,
    Dumbbell,
    Footprints,
    HeartPulse,
    LibraryBig,
    Moon,
    Play,
    Plus,
    RefreshCw,
    Sparkles,
    TriangleAlert,
} from 'lucide-react-native';

import {
    Redirect,
    useRouter,
} from 'expo-router';

import { useFitnessStore } from '@/store/useFitnessStore';

import { useWorkoutStore } from '@/store/useWorkoutStore';

import { useSessionStore } from '@/store/useSessionStore';

import WeeklySchedule from '@/components/workout/WeeklySchedule';

import ExerciseCard from '@/components/workout/ExerciseCard';

import ExerciseEditor from '@/components/workout/ExerciseEditor';

import AppButton from '@/components/common/AppButton';

import type {
    Workout,
    WorkoutExercise,
} from '@/types/workout';

import { getExerciseById } from '@/data/exercises';

export default function TrainScreen() {

  const router = useRouter();

  const profile = useFitnessStore(
    (state) => state.profile
  );

  const onboardingCompleted = useFitnessStore(
    (state) => state.onboardingCompleted
  );

  const weeklyPlan = useWorkoutStore(
    (state) => state.weeklyPlan
  );

  const ensurePlan = useWorkoutStore(
    (state) => state.ensurePlan
  );

  const regeneratePlan = useWorkoutStore(
    (state) => state.regeneratePlan
  );

  const removeExercise = useWorkoutStore(
    (state) => state.removeExercise
  );

  const updateExercise = useWorkoutStore(
    (state) => state.updateExercise
  );

  const session = useSessionStore(
    (state) => state.session
  );

  const startWorkout = useSessionStore(
    (state) => state.startWorkout
  );

  const resetSession = useSessionStore(
    (state) => state.resetSession
  );

  const [hydrated, setHydrated] = useState(
    useWorkoutStore.persist.hasHydrated() &&
    useFitnessStore.persist.hasHydrated()
  );

  const [selectedDay, setSelectedDay] =
    useState(
      (new Date().getDay() + 6) % 7
    );

  const [editingItem, setEditingItem] =
    useState<WorkoutExercise | null>(null);

  // ==========================
  // STORE HYDRATION
  // ==========================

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

  // ==========================
  // LOADING
  // ==========================

  if (!hydrated) {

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

  if (!weeklyPlan) {

    return (
      <View style={styles.loading}>

        <ActivityIndicator
          size="large"
          color="#B6F43B"
        />

        <Text style={styles.subtitle}>
          Preparing your workout plan...
        </Text>

      </View>
    );
  }

  // ==========================
  // WORKOUT DATA
  // ==========================

  const day = weeklyPlan.days[selectedDay];

  const workout = day?.workout;

  const recoveryDays = weeklyPlan.days.filter(
    (item) =>
      item.workout?.name === 'Active Recovery'
  ).length;

  const strengthDays =
    weeklyPlan.totalWorkoutDays -
    recoveryDays;

  const exceedsDuration =
    (workout?.estimatedMinutes ?? 0) >
    profile.workoutMinutes;

  const maxSets =
    workout?.name === 'Active Recovery'
      ? 1
      : profile.fitnessLevel === 'beginner'
        ? 3
        : 5;

  const hasActiveSession =
    session !== null &&
    session.phase !== 'completed' &&
    session.phase !== 'cancelled' &&
    session.phase !== 'idle';

  // ==========================
  // START WORKOUT
  // ==========================

  const handleStartWorkout = (
    selectedWorkout: Workout
  ) => {

    const current =
      useSessionStore.getState().session;

    const active =
      current !== null &&
      current.phase !== 'completed' &&
      current.phase !== 'cancelled' &&
      current.phase !== 'idle';

    if (active) {

      Alert.alert(
        'Workout already active',
        'Resume your existing workout before starting another session.',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Resume workout',
            onPress: () =>
              router.push('/workout-player'),
          },
        ]
      );

      return;
    }

    if (
      selectedWorkout.exercises.length === 0
    ) {

      Alert.alert(
        'Workout unavailable',
        'Add at least one exercise first.'
      );

      return;
    }

    const beginWorkout = () => {

      try {

        resetSession();

        startWorkout(selectedWorkout);

        router.push('/workout-player');

      } catch (error) {

        Alert.alert(
          'Unable to start workout',
          error instanceof Error
            ? error.message
            : 'Please try again.'
        );
      }
    };

    Alert.alert(
      'Ready to train?',
      'Warm up comfortably before starting your workout.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Start workout',
          onPress: beginWorkout,
        },
      ]
    );
  };

  // ==========================
  // EXERCISE LIBRARY
  // ==========================

  const openLibrary = () => {

    router.push({
      pathname: '/exercise-library',
      params: {
        mode: 'browse',
      },
    });
  };

  const handleAdd = () => {

    router.push({
      pathname: '/exercise-library',
      params: {
        mode: 'add',
        dayIndex: String(selectedDay),
      },
    });
  };

  const handleReplace = (
    item: WorkoutExercise
  ) => {

    router.push({
      pathname: '/exercise-library',
      params: {
        mode: 'replace',
        dayIndex: String(selectedDay),
        itemId: item.id,
      },
    });
  };

  // ==========================
  // REMOVE EXERCISE
  // ==========================

  const handleRemove = (
    item: WorkoutExercise
  ) => {

    const exercise = getExerciseById(
      item.exerciseId
    );

    Alert.alert(
      'Remove exercise?',
      `Remove ${
        exercise?.name ?? 'this exercise'
      } from your workout?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {

            const result = removeExercise(
              selectedDay,
              item.id,
              profile
            );

            if (!result.success) {

              Alert.alert(
                'Unable to remove exercise',
                result.message
              );
            }
          },
        },
      ]
    );
  };

  // ==========================
  // CUSTOMIZE EXERCISE
  // ==========================

  const handleSave = (values: {
    sets: number;
    reps: number;
    durationSeconds: number;
    restSeconds: number;
  }) => {

    if (!editingItem) {
      return;
    }

    const result = updateExercise(
      selectedDay,
      editingItem.id,
      values,
      profile
    );

    if (!result.success) {

      Alert.alert(
        'Unable to save changes',
        result.message
      );

      return;
    }

    setEditingItem(null);
  };

  // ==========================
  // REGENERATE PLAN
  // ==========================

  const handleRegenerate = () => {

    Alert.alert(
      'Rebuild workout plan?',
      'Your customized exercises and settings will be replaced with a newly generated plan.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Rebuild',
          style: 'destructive',
          onPress: () => {

            setEditingItem(null);

            regeneratePlan(profile);
          },
        },
      ]
    );
  };

  // ==========================
  // MAIN UI
  // ==========================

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

          <View style={styles.headerActions}>

            <Pressable
              style={styles.iconButton}
              accessibilityRole="button"
              accessibilityLabel="Exercise library"
              onPress={openLibrary}
            >

              <LibraryBig
                size={21}
                color="#B6F43B"
              />

            </Pressable>

            <Pressable
              style={styles.iconButton}
              accessibilityRole="button"
              accessibilityLabel="Rebuild workout plan"
              onPress={handleRegenerate}
            >

              <RefreshCw
                size={21}
                color="#B6F43B"
              />

            </Pressable>

          </View>

        </Animated.View>

        {/* HEADING */}

        <Animated.View
          entering={FadeInDown.delay(80)}
          style={styles.headingSection}
        >

          <Text style={styles.eyebrow}>
            PERSONALIZED TRAINING
          </Text>

          <Text style={styles.heading}>
            Train smarter.
          </Text>

          <Text style={styles.subtitle}>
            Every session brings you closer.
          </Text>

        </Animated.View>

        {/* ACTIVE SESSION BANNER */}

        {hasActiveSession && (

          <Pressable
            style={styles.activeSessionCard}
            accessibilityRole="button"
            onPress={() =>
              router.push('/workout-player')
            }
          >

            <View style={styles.activeIcon}>

              <Play
                size={25}
                color="#101211"
              />

            </View>

            <View style={styles.flexInfo}>

              <Text style={styles.eyebrow}>
                WORKOUT IN PROGRESS
              </Text>

              <Text style={styles.tipTitle}>
                {session?.workout.name}
              </Text>

              <Text style={styles.subtitle}>
                Tap to resume your session.
              </Text>

            </View>

          </Pressable>

        )}

        {/* WEEKLY STATISTICS */}

        <Animated.View
          entering={FadeInDown.delay(160)}
          style={styles.statsRow}
        >

          <View style={styles.statCard}>

            <CalendarDays
              size={24}
              color="#B6F43B"
            />

            <Text style={styles.statValue}>
              {weeklyPlan.totalWorkoutDays}
            </Text>

            <Text style={styles.statLabel}>
              Scheduled days
            </Text>

          </View>

          <View style={styles.statCard}>

            <Clock size={24} color="#69D9C3" />

            <Text style={styles.statValue}>
              {weeklyPlan.totalMinutes}
              <Text style={styles.unit}>m</Text>
            </Text>

            <Text style={styles.statLabel}>
              Weekly training
            </Text>

          </View>

        </Animated.View>

        <Text style={styles.scheduleSummary}>
          {strengthDays} training days
          {' · '}
          {recoveryDays} active recovery days
          {' · '}
          {7 - weeklyPlan.totalWorkoutDays}
          {' rest days'}
        </Text>

        {/* WEEKLY SCHEDULE */}

        <Animated.View
          entering={FadeInDown.delay(240)}
        >

          <WeeklySchedule
            days={weeklyPlan.days}
            selectedDay={selectedDay}
            onSelectDay={(index) => {

              setEditingItem(null);

              setSelectedDay(index);
            }}
          />

        </Animated.View>

        <Text style={styles.selectedDay}>
          {day?.dayName.toUpperCase()}
          {
            selectedDay ===
              (new Date().getDay() + 6) % 7
                ? ' · TODAY'
                : ''
          }
        </Text>

        {/* WORKOUT SECTION */}

        {workout ? (

          <Animated.View
            key={workout.id}
            entering={FadeInDown.duration(350)}
            style={styles.workoutSection}
          >

            <LinearGradient
              colors={['#2C4020', '#19241A']}
              style={styles.workoutHero}
            >

              <View style={styles.heroHeader}>

                <Sparkles
                  size={21}
                  color="#B6F43B"
                />

                <Text style={styles.heroLabel}>
                  YOUR PERSONALIZED PLAN
                </Text>

              </View>

              <View style={styles.heroIcon}>

                <Dumbbell
                  size={55}
                  strokeWidth={1.5}
                  color="#B6F43B"
                />

              </View>

              <Text style={styles.workoutName}>
                {workout.name}
              </Text>

              <Text style={styles.description}>
                {workout.description}
              </Text>

              <View style={styles.workoutMeta}>

                <Clock
                  size={17}
                  color="#BCC8B6"
                />

                <Text style={styles.metaText}>
                  {workout.estimatedMinutes} min
                </Text>

                <Dumbbell
                  size={17}
                  color="#BCC8B6"
                />

                <Text style={styles.metaText}>
                  {workout.exercises.length}
                  {' exercises'}
                </Text>

              </View>

              {exceedsDuration && (

                <View style={styles.warningBox}>

                  <TriangleAlert
                    size={20}
                    color="#F3A85B"
                  />

                  <Text style={styles.warningText}>
                    This workout exceeds your
                    preferred
                    {` ${profile.workoutMinutes}-minute `}
                    duration.
                  </Text>

                </View>

              )}

              {/* ACTUAL START WORKOUT */}

              <AppButton
                title={
                  hasActiveSession
                    ? 'Resume active workout'
                    : 'Start workout'
                }
                onPress={() => {

                  if (hasActiveSession) {

                    router.push('/workout-player');

                  } else {

                    handleStartWorkout(workout);
                  }
                }}
              />

              <Text style={styles.playerNote}>
                Guided sets, reps and recovery timers.
              </Text>

            </LinearGradient>

            {/* EXERCISE LINEUP */}

            <View style={styles.sectionHeader}>

              <Text style={styles.sectionTitle}>
                Exercise lineup
              </Text>

              <Text style={styles.exerciseCount}>
                {workout.exercises.length}
                {' exercises'}
              </Text>

            </View>

            <Text style={styles.subtitle}>
              Tap an exercise to view instructions
              or customize your training.
            </Text>

            {workout.exercises.map(
              (item, index) => (

                <ExerciseCard
                  key={`${workout.id}-${item.id}`}
                  item={item}
                  index={index}
                  onEdit={() =>
                    setEditingItem(item)
                  }
                  onReplace={() =>
                    handleReplace(item)
                  }
                  onRemove={() =>
                    handleRemove(item)
                  }
                />

              )
            )}

            {/* ADD EXERCISE */}

            <Pressable
              style={styles.addButton}
              accessibilityRole="button"
              onPress={handleAdd}
            >

              <Plus
                size={23}
                color="#B6F43B"
              />

              <Text style={styles.addButtonText}>
                Add exercise
              </Text>

            </Pressable>

            {/* WARM UP */}

            <View style={styles.warmupCard}>

              <HeartPulse
                size={26}
                color="#F3A85B"
              />

              <View style={styles.flexInfo}>

                <Text style={styles.tipTitle}>
                  Warm-up & cool-down
                </Text>

                <Text style={styles.subtitle}>
                  Estimated workout time includes
                  3 minutes each for warm-up
                  and cool-down. Perform these
                  separately from the live session.
                </Text>

              </View>

            </View>

          </Animated.View>

        ) : (

          <Animated.View
            key={`rest-${selectedDay}`}
            entering={FadeInDown.duration(350)}
            style={styles.restCard}
          >

            <View style={styles.restIcon}>

              <Moon
                size={48}
                color="#69D9C3"
                strokeWidth={1.5}
              />

            </View>

            <Text style={styles.restTitle}>
              Rest & recover.
            </Text>

            <Text style={styles.restDescription}>
              Recovery is part of your progress.
              Give your body time to rebuild.
            </Text>

            <View style={styles.recoveryTip}>

              <Footprints
                size={23}
                color="#B6F43B"
              />

              <Text style={styles.recoveryText}>
                Take a comfortable walk
              </Text>

            </View>

            <View style={styles.recoveryTip}>

              <Droplets
                size={23}
                color="#69D9C3"
              />

              <Text style={styles.recoveryText}>
                Stay hydrated
              </Text>

            </View>

            <View style={styles.recoveryTip}>

              <HeartPulse
                size={23}
                color="#F3A85B"
              />

              <Text style={styles.recoveryText}>
                Try gentle mobility exercises
              </Text>

            </View>

          </Animated.View>

        )}

        {/* EXERCISE LIBRARY */}

        <Pressable
          style={styles.libraryCard}
          onPress={openLibrary}
          accessibilityRole="button"
        >

          <View style={styles.libraryIcon}>

            <LibraryBig
              size={27}
              color="#B6F43B"
            />

          </View>

          <View style={styles.flexInfo}>

            <Text style={styles.tipTitle}>
              Explore exercise library
            </Text>

            <Text style={styles.subtitle}>
              Discover exercises for every fitness goal.
            </Text>

          </View>

        </Pressable>

        <Text style={styles.footer}>
          CONSISTENCY OVER PERFECTION.
        </Text>

      </ScrollView>

      {/* EXERCISE EDITOR */}

      <ExerciseEditor
        visible={editingItem !== null}
        item={editingItem}
        maxSets={maxSets}
        onClose={() => setEditingItem(null)}
        onSave={handleSave}
      />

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
    gap: 15,
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 30,
    gap: 22,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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

  headerActions: {
    flexDirection: 'row',
    gap: 9,
  },

  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: '#232725',
    borderWidth: 1,
    borderColor: '#343B34',
    alignItems: 'center',
    justifyContent: 'center',
  },

  headingSection: {
    gap: 8,
  },

  eyebrow: {
    color: '#B6F43B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
    letterSpacing: 1.4,
  },

  heading: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 37,
    letterSpacing: -1.3,
  },

  subtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 21,
  },

  activeSessionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#26391D',
    borderWidth: 1,
    borderColor: '#B6F43B',
    borderRadius: 20,
    padding: 16,
    gap: 14,
  },

  activeIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#B6F43B',
    alignItems: 'center',
    justifyContent: 'center',
  },

  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },

  statCard: {
    flex: 1,
    backgroundColor: '#232725',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#343B34',
    padding: 18,
    gap: 10,
  },

  statValue: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 36,
  },

  unit: {
    color: '#A4AAA5',
    fontSize: 19,
  },

  statLabel: {
    color: '#A4AAA5',
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
  },

  scheduleSummary: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    lineHeight: 18,
  },

  selectedDay: {
    color: '#B6F43B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
    letterSpacing: 1.5,
  },

  workoutSection: {
    gap: 14,
  },

  workoutHero: {
    padding: 22,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: '#405332',
    gap: 16,
  },

  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  heroLabel: {
    color: '#B6F43B',
    fontFamily: 'Inter_700Bold',
    fontSize: 10,
    letterSpacing: 0.8,
  },

  heroIcon: {
    alignSelf: 'center',
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 1,
    borderColor: '#536D36',
    backgroundColor: '#26391D',
    justifyContent: 'center',
    alignItems: 'center',
  },

  workoutName: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 31,
    lineHeight: 36,
  },

  description: {
    color: '#BCC8B6',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 22,
  },

  workoutMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 9,
  },

  metaText: {
    color: '#BCC8B6',
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
  },

  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#30291F',
    borderRadius: 13,
    padding: 12,
    gap: 10,
  },

  warningText: {
    flex: 1,
    color: '#F3A85B',
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    lineHeight: 19,
  },

  playerNote: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    textAlign: 'center',
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },

  sectionTitle: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 19,
  },

  exerciseCount: {
    color: '#B6F43B',
    fontFamily: 'Inter_500Medium',
    fontSize: 11,
  },

  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#536D36',
    borderStyle: 'dashed',
    backgroundColor: '#19241A',
    borderRadius: 18,
    padding: 18,
    gap: 10,
  },

  addButtonText: {
    color: '#B6F43B',
    fontFamily: 'Inter_700Bold',
    fontSize: 14,
  },

  warmupCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#232725',
    padding: 17,
    borderRadius: 18,
    gap: 12,
  },

  flexInfo: {
    flex: 1,
    gap: 5,
  },

  tipTitle: {
    color: '#F5F7F5',
    fontFamily: 'Inter_700Bold',
    fontSize: 14,
  },

  restCard: {
    backgroundColor: '#192925',
    borderRadius: 26,
    borderWidth: 1,
    borderColor: '#304A40',
    padding: 24,
    alignItems: 'center',
    gap: 18,
  },

  restIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#263C34',
    alignItems: 'center',
    justifyContent: 'center',
  },

  restTitle: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 30,
    textAlign: 'center',
  },

  restDescription: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 23,
    textAlign: 'center',
  },

  recoveryTip: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#263C34',
    borderRadius: 15,
    padding: 14,
    gap: 12,
  },

  recoveryText: {
    flex: 1,
    color: '#F5F7F5',
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
  },

  libraryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#232725',
    borderWidth: 1,
    borderColor: '#343B34',
    borderRadius: 20,
    padding: 16,
    gap: 13,
  },

  libraryIcon: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: '#303B2A',
    alignItems: 'center',
    justifyContent: 'center',
  },

  footer: {
    color: '#8A948B',
    fontFamily: 'Inter_500Medium',
    fontSize: 9,
    letterSpacing: 2,
    textAlign: 'center',
  },
});