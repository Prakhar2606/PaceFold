
import { create } from 'zustand';
import {
    createJSONStorage,
    persist,
} from 'zustand/middleware';

import AsyncStorage from '@react-native-async-storage/async-storage';

import type { FitnessProfile } from '@/types/fitness';

import type {
    WeeklyWorkoutPlan,
    Workout,
    WorkoutExercise,
} from '@/types/workout';

import { getExerciseById } from '@/data/exercises';
import { WorkoutEngine } from '@/engines/WorkoutEngine';

type ExerciseUpdate = Partial<
  Pick<
    WorkoutExercise,
    'sets' | 'reps' | 'durationSeconds' | 'restSeconds'
  >
>;

export interface WorkoutActionResult {
  success: boolean;
  message: string;
}

interface WorkoutState {
  weeklyPlan: WeeklyWorkoutPlan | null;
  profileSignature: string | null;

  ensurePlan: (profile: FitnessProfile) => void;
  regeneratePlan: (profile: FitnessProfile) => void;
  resetWorkoutPlan: () => void;

  addExercise: (
    dayIndex: number,
    exerciseId: string,
    profile: FitnessProfile
  ) => WorkoutActionResult;

  removeExercise: (
    dayIndex: number,
    itemId: string,
    profile: FitnessProfile
  ) => WorkoutActionResult;

  replaceExercise: (
    dayIndex: number,
    itemId: string,
    exerciseId: string,
    profile: FitnessProfile
  ) => WorkoutActionResult;

  updateExercise: (
    dayIndex: number,
    itemId: string,
    changes: ExerciseUpdate,
    profile: FitnessProfile
  ) => WorkoutActionResult;
}

function createProfileSignature(
  profile: FitnessProfile
): string {
  return JSON.stringify({
    goal: profile.goal,
    age: profile.age,
    height: profile.height,
    weight: profile.weight,
    targetWeight: profile.targetWeight,
    fitnessLevel: profile.fitnessLevel,
    activityLevel: profile.activityLevel,
    equipment: profile.equipment,
    workoutMinutes: profile.workoutMinutes,
    workoutDays: profile.workoutDays,
  });
}

function success(
  message: string
): WorkoutActionResult {
  return { success: true, message };
}

function failure(
  message: string
): WorkoutActionResult {
  return { success: false, message };
}

function clamp(
  value: number,
  min: number,
  max: number
): number {
  return Math.min(
    max,
    Math.max(min, Math.round(value))
  );
}

function createItemId(
  exerciseId: string
): string {
  return `${exerciseId}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 9)}`;
}

function updateWeeklyPlan(
  plan: WeeklyWorkoutPlan,
  dayIndex: number,
  exercises: WorkoutExercise[],
  profile: FitnessProfile
): WeeklyWorkoutPlan {

  const engine = new WorkoutEngine(profile);

  const days = plan.days.map((day) => {

    if (
      day.dayIndex !== dayIndex ||
      !day.workout
    ) {
      return day;
    }

    const workout: Workout = {
      ...day.workout,
      exercises,
      estimatedMinutes:
        engine.estimateWorkoutMinutes(exercises),
    };

    return {
      ...day,
      workout,
    };
  });

  return {
    ...plan,
    days,
    totalMinutes: days.reduce(
      (total, day) =>
        total + (day.workout?.estimatedMinutes ?? 0),
      0
    ),
  };
}

export const useWorkoutStore =
  create<WorkoutState>()(
    persist(
      (set, get) => ({

        weeklyPlan: null,
        profileSignature: null,

        // ==========================
        // GENERATE WORKOUT PLAN
        // ==========================

        ensurePlan: (profile) => {

          const signature =
            createProfileSignature(profile);

          const current = get();

          if (
            current.weeklyPlan &&
            current.profileSignature === signature
          ) {
            return;
          }

          const engine = new WorkoutEngine(profile);

          set({
            weeklyPlan: engine.generateWeeklyPlan(),
            profileSignature: signature,
          });
        },

        regeneratePlan: (profile) => {

          const engine = new WorkoutEngine(profile);

          set({
            weeklyPlan: engine.generateWeeklyPlan(),
            profileSignature:
              createProfileSignature(profile),
          });
        },

        resetWorkoutPlan: () => {
          set({
            weeklyPlan: null,
            profileSignature: null,
          });
        },

        // ==========================
        // ADD EXERCISE
        // ==========================

        addExercise: (
          dayIndex,
          exerciseId,
          profile
        ) => {

          const plan = get().weeklyPlan;

          const workout = plan?.days.find(
            (day) => day.dayIndex === dayIndex
          )?.workout;

          if (!plan || !workout) {
            return failure('Workout not found.');
          }

          const exercise =
            getExerciseById(exerciseId);

          if (!exercise) {
            return failure('Exercise not found.');
          }

          const engine = new WorkoutEngine(profile);

          const eligible =
            engine.getAvailableExercises().some(
              (item) => item.id === exerciseId
            );

          if (!eligible) {
            return failure(
              'This exercise does not match your equipment or experience.'
            );
          }

          if (
            workout.exercises.some(
              (item) => item.exerciseId === exerciseId
            )
          ) {
            return failure(
              'This exercise is already in your workout.'
            );
          }

          if (workout.exercises.length >= 12) {
            return failure(
              'A workout can contain up to 12 exercises.'
            );
          }

          if (
            workout.name === 'Active Recovery' &&
            !['mobility', 'core'].includes(
              exercise.category
            ) &&
            exercise.id !== 'march-in-place'
          ) {
            return failure(
              'Choose a gentle exercise for active recovery.'
            );
          }

          const item: WorkoutExercise = {
            ...engine.createWorkoutExercise(exercise),
            id: createItemId(exerciseId),
          };

          if (workout.name === 'Active Recovery') {
            item.sets = 1;
          }

          set({
            weeklyPlan: updateWeeklyPlan(
              plan,
              dayIndex,
              [...workout.exercises, item],
              profile
            ),
          });

          return success(
            `${exercise.name} added.`
          );
        },

        // ==========================
        // REMOVE EXERCISE
        // ==========================

        removeExercise: (
          dayIndex,
          itemId,
          profile
        ) => {

          const plan = get().weeklyPlan;

          const workout = plan?.days.find(
            (day) => day.dayIndex === dayIndex
          )?.workout;

          if (!plan || !workout) {
            return failure('Workout not found.');
          }

          if (
            !workout.exercises.some(
              (item) => item.id === itemId
            )
          ) {
            return failure('Exercise not found.');
          }

          if (workout.exercises.length <= 1) {
            return failure(
              'Keep at least one exercise in your workout.'
            );
          }

          const exercises =
            workout.exercises.filter(
              (item) => item.id !== itemId
            );

          set({
            weeklyPlan: updateWeeklyPlan(
              plan,
              dayIndex,
              exercises,
              profile
            ),
          });

          return success('Exercise removed.');
        },

        // ==========================
        // REPLACE EXERCISE
        // ==========================

        replaceExercise: (
          dayIndex,
          itemId,
          exerciseId,
          profile
        ) => {

          const plan = get().weeklyPlan;

          const workout = plan?.days.find(
            (day) => day.dayIndex === dayIndex
          )?.workout;

          if (!plan || !workout) {
            return failure('Workout not found.');
          }

          const current = workout.exercises.find(
            (item) => item.id === itemId
          );

          if (!current) {
            return failure('Exercise not found.');
          }

          const replacement =
            getExerciseById(exerciseId);

          if (!replacement) {
            return failure(
              'Replacement exercise not found.'
            );
          }

          const engine = new WorkoutEngine(profile);

          const eligible =
            engine.getReplacementExercises(
              current.exerciseId
            ).some(
              (item) => item.id === exerciseId
            );

          if (!eligible) {
            return failure(
              'Choose a compatible replacement exercise.'
            );
          }

          const duplicate = workout.exercises.some(
            (item) =>
              item.id !== itemId &&
              item.exerciseId === exerciseId
          );

          if (duplicate) {
            return failure(
              'This exercise is already in your workout.'
            );
          }

          if (
            workout.name === 'Active Recovery' &&
            !['mobility', 'core'].includes(
              replacement.category
            ) &&
            replacement.id !== 'march-in-place'
          ) {
            return failure(
              'Choose a gentle recovery exercise.'
            );
          }

          const newItem: WorkoutExercise = {
            ...engine.createWorkoutExercise(replacement),
            id: createItemId(exerciseId),
          };

          if (workout.name === 'Active Recovery') {
            newItem.sets = 1;
          }

          const exercises = workout.exercises.map(
            (item) =>
              item.id === itemId ? newItem : item
          );

          set({
            weeklyPlan: updateWeeklyPlan(
              plan,
              dayIndex,
              exercises,
              profile
            ),
          });

          return success(
            `Replaced with ${replacement.name}.`
          );
        },

        // ==========================
        // CUSTOMIZE EXERCISE
        // ==========================

        updateExercise: (
          dayIndex,
          itemId,
          changes,
          profile
        ) => {

          const plan = get().weeklyPlan;

          const workout = plan?.days.find(
            (day) => day.dayIndex === dayIndex
          )?.workout;

          if (!plan || !workout) {
            return failure('Workout not found.');
          }

          const current = workout.exercises.find(
            (item) => item.id === itemId
          );

          if (!current) {
            return failure('Exercise not found.');
          }

          if (
            Object.values(changes).some(
              (value) => !Number.isFinite(value)
            )
          ) {
            return failure('Enter valid workout values.');
          }

          const maxSets =
            workout.name === 'Active Recovery'
              ? 1
              : profile.fitnessLevel === 'beginner'
                ? 3
                : 5;

          const updated: WorkoutExercise = {
            ...current,

            sets: clamp(
              changes.sets ?? current.sets,
              1,
              maxSets
            ),

            reps:
              current.trackingMode === 'reps'
                ? clamp(
                    changes.reps ?? current.reps,
                    1,
                    30
                  )
                : 0,

            durationSeconds:
              current.trackingMode === 'duration'
                ? clamp(
                    changes.durationSeconds ??
                      current.durationSeconds,
                    10,
                    180
                  )
                : 0,

            restSeconds: clamp(
              changes.restSeconds ??
                current.restSeconds,
              15,
              300
            ),
          };

          const exercises = workout.exercises.map(
            (item) =>
              item.id === itemId ? updated : item
          );

          set({
            weeklyPlan: updateWeeklyPlan(
              plan,
              dayIndex,
              exercises,
              profile
            ),
          });

          return success('Exercise updated.');
        },
      }),

      {
        name: 'pacefold-workout-storage',

        storage: createJSONStorage(
          () => AsyncStorage
        ),

        version: 1,

        partialize: (state) => ({
          weeklyPlan: state.weeklyPlan,
          profileSignature: state.profileSignature,
        }),
      }
    )
  );
