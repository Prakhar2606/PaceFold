
import { useEffect } from 'react';

import {
    AppState,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { useRouter } from 'expo-router';

import {
    ArrowLeft,
    CheckCircle2,
    Dumbbell,
    Minus,
    Pause,
    Play,
    Plus,
    Timer,
} from 'lucide-react-native';

import AppButton from '@/components/common/AppButton';

import { useSessionStore } from '@/store/useSessionStore';

import { getExerciseById } from '@/data/exercises';

import type { Workout } from '@/types/workout';

// Short workout for testing only.

const TEST_WORKOUT: Workout = {

  id: 'test-workout',

  name: 'Session Engine Test',

  description: 'Testing reps, sets and timers.',

  difficulty: 'beginner',

  estimatedMinutes: 2,

  createdAt: new Date().toISOString(),

  exercises: [

    {
      id: 'test-squat',
      exerciseId: 'bodyweight-squat',
      sets: 2,
      reps: 3,
      durationSeconds: 0,
      restSeconds: 5,
      trackingMode: 'reps',
    },

    {
      id: 'test-plank',
      exerciseId: 'plank',
      sets: 1,
      reps: 0,
      durationSeconds: 10,
      restSeconds: 5,
      trackingMode: 'duration',
    },
  ],
};

export default function SessionTestScreen() {

  const router = useRouter();

  const {
    session,
    result,
    progress,
    startWorkout,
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

  // ==========================
  // SESSION TIMER
  // ==========================

  useEffect(() => {

    const interval = setInterval(() => {

      if (AppState.currentState === 'active') {
        tick();
      }

    }, 250);

    const subscription =
      AppState.addEventListener(
        'change',
        (state) => {

          if (state !== 'active') {
            pauseWorkout();
          }
        }
      );

    return () => {

      clearInterval(interval);

      subscription.remove();

      pauseWorkout();
    };

  }, [tick, pauseWorkout]);

  const currentItem = session
    ? session.workout.exercises[
        session.currentExerciseIndex
      ]
    : null;

  const exercise = currentItem
    ? getExerciseById(currentItem.exerciseId)
    : null;

  const isTimed =
    currentItem?.trackingMode === 'duration';

  const isFinished =
    session?.phase === 'completed' ||
    session?.phase === 'cancelled';

  const formatTime = (seconds: number) => {

    const minutes = Math.floor(seconds / 60);

    const remaining = seconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(
      remaining
    ).padStart(2, '0')}`;
  };

  const handleBack = () => {

    if (session && !isFinished) {
      pauseWorkout();
    }

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/train');
    }
  };

  return (
    <SafeAreaView style={styles.container}>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >

        <Pressable
          style={styles.backButton}
          onPress={handleBack}
          accessibilityLabel="Go back"
          accessibilityRole="button"
        >
          <ArrowLeft size={24} color="#F5F7F5" />
        </Pressable>

        <Text style={styles.eyebrow}>
          DEVELOPMENT TEST
        </Text>

        <Text style={styles.heading}>
          Workout Session
        </Text>

        <Text style={styles.subtitle}>
          Test the session engine before building
          the premium workout player.
        </Text>

        {!session ? (

          <AppButton
            title="Start test workout"
            onPress={() =>
              startWorkout(TEST_WORKOUT)
            }
          />

        ) : (

          <>

            {/* SESSION STATUS */}

            <View style={styles.card}>

              <Text style={styles.label}>
                SESSION PHASE
              </Text>

              <Text style={styles.phase}>
                {session.isPaused
                  ? 'PAUSED'
                  : session.phase.toUpperCase()}
              </Text>

              <Text style={styles.subtitle}>
                Elapsed: {
                  formatTime(session.elapsedSeconds)
                }
              </Text>

            </View>

            {/* WORKOUT PROGRESS */}

            <View style={styles.card}>

              <Text style={styles.label}>
                WORKOUT PROGRESS
              </Text>

              <Text style={styles.value}>
                {progress}%
              </Text>

              <View style={styles.progressTrack}>

                <View
                  style={[
                    styles.progressFill,
                    { width: `${progress}%` },
                  ]}
                />

              </View>

            </View>

            {!isFinished && (

              <>

                {/* CURRENT EXERCISE */}

                <View style={styles.exerciseCard}>

                  {isTimed ? (

                    <Timer
                      size={48}
                      color="#B6F43B"
                    />

                  ) : (

                    <Dumbbell
                      size={48}
                      color="#B6F43B"
                    />

                  )}

                  <Text style={styles.exerciseName}>
                    {exercise?.name}
                  </Text>

                  <Text style={styles.subtitle}>
                    Exercise {
                      session.currentExerciseIndex + 1
                    } of {
                      session.workout.exercises.length
                    }
                  </Text>

                  <Text style={styles.setText}>
                    Set {session.currentSet} of {
                      currentItem?.sets
                    }
                  </Text>

                  {session.phase === 'preparing' ? (

                    <>

                      <Text style={styles.label}>
                        GET READY
                      </Text>

                      <Text style={styles.counter}>
                        {session.remainingSeconds}
                      </Text>

                    </>

                  ) : session.phase === 'rest' ? (

                    <>

                      <Text style={styles.label}>
                        REST TIME
                      </Text>

                      <Text style={styles.counter}>
                        {formatTime(
                          session.remainingSeconds
                        )}
                      </Text>

                    </>

                  ) : isTimed ? (

                    <>

                      <Text style={styles.label}>
                        HOLD TIMER
                      </Text>

                      <Text style={styles.counter}>
                        {formatTime(
                          session.remainingSeconds
                        )}
                      </Text>

                    </>

                  ) : (

                    <>

                      <Text style={styles.label}>
                        REPETITIONS
                      </Text>

                      <Text style={styles.counter}>
                        {session.currentReps}/{
                          currentItem?.reps
                        }
                      </Text>

                    </>

                  )}

                </View>

                {/* REP CONTROLS */}

                {session.phase === 'exercise' &&
                  !isTimed &&
                  !session.isPaused && (

                  <>

                    <View style={styles.controls}>

                      <Pressable
                        style={styles.controlButton}
                        onPress={removeRep}
                        accessibilityLabel="Remove rep"
                      >
                        <Minus
                          size={28}
                          color="#B6F43B"
                        />
                      </Pressable>

                      <Pressable
                        style={styles.controlButton}
                        onPress={() => addRep('manual')}
                        accessibilityLabel="Count rep"
                      >
                        <Plus
                          size={28}
                          color="#B6F43B"
                        />
                      </Pressable>

                    </View>

                    <AppButton
                      title="Confirm all reps completed"
                      variant="secondary"
                      onPress={completeSet}
                    />

                  </>

                )}

                {/* REST CONTROLS */}

                {session.phase === 'rest' &&
                  !session.isPaused && (

                  <>

                    <AppButton
                      title="Skip rest"
                      onPress={skipRest}
                    />

                    <AppButton
                      title="Add 15 seconds"
                      variant="secondary"
                      onPress={() => addRest(15)}
                    />

                  </>

                )}

                {/* PAUSE / RESUME */}

                <Pressable
                  style={styles.pauseButton}
                  onPress={
                    session.isPaused
                      ? resumeWorkout
                      : pauseWorkout
                  }
                >

                  {session.isPaused ? (

                    <Play
                      size={24}
                      color="#B6F43B"
                    />

                  ) : (

                    <Pause
                      size={24}
                      color="#B6F43B"
                    />

                  )}

                  <Text style={styles.pauseText}>
                    {session.isPaused
                      ? 'Resume workout'
                      : 'Pause workout'}
                  </Text>

                </Pressable>

                <AppButton
                  title="Cancel test workout"
                  variant="secondary"
                  showArrow={false}
                  onPress={cancelWorkout}
                />

              </>

            )}

            {/* COMPLETION REPORT */}

            {result && (

              <View style={styles.resultCard}>

                <CheckCircle2
                  size={60}
                  color="#B6F43B"
                />

                <Text style={styles.resultTitle}>
                  {result.status === 'completed'
                    ? 'Workout completed!'
                    : 'Workout cancelled'}
                </Text>

                <Text style={styles.resultText}>
                  Exercises: {
                    result.completedExercises
                  } / {result.totalExercises}
                </Text>

                <Text style={styles.resultText}>
                  Sets: {result.completedSets}
                  {' / '}{result.totalSets}
                </Text>

                <Text style={styles.resultText}>
                  Total reps: {result.totalReps}
                </Text>

                <Text style={styles.resultText}>
                  Hold time: {
                    result.totalHoldSeconds
                  } sec
                </Text>

                <Text style={styles.resultText}>
                  Duration: {
                    formatTime(result.durationSeconds)
                  }
                </Text>

                <Text style={styles.resultText}>
                  Completion: {
                    result.completionPercentage
                  }%
                </Text>

              </View>

            )}

            {isFinished && (

              <AppButton
                title="Reset test"
                onPress={resetSession}
              />

            )}

          </>

        )}

      </ScrollView>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#101211',
  },

  content: {
    padding: 20,
    paddingBottom: 40,
    gap: 18,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#232725',
    alignItems: 'center',
    justifyContent: 'center',
  },

  eyebrow: {
    color: '#B6F43B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
    letterSpacing: 1.5,
  },

  heading: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 34,
  },

  subtitle: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 21,
  },

  card: {
    backgroundColor: '#232725',
    borderRadius: 22,
    padding: 20,
    gap: 12,
  },

  label: {
    color: '#A4AAA5',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
    letterSpacing: 1.2,
  },

  phase: {
    color: '#B6F43B',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 27,
  },

  value: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 32,
  },

  progressTrack: {
    height: 8,
    backgroundColor: '#343B34',
    borderRadius: 8,
    overflow: 'hidden',
  },

  progressFill: {
    height: 8,
    backgroundColor: '#B6F43B',
    borderRadius: 8,
  },

  exerciseCard: {
    backgroundColor: '#232725',
    borderRadius: 28,
    padding: 24,
    alignItems: 'center',
    gap: 16,
  },

  exerciseName: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 27,
    textAlign: 'center',
  },

  setText: {
    color: '#B6F43B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 17,
  },

  counter: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 62,
  },

  controls: {
    flexDirection: 'row',
    gap: 14,
  },

  controlButton: {
    flex: 1,
    height: 65,
    borderRadius: 20,
    backgroundColor: '#303B2A',
    alignItems: 'center',
    justifyContent: 'center',
  },

  pauseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 18,
    borderRadius: 18,
    backgroundColor: '#232725',
  },

  pauseText: {
    color: '#B6F43B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
  },

  resultCard: {
    backgroundColor: '#222F1A',
    borderRadius: 26,
    padding: 24,
    alignItems: 'center',
    gap: 14,
  },

  resultTitle: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 28,
    textAlign: 'center',
  },

  resultText: {
    color: '#D6DAD6',
    fontFamily: 'Inter_500Medium',
    fontSize: 15,
  },
});
