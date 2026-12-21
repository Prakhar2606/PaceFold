
import { useMemo } from 'react';

import {
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { useRouter } from 'expo-router';

import { WorkoutEngine } from '@/engines/WorkoutEngine';

import { useFitnessStore } from '@/store/useFitnessStore';

import { EXERCISES, getExerciseById } from '@/data/exercises';

import AppButton from '@/components/common/AppButton';

export default function WorkoutTestScreen() {
  const router = useRouter();

  const profile = useFitnessStore(
    (state) => state.profile
  );

  const engine = useMemo(
    () => new WorkoutEngine(profile),
    [profile]
  );

  const weeklyPlan = useMemo(
    () => engine.generateWeeklyPlan(),
    [engine]
  );

  const availableExercises =
    engine.getAvailableExercises();

  const uniqueExerciseCount =
    new Set(
      EXERCISES.map((exercise) => exercise.id)
    ).size;

  const durationValid =
    weeklyPlan.days.every(
      (day) =>
        day.workout === null ||
        day.workout.estimatedMinutes <=
          Math.max(
            15,
            profile.workoutMinutes
          )
    );

  const equipmentValid =
    weeklyPlan.days.every(
      (day) =>
        day.workout === null ||
        day.workout.exercises.every(
          (item) =>
            availableExercises.some(
              (exercise) =>
                exercise.id === item.exerciseId
            )
        )
    );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
      >
        <Text style={styles.heading}>
          Workout Engine Test
        </Text>

        <Text style={styles.text}>
          User: {profile.name || 'Test User'}
        </Text>

        <Text style={styles.text}>
          Goal: {profile.goal}
        </Text>

        <Text style={styles.text}>
          Equipment: {profile.equipment}
        </Text>

        <Text style={styles.text}>
          Level: {profile.fitnessLevel}
        </Text>

        <View style={styles.card}>
          <Text style={styles.title}>
            Validation results
          </Text>

          <Text style={styles.accent}>
            Database: {EXERCISES.length} exercises
          </Text>

          <Text style={styles.text}>
            Eligible: {availableExercises.length}
          </Text>

          <Text style={styles.text}>
            Unique IDs: {
              uniqueExerciseCount ===
              EXERCISES.length
                ? 'PASS'
                : 'FAIL'
            }
          </Text>

          <Text style={styles.text}>
            Duration: {
              durationValid ? 'PASS' : 'FAIL'
            }
          </Text>

          <Text style={styles.text}>
            Equipment and difficulty: {
              equipmentValid ? 'PASS' : 'FAIL'
            }
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>
            {weeklyPlan.name}
          </Text>

          <Text style={styles.text}>
            Training days:
            {' '}{weeklyPlan.totalWorkoutDays}
          </Text>

          <Text style={styles.text}>
            Weekly minutes:
            {' '}{weeklyPlan.totalMinutes}
          </Text>
        </View>

        {weeklyPlan.days.map((day) => (
          <View
            key={day.dayIndex}
            style={styles.card}
          >
            <Text style={styles.title}>
              {day.dayName}
            </Text>

            {day.isRestDay ? (
              <Text style={styles.text}>
                Recovery / Rest Day
              </Text>
            ) : (
              <>
                <Text style={styles.accent}>
                  {day.workout?.name}
                </Text>

                <Text style={styles.text}>
                  {day.workout?.estimatedMinutes}
                  {' minutes'}
                </Text>

                {day.workout?.exercises.map(
                  (item) => {
                    const exercise =
                      getExerciseById(
                        item.exerciseId
                      );

                    return (
                      <View
                        key={item.id}
                        style={styles.exercise}
                      >
                        <Text style={styles.title}>
                          {exercise?.name}
                        </Text>

                        <Text style={styles.text}>
                          {item.sets} sets
                          {' · '}

                          {item.trackingMode ===
                            'duration'
                            ? `${item.durationSeconds} sec`
                            : `${item.reps} reps`}

                          {' · '}

                          {item.restSeconds}s rest
                        </Text>
                      </View>
                    );
                  }
                )}
              </>
            )}
          </View>
        ))}

        <AppButton
          title="Back to Train"
          onPress={() => router.back()}
          variant="secondary"
        />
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
    gap: 16,
  },

  heading: {
    color: '#F5F7F5',
    fontSize: 30,
    fontFamily: 'SpaceGrotesk_700Bold',
  },

  card: {
    backgroundColor: '#232725',
    padding: 18,
    borderRadius: 20,
    gap: 10,
  },

  title: {
    color: '#F5F7F5',
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },

  text: {
    color: '#A4AAA5',
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },

  accent: {
    color: '#B6F43B',
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },

  exercise: {
    backgroundColor: '#191D1A',
    padding: 12,
    borderRadius: 12,
    gap: 6,
  },
});
