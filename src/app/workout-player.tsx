import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from 'react';

import {
    Alert,
    AppState,
    BackHandler,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    useWindowDimensions,
    View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
    Stack,
    useFocusEffect,
    useRouter,
} from 'expo-router';

import Animated, {
    FadeIn,
    FadeInDown,
} from 'react-native-reanimated';

import {
    Check,
    ChevronDown,
    ChevronUp,
    Clock,
    Dumbbell,
    Info,
    Lightbulb,
    Minus,
    Pause,
    Play,
    Plus,
    ShieldCheck,
    Timer,
    Volume2,
    VolumeX,
    X,
} from 'lucide-react-native';

import * as Haptics from 'expo-haptics';

import { useSessionStore } from '@/store/useSessionStore';

import { useVoiceStore } from '@/store/useVoiceStore';

import { useVoiceCoach } from '@/hooks/useVoiceCoach';

import { voiceCoach } from '@/engines/VoiceCoach';

import { getExerciseById } from '@/data/exercises';

import SessionRing from '@/components/workout/SessionRing';

import SetIndicator from '@/components/workout/SetIndicator';

import RestScreen from '@/components/workout/RestScreen';

import SessionSummary from '@/components/workout/SessionSummary';

import VoiceSettings from '@/components/workout/VoiceSettings';

import AppButton from '@/components/common/AppButton';

function formatTime(seconds: number): string {

  const minutes = Math.floor(seconds / 60);

  const remaining = seconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(
    remaining
  ).padStart(2, '0')}`;
}

export default function WorkoutPlayerScreen() {

  const router = useRouter();

  const { width } = useWindowDimensions();

  const ringSize = Math.min(250, width - 60);

  const {
    session,
    result,
    progress,
    addRep,
    removeRep,
    completeSet,
    tick,
    pauseWorkout,
    resumeWorkout,
    skipRest,
    addRest,
    cancelWorkout,
    resetSession,
  } = useSessionStore();

  const voiceEnabled = useVoiceStore(
    (state) => state.settings.enabled
  );

  const toggleVoice = useVoiceStore(
    (state) => state.toggleVoice
  );

  const [showInstructions, setShowInstructions] =
    useState(false);

  const [showVoiceSettings, setShowVoiceSettings] =
    useState(false);

  const [focused, setFocused] =
    useState(false);

  const previousPhase =
    useRef<string | null>(null);

  const exitDialogOpen =
    useRef(false);

  // ==========================
  // INTELLIGENT VOICE COACH
  // ==========================

  useVoiceCoach(
    showVoiceSettings || !focused
  );

  // ==========================
  // SESSION TIMER
  // ==========================

  useFocusEffect(

    useCallback(() => {

      setFocused(true);

      const interval = setInterval(() => {

        if (
          AppState.currentState === 'active' ||
          AppState.currentState === null
        ) {
          tick();
        }

      }, 250);

      const subscription =
        AppState.addEventListener(
          'change',
          (state) => {

            if (state !== 'active') {

              pauseWorkout();

              void voiceCoach.stop();
            }
          }
        );

      return () => {

        clearInterval(interval);

        subscription.remove();

        setFocused(false);

        pauseWorkout();

        void voiceCoach.stop();
      };

    }, [tick, pauseWorkout])

  );

  // ==========================
  // PHASE HAPTICS
  // ==========================

  useEffect(() => {

    const phase = session?.phase ?? null;

    if (phase === previousPhase.current) {
      return;
    }

    previousPhase.current = phase;

    if (
      phase === 'rest' ||
      phase === 'completed'
    ) {

      Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Success
      ).catch(() => {});

    } else if (phase === 'exercise') {

      Haptics.impactAsync(
        Haptics.ImpactFeedbackStyle.Medium
      ).catch(() => {});
    }

  }, [session?.phase]);

  useEffect(() => {

    setShowInstructions(false);

  }, [session?.currentExerciseIndex]);

  // ==========================
  // NAVIGATION
  // ==========================

  const leaveScreen = useCallback(() => {

    void voiceCoach.stop();

    if (router.canGoBack()) {

      router.back();

    } else {

      router.replace('/train');
    }

  }, [router]);

  const handleFinish = useCallback(() => {

    voiceCoach.reset();

    resetSession();

    leaveScreen();

  }, [resetSession, leaveScreen]);

  const handleExit = useCallback(() => {

    const current =
      useSessionStore.getState().session;

    if (
      !current ||
      current.phase === 'completed' ||
      current.phase === 'cancelled'
    ) {

      handleFinish();

      return;
    }

    if (exitDialogOpen.current) {
      return;
    }

    exitDialogOpen.current = true;

    const wasPaused = current.isPaused;

    pauseWorkout();

    const continueWorkout = () => {

      exitDialogOpen.current = false;

      if (!wasPaused) {
        resumeWorkout();
      }
    };

    Alert.alert(
      'End workout?',
      'Continue training or end your session and view your completed sets.',
      [
        {
          text: 'Continue workout',
          style: 'cancel',
          onPress: continueWorkout,
        },
        {
          text: 'End workout',
          style: 'destructive',
          onPress: () => {

            exitDialogOpen.current = false;

            cancelWorkout();
          },
        },
      ],
      {
        cancelable: true,
        onDismiss: continueWorkout,
      }
    );

  }, [
    pauseWorkout,
    resumeWorkout,
    cancelWorkout,
    handleFinish,
  ]);

  // ==========================
  // ANDROID BACK BUTTON
  // ==========================

  useFocusEffect(

    useCallback(() => {

      const subscription =
        BackHandler.addEventListener(
          'hardwareBackPress',
          () => {

            handleExit();

            return true;
          }
        );

      return () => subscription.remove();

    }, [handleExit])

  );

  // ==========================
  // VOICE SETTINGS
  // ==========================

  const openVoiceSettings = () => {

    pauseWorkout();

    void voiceCoach.stop();

    setShowVoiceSettings(true);
  };

  const handleToggleVoice = () => {

    void voiceCoach.stop();

    toggleVoice();

    Haptics.selectionAsync()
      .catch(() => {});
  };

  // ==========================
  // EMPTY SESSION GUARD
  // ==========================

  if (!session) {

    return (
      <SafeAreaView style={styles.container}>

        <Stack.Screen
          options={{
            gestureEnabled: false,
          }}
        />

        <View style={styles.empty}>

          <Dumbbell
            size={60}
            color="#B6F43B"
          />

          <Text style={styles.heading}>
            No active workout
          </Text>

          <Text style={styles.subtitle}>
            Select a workout from your
            training schedule.
          </Text>

          <AppButton
            title="Go to training"
            onPress={leaveScreen}
          />

        </View>

      </SafeAreaView>
    );
  }

  // ==========================
  // WORKOUT SUMMARY
  // ==========================

  if (result) {

    return (
      <SafeAreaView style={styles.container}>

        <Stack.Screen
          options={{
            gestureEnabled: false,
          }}
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >

          <SessionSummary
            result={result}
            onFinish={handleFinish}
          />

        </ScrollView>

      </SafeAreaView>
    );
  }

  // ==========================
  // CURRENT EXERCISE
  // ==========================

  const item =
    session.workout.exercises[
      session.currentExerciseIndex
    ];

  const exercise = item
    ? getExerciseById(item.exerciseId)
    : undefined;

  if (!item || !exercise) {

    return (
      <SafeAreaView style={styles.container}>

        <Stack.Screen
          options={{
            gestureEnabled: false,
          }}
        />

        <View style={styles.empty}>

          <Text style={styles.heading}>
            Exercise unavailable
          </Text>

          <AppButton
            title="End workout"
            onPress={handleExit}
          />

        </View>

      </SafeAreaView>
    );
  }

  const isTimed =
    item.trackingMode === 'duration';

  const isPreparing =
    session.phase === 'preparing';

  const isRest =
    session.phase === 'rest';

  const isActive =
    session.phase === 'exercise';

  const isPaused =
    session.isPaused;

  const completedSets =
    session.completedSets.filter(
      (set) =>
        set.workoutExerciseId === item.id
    ).length;

  // ==========================
  // NEXT EXERCISE PREVIEW
  // ==========================

  const hasMoreSets =
    session.currentSet < item.sets;

  const nextItem = hasMoreSets
    ? item
    : session.workout.exercises[
        session.currentExerciseIndex + 1
      ];

  const nextExercise = nextItem
    ? getExerciseById(nextItem.exerciseId)
    : undefined;

  const nextSet = hasMoreSets
    ? session.currentSet + 1
    : 1;

  const nextTarget = nextItem
    ? `Set ${nextSet} of ${nextItem.sets} · ${
        nextItem.trackingMode === 'duration'
          ? `${nextItem.durationSeconds} sec`
          : `${nextItem.reps} reps`
      }`
    : '';

  // ==========================
  // RING VALUES
  // ==========================

  const ringValue = isPreparing

    ? String(session.remainingSeconds)

    : isTimed

      ? formatTime(session.remainingSeconds)

      : String(session.currentReps)
          .padStart(2, '0');

  const ringLabel = isPaused

    ? 'PAUSED'

    : isPreparing

      ? 'GET READY'

      : isTimed

        ? 'HOLD POSITION'

        : `OF ${item.reps} REPS`;

  const ringProgress =
    isPreparing || isTimed

      ? session.remainingSeconds /
        Math.max(1, session.timerTotalSeconds)

      : session.currentReps /
        Math.max(1, item.reps);

  const ringColor = isPreparing
    ? '#F3A85B'
    : '#B6F43B';

  // ==========================
  // WORKOUT ACTIONS
  // ==========================

  const handleAddRep = () => {

    Haptics.selectionAsync()
      .catch(() => {});

    addRep('manual');
  };

  const handleRemoveRep = () => {

    Haptics.selectionAsync()
      .catch(() => {});

    removeRep();
  };

  const handlePause = () => {

    Haptics.selectionAsync()
      .catch(() => {});

    if (isPaused) {

      resumeWorkout();

    } else {

      pauseWorkout();
    }
  };

  const handleCompleteSet = () => {

    const sessionId = session.id;

    const exerciseIndex =
      session.currentExerciseIndex;

    const setNumber =
      session.currentSet;

    Alert.alert(
      'Complete set?',
      `Confirm that you completed all ${item.reps} repetitions.`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Confirm',
          onPress: () => {

            const current =
              useSessionStore.getState().session;

            if (
              current?.id === sessionId &&
              current.currentExerciseIndex ===
                exerciseIndex &&
              current.currentSet === setNumber &&
              current.phase === 'exercise' &&
              !current.isPaused
            ) {

              completeSet();
            }
          },
        },
      ]
    );
  };

  // ==========================
  // MAIN WORKOUT UI
  // ==========================

  return (
    <SafeAreaView style={styles.container}>

      <Stack.Screen
        options={{
          headerShown: false,
          gestureEnabled: false,
        }}
      />

      {/* HEADER */}

      <View style={styles.header}>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="End workout"
          style={styles.iconButton}
          onPress={handleExit}
        >

          <X size={23} color="#F5F7F5" />

        </Pressable>

        <View style={styles.headerCenter}>

          <View style={styles.liveBadge}>

            <View
              style={[
                styles.liveDot,
                isPaused && {
                  backgroundColor: '#F3A85B',
                },
              ]}
            />

            <Text style={styles.liveText}>
              {isPaused
                ? 'WORKOUT PAUSED'
                : 'LIVE WORKOUT'}
            </Text>

          </View>

        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voice coach settings"
          style={styles.iconButton}
          onPress={openVoiceSettings}
          onLongPress={handleToggleVoice}
        >

          {voiceEnabled ? (

            <Volume2
              size={23}
              color="#B6F43B"
            />

          ) : (

            <VolumeX
              size={23}
              color="#8A948B"
            />

          )}

        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            isPaused
              ? 'Resume workout'
              : 'Pause workout'
          }
          style={styles.iconButton}
          onPress={handlePause}
        >

          {isPaused ? (

            <Play size={22} color="#B6F43B" />

          ) : (

            <Pause size={22} color="#B6F43B" />

          )}

        </Pressable>

      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >

        {/* WORKOUT PROGRESS */}

        <View style={styles.progressSection}>

          <View style={styles.progressHeader}>

            <Text style={styles.progressLabel}>
              EXERCISE {
                String(
                  session.currentExerciseIndex + 1
                ).padStart(2, '0')
              }
              {' / '}
              {String(
                session.workout.exercises.length
              ).padStart(2, '0')}
            </Text>

            <View style={styles.elapsed}>

              <Clock size={15} color="#A4AAA5" />

              <Text style={styles.elapsedText}>
                {formatTime(
                  session.elapsedSeconds
                )}
              </Text>

            </View>

          </View>

          <View style={styles.progressTrack}>

            <View
              style={[
                styles.progressFill,
                { width: `${progress}%` },
              ]}
            />

          </View>

          <Text style={styles.workoutName}>
            {session.workout.name}
          </Text>

        </View>

        {/* VOICE COACH STATUS */}

        <Pressable
          style={styles.voiceStatus}
          onPress={openVoiceSettings}
          accessibilityRole="button"
        >

          {voiceEnabled ? (

            <Volume2 size={17} color="#69D9C3" />

          ) : (

            <VolumeX size={17} color="#8A948B" />

          )}

          <Text style={styles.voiceStatusText}>
            {voiceEnabled
              ? 'Voice Coach enabled'
              : 'Voice Coach muted'}
          </Text>

          <Text style={styles.voiceSettingsLink}>
            Settings
          </Text>

        </Pressable>

        {/* REST SCREEN */}

        {isRest ? (

          <Animated.View
            key={`rest-${item.id}-${session.currentSet}`}
            entering={FadeIn.duration(300)}
          >

            <RestScreen
              remainingSeconds={
                session.remainingSeconds
              }
              totalSeconds={
                session.timerTotalSeconds
              }
              nextExerciseName={
                nextExercise?.name ??
                'Workout complete'
              }
              nextExerciseTarget={nextTarget}
              isPaused={isPaused}
              onAddRest={() => addRest(15)}
              onSkipRest={skipRest}
            />

          </Animated.View>

        ) : (

          <Animated.View
            key={`${item.id}-${session.currentSet}`}
            entering={FadeInDown.duration(350)}
            style={styles.exerciseSection}
          >

            <View style={styles.exerciseIcon}>

              {isTimed ? (

                <Timer
                  size={37}
                  color="#B6F43B"
                  strokeWidth={1.6}
                />

              ) : (

                <Dumbbell
                  size={37}
                  color="#B6F43B"
                  strokeWidth={1.6}
                />

              )}

            </View>

            <Text style={styles.exerciseName}>
              {exercise.name}
            </Text>

            <Text style={styles.exerciseMeta}>
              {exercise.muscleGroup.toUpperCase()}
              {' · '}
              {exercise.category.toUpperCase()}
            </Text>

            {/* CIRCULAR COUNTER */}

            <SessionRing
              value={ringValue}
              label={ringLabel}
              progress={ringProgress}
              color={ringColor}
              size={ringSize}
            />

            <SetIndicator
              currentSet={session.currentSet}
              totalSets={item.sets}
              completedSets={completedSets}
            />

            {/* COACH TIP */}

            <View style={styles.coachCard}>

              <Lightbulb
                size={25}
                color="#B6F43B"
              />

              <View style={styles.flexInfo}>

                <Text style={styles.coachLabel}>
                  PACEFOLD COACH
                </Text>

                <Text style={styles.coachText}>
                  {isPreparing
                    ? 'Get into a comfortable starting position.'
                    : exercise.instructions[0] ??
                      'Keep your movements slow and controlled.'}
                </Text>

              </View>

            </View>

            {/* REPETITION CONTROLS */}

            {isActive && !isTimed && (

              <View style={styles.repControls}>

                <View style={styles.repRow}>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Remove repetition"
                    disabled={
                      isPaused ||
                      session.currentReps === 0
                    }
                    onPress={handleRemoveRep}
                    style={[
                      styles.minusButton,
                      (
                        isPaused ||
                        session.currentReps === 0
                      ) && styles.disabled,
                    ]}
                  >

                    <Minus
                      size={27}
                      color="#B6F43B"
                    />

                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    disabled={isPaused}
                    onPress={handleAddRep}
                    style={[
                      styles.repButton,
                      isPaused && styles.disabled,
                    ]}
                  >

                    <Plus
                      size={25}
                      color="#101211"
                      strokeWidth={3}
                    />

                    <Text style={styles.repButtonText}>
                      Count rep
                    </Text>

                  </Pressable>

                </View>

                <Pressable
                  accessibilityRole="button"
                  disabled={isPaused}
                  onPress={handleCompleteSet}
                  style={[
                    styles.completeButton,
                    isPaused && styles.disabled,
                  ]}
                >

                  <Check
                    size={21}
                    color="#B6F43B"
                  />

                  <Text style={styles.completeText}>
                    Complete set
                  </Text>

                </Pressable>

              </View>

            )}

            {/* TIMED EXERCISE */}

            {isActive && isTimed && (

              <Text style={styles.timedNote}>
                {isPaused
                  ? 'Resume when you are ready.'
                  : 'Maintain a comfortable position until the timer finishes. Stop if you experience pain.'}
              </Text>

            )}

            {/* EXERCISE INSTRUCTIONS */}

            <View style={styles.instructionCard}>

              <Pressable
                style={styles.instructionHeader}
                accessibilityRole="button"
                accessibilityState={{
                  expanded: showInstructions,
                }}
                onPress={() =>
                  setShowInstructions(
                    (previous) => !previous
                  )
                }
              >

                <Info
                  size={21}
                  color="#B6F43B"
                />

                <Text style={styles.instructionTitle}>
                  How to perform
                </Text>

                {showInstructions ? (

                  <ChevronUp
                    size={20}
                    color="#A4AAA5"
                  />

                ) : (

                  <ChevronDown
                    size={20}
                    color="#A4AAA5"
                  />

                )}

              </Pressable>

              {showInstructions && (

                <Animated.View
                  entering={FadeIn.duration(200)}
                  style={styles.instructions}
                >

                  {exercise.instructions.map(
                    (instruction, index) => (

                      <Text
                        key={index}
                        style={styles.instructionText}
                      >
                        {index + 1}. {instruction}
                      </Text>

                    )
                  )}

                  <View style={styles.safetyHeader}>

                    <ShieldCheck
                      size={20}
                      color="#F3A85B"
                    />

                    <Text style={styles.safetyTitle}>
                      Safety tips
                    </Text>

                  </View>

                  {exercise.safetyTips.map(
                    (tip, index) => (

                      <Text
                        key={index}
                        style={styles.safetyText}
                      >
                        {'• '}{tip}
                      </Text>

                    )
                  )}

                </Animated.View>

              )}

            </View>

          </Animated.View>

        )}

        {/* PAUSE / RESUME */}

        <Pressable
          accessibilityRole="button"
          style={[
            styles.pauseButton,
            isPaused && styles.resumeButton,
          ]}
          onPress={handlePause}
        >

          {isPaused ? (

            <Play size={23} color="#101211" />

          ) : (

            <Pause size={23} color="#A4AAA5" />

          )}

          <Text
            style={[
              styles.pauseText,
              isPaused && styles.resumeText,
            ]}
          >
            {isPaused
              ? 'Resume workout'
              : 'Pause workout'}
          </Text>

        </Pressable>

        <Text style={styles.footer}>
          YOUR FITNESS. YOUR PACE.
        </Text>

      </ScrollView>

      {/* VOICE SETTINGS MODAL */}

      <VoiceSettings
        visible={showVoiceSettings}
        onClose={() =>
          setShowVoiceSettings(false)
        }
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#101211',
  },

  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },

  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#232725',
    alignItems: 'center',
    justifyContent: 'center',
  },

  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#B6F43B',
  },

  liveText: {
    color: '#B6F43B',
    fontFamily: 'Inter_700Bold',
    fontSize: 9,
    letterSpacing: 0.7,
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 30,
    gap: 24,
  },

  progressSection: {
    gap: 10,
  },

  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  progressLabel: {
    color: '#A4AAA5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
    letterSpacing: 1,
  },

  elapsed: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  elapsedText: {
    color: '#A4AAA5',
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
  },

  progressTrack: {
    height: 6,
    backgroundColor: '#232725',
    borderRadius: 6,
    overflow: 'hidden',
  },

  progressFill: {
    height: 6,
    backgroundColor: '#B6F43B',
    borderRadius: 6,
  },

  workoutName: {
    color: '#8A948B',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
  },

  voiceStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#192925',
    borderWidth: 1,
    borderColor: '#304A40',
    borderRadius: 14,
    padding: 12,
    gap: 9,
  },

  voiceStatusText: {
    flex: 1,
    color: '#D6DAD6',
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
  },

  voiceSettingsLink: {
    color: '#69D9C3',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },

  exerciseSection: {
    alignItems: 'center',
    gap: 14,
  },

  exerciseIcon: {
    width: 78,
    height: 78,
    borderRadius: 24,
    backgroundColor: '#26391D',
    borderWidth: 1,
    borderColor: '#405332',
    alignItems: 'center',
    justifyContent: 'center',
  },

  exerciseName: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 29,
    textAlign: 'center',
  },

  exerciseMeta: {
    color: '#A4AAA5',
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
    letterSpacing: 1.3,
  },

  coachCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#232725',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#343B34',
    padding: 16,
    gap: 12,
    marginTop: 5,
  },

  flexInfo: {
    flex: 1,
    gap: 6,
  },

  coachLabel: {
    color: '#B6F43B',
    fontFamily: 'Inter_700Bold',
    fontSize: 10,
    letterSpacing: 1,
  },

  coachText: {
    color: '#F5F7F5',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 21,
  },

  repControls: {
    width: '100%',
    gap: 12,
  },

  repRow: {
    flexDirection: 'row',
    gap: 12,
  },

  minusButton: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#232725',
    borderWidth: 1,
    borderColor: '#405332',
    alignItems: 'center',
    justifyContent: 'center',
  },

  repButton: {
    flex: 1,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#B6F43B',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },

  repButtonText: {
    color: '#101211',
    fontFamily: 'Inter_700Bold',
    fontSize: 17,
  },

  completeButton: {
    minHeight: 54,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#405332',
    backgroundColor: '#19241A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },

  completeText: {
    color: '#B6F43B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },

  timedNote: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
  },

  instructionCard: {
    width: '100%',
    backgroundColor: '#232725',
    borderRadius: 18,
    overflow: 'hidden',
  },

  instructionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 17,
    gap: 11,
  },

  instructionTitle: {
    flex: 1,
    color: '#F5F7F5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },

  instructions: {
    padding: 17,
    paddingTop: 5,
    gap: 12,
  },

  instructionText: {
    color: '#D6DAD6',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 21,
  },

  safetyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 5,
  },

  safetyTitle: {
    color: '#F3A85B',
    fontFamily: 'Inter_700Bold',
    fontSize: 13,
  },

  safetyText: {
    color: '#D5C7B5',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    lineHeight: 20,
  },

  pauseButton: {
    minHeight: 54,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#232725',
    gap: 10,
  },

  pauseText: {
    color: '#A4AAA5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },

  resumeButton: {
    backgroundColor: '#B6F43B',
  },

  resumeText: {
    color: '#101211',
  },

  disabled: {
    opacity: 0.4,
  },

  empty: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 20,
  },

  heading: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 30,
  },

  subtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 22,
  },

  footer: {
    color: '#8A948B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 9,
    letterSpacing: 2,
    textAlign: 'center',
  },
});