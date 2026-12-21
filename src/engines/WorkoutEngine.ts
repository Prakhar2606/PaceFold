
import { FitnessProfile } from '@/types/fitness';

import {
    Exercise,
    ExerciseDifficulty,
    ExerciseEquipment,
    MuscleGroup,
    WeeklyWorkoutPlan,
    Workout,
    WorkoutDay,
    WorkoutExercise,
} from '@/types/workout';

import {
    EXERCISES,
    getExerciseById,
} from '@/data/exercises';

const DIFFICULTY_RANK: Record<
  ExerciseDifficulty,
  number
> = {
  beginner: 1,
  intermediate: 2,
  advanced: 3,
};

export class WorkoutEngine {
  private profile: FitnessProfile;

  constructor(profile: FitnessProfile) {
    this.profile = profile;
  }

  // ==============================
  // EQUIPMENT FILTER
  // ==============================

  private getAllowedEquipment():
    ExerciseEquipment[] {

    switch (this.profile.equipment) {
      case 'dumbbells':
        return [
          'bodyweight',
          'dumbbells',
        ];

      case 'home-gym':
        // Conservative default until an
        // equipment inventory is added.
        return ['bodyweight'];

      case 'full-gym':
        return [
          'bodyweight',
          'dumbbells',
          'barbell',
          'machine',
        ];

      default:
        return ['bodyweight'];
    }
  }

  // ==============================
  // ELIGIBLE EXERCISES
  // ==============================

  public getAvailableExercises(): Exercise[] {
    const equipment =
      this.getAllowedEquipment();

    const userRank =
      DIFFICULTY_RANK[
        this.profile.fitnessLevel
      ] ?? 1;

    return EXERCISES.filter((exercise) => {
      const equipmentAllowed =
        equipment.includes(
          exercise.equipment
        );

      const difficultyAllowed =
        DIFFICULTY_RANK[
          exercise.difficulty
        ] <= userRank;

      return (
        equipmentAllowed &&
        difficultyAllowed
      );
    });
  }

  // ==============================
  // WORKOUT NAME
  // ==============================

  private getWorkoutName(): string {
    switch (this.profile.goal) {
      case 'fat-loss':
        return 'Full Body Ignite';

      case 'muscle-gain':
        return 'Strength Builder';

      case 'lean':
        return 'Lean Evolution';

      case 'healthy':
        return 'Everyday Fitness';

      default:
        return 'Fitness Foundation';
    }
  }

  // ==============================
  // SETS CONFIGURATION
  // ==============================

  private getSets(): number {
    if (
      this.profile.fitnessLevel === 'beginner'
    ) {
      return 2;
    }

    if (
      this.profile.workoutMinutes <= 20
    ) {
      return 2;
    }

    return 3;
  }

  // ==============================
  // REPS CONFIGURATION
  // ==============================

  private getReps(
    exercise: Exercise
  ): number {
    if (
      exercise.trackingMode === 'duration'
    ) {
      return 0;
    }

    if (
      exercise.category !== 'strength'
    ) {
      return exercise.defaultReps;
    }

    if (
      this.profile.goal === 'muscle-gain'
    ) {
      return Math.min(
        exercise.defaultReps,
        10
      );
    }

    return exercise.defaultReps;
  }

  // ==============================
  // REST CONFIGURATION
  // ==============================

  private getRestSeconds(
    exercise: Exercise
  ): number {
    if (
      exercise.category === 'cardio'
    ) {
      return 45;
    }

    if (
      this.profile.goal === 'muscle-gain'
    ) {
      return 90;
    }

    return 60;
  }

  // ==============================
  // WORKOUT EXERCISE FACTORY
  // ==============================

  public createWorkoutExercise(
    exercise: Exercise,
    index: number = 0
  ): WorkoutExercise {

    const sets =
      exercise.category === 'mobility'
        ? 1
        : this.getSets();

    return {
      id: `${exercise.id}-${index}`,

      exerciseId: exercise.id,

      sets,

      reps: this.getReps(exercise),

      durationSeconds:
        exercise.trackingMode === 'duration'
          ? exercise.defaultDuration
          : 0,

      restSeconds:
        this.getRestSeconds(exercise),

      trackingMode:
        exercise.trackingMode,
    };
  }

  // ==============================
  // DURATION ESTIMATION
  // ==============================

  public estimateExerciseSeconds(
    exercise: WorkoutExercise
  ): number {

    const activeSeconds =
      exercise.trackingMode === 'duration'
        ? exercise.durationSeconds
        : exercise.reps * 4;

    const totalActiveSeconds =
      activeSeconds * exercise.sets;

    const totalRestSeconds =
      Math.max(0, exercise.sets - 1) *
      exercise.restSeconds;

    const transitionSeconds = 30;

    return (
      totalActiveSeconds +
      totalRestSeconds +
      transitionSeconds
    );
  }

  public estimateWorkoutMinutes(
    exercises: WorkoutExercise[]
  ): number {

    const totalSeconds =
      exercises.reduce(
        (total, exercise) =>
          total +
          this.estimateExerciseSeconds(
            exercise
          ),
        0
      );

    // Reserve 3 minutes each for
    // warm-up and cool-down.
    return Math.ceil(
      (totalSeconds + 360) / 60
    );
  }

  // ==============================
  // EXERCISE SELECTION
  // ==============================

  private selectExercises(
    dayOffset: number
  ): Exercise[] {

    const available =
      this.getAvailableExercises();

    const strengthExercises =
      available.filter(
        (exercise) =>
          exercise.category === 'strength'
      );

    const selected: Exercise[] = [];

    const addExercise = (
      exercise?: Exercise
    ) => {
      if (
        exercise &&
        !selected.some(
          (item) => item.id === exercise.id
        )
      ) {
        selected.push(exercise);
      }
    };

    const pickMuscle = (
      muscle: MuscleGroup
    ) => {

      const candidates =
        strengthExercises.filter(
          (exercise) =>
            exercise.muscleGroup === muscle
        );

      if (candidates.length === 0) {
        return;
      }

      // Prefer available resistance
      // equipment for muscle gain.
      const weighted =
        candidates.filter(
          (exercise) =>
            exercise.equipment !== 'bodyweight'
        );

      const pool =
        this.profile.goal === 'muscle-gain' &&
        weighted.length > 0
          ? weighted
          : candidates;

      addExercise(
        pool[dayOffset % pool.length]
      );
    };

    // Balanced movement priorities.
    const priorities: MuscleGroup[] =
      dayOffset % 2 === 0
        ? [
            'legs',
            'chest',
            'back',
            'glutes',
            'shoulders',
          ]
        : [
            'glutes',
            'back',
            'chest',
            'legs',
            'shoulders',
          ];

    priorities.forEach(pickMuscle);

    const coreExercises =
      available.filter(
        (exercise) =>
          exercise.category === 'core'
      );

    const cardioExercises =
      available.filter(
        (exercise) =>
          exercise.category === 'cardio'
      );

    if (coreExercises.length > 0) {
      const core =
        coreExercises[
          dayOffset % coreExercises.length
        ];

      // Prioritize core before
      // optional shoulder exercises.
      selected.splice(
        Math.min(3, selected.length),
        0,
        core
      );
    }

    if (
      this.profile.goal !== 'muscle-gain' &&
      cardioExercises.length > 0
    ) {
      addExercise(
        cardioExercises[
          dayOffset % cardioExercises.length
        ]
      );
    }

    // Additional available exercises
    // for longer sessions.
    strengthExercises.forEach(addExercise);

    return selected;
  }

  // ==============================
  // GENERATE SINGLE WORKOUT
  // ==============================

  public generateWorkout(
    dayOffset: number = 0
  ): Workout {

    const candidates =
      this.selectExercises(dayOffset);

    const workoutExercises:
      WorkoutExercise[] = [];

    const targetMinutes = Math.max(
      15,
      this.profile.workoutMinutes || 20
    );

    const maxExercises =
      targetMinutes <= 15
        ? 4
        : targetMinutes <= 30
          ? 6
          : 8;

    for (const exercise of candidates) {

      if (
        workoutExercises.length >=
        maxExercises
      ) {
        break;
      }

      const item =
        this.createWorkoutExercise(
          exercise,
          workoutExercises.length
        );

      const nextWorkout = [
        ...workoutExercises,
        item,
      ];

      const estimatedMinutes =
        this.estimateWorkoutMinutes(
          nextWorkout
        );

      if (
        estimatedMinutes <= targetMinutes
      ) {
        workoutExercises.push(item);
      }
    }

    return {
      id:
        `workout-${Date.now()}-${dayOffset}`,

      name: this.getWorkoutName(),

      description:
        'A training session based on your ' +
        'fitness goal, experience, equipment ' +
        'and available time.',

      exercises: workoutExercises,

      estimatedMinutes:
        this.estimateWorkoutMinutes(
          workoutExercises
        ),

      difficulty:
        this.profile.fitnessLevel,

      createdAt:
        new Date().toISOString(),
    };
  }

  // ==============================
  // WEEKLY TRAINING SCHEDULE
  // ==============================

  private getTrainingDayIndices():
    number[] {

    const requestedDays = Math.min(
      6,
      Math.max(
        2,
        Math.round(
          this.profile.workoutDays || 3
        )
      )
    );

    const schedule: Record<
      number,
      number[]
    > = {
      2: [0, 3],
      3: [0, 2, 4],
      4: [0, 1, 3, 5],
      5: [0, 1, 2, 4, 5],
      6: [0, 1, 2, 3, 4, 5],
    };

    // Beginner / sedentary users start
    // with a maximum of 3 strength days.
    const effectiveDays =
      this.profile.fitnessLevel === 'beginner' ||
      this.profile.activityLevel === 'sedentary'
        ? Math.min(requestedDays, 3)
        : requestedDays;

    return schedule[effectiveDays];
  }

  // ==============================
  // RECOVERY WORKOUT
  // ==============================

  private generateLightWorkout(
    dayOffset: number
  ): Workout {

    const exerciseIds = [
      'march-in-place',
      'cat-cow',
      'bird-dog',
    ];

    const exercises: WorkoutExercise[] = [];

    exerciseIds.forEach((id, index) => {
      const exercise = getExerciseById(id);

      if (exercise) {
        exercises.push({
          ...this.createWorkoutExercise(
            exercise,
            index
          ),
          sets: 1,
        });
      }
    });

    return {
      id: `recovery-${Date.now()}-${dayOffset}`,
      name: 'Active Recovery',
      description:
        'A light movement and mobility session.',
      exercises,
      estimatedMinutes:
        this.estimateWorkoutMinutes(exercises),
      difficulty: 'beginner',
      createdAt: new Date().toISOString(),
    };
  }

  // ==============================
  // GENERATE WEEKLY PLAN
  // ==============================

  public generateWeeklyPlan():
    WeeklyWorkoutPlan {

    const dayNames = [
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday',
    ];

    const trainingDays =
      this.getTrainingDayIndices();

    let workoutIndex = 0;

    const days: WorkoutDay[] =
      dayNames.map((dayName, index) => {

        const isTrainingDay =
          trainingDays.includes(index);

        const consecutiveTraining =
          trainingDays.includes(index - 1);

        let workout: Workout | null = null;

        if (isTrainingDay) {
          workout = consecutiveTraining
            ? this.generateLightWorkout(
                workoutIndex
              )
            : this.generateWorkout(
                workoutIndex
              );

          workoutIndex++;
        }

        return {
          dayIndex: index,
          dayName,
          shortName:
            dayName.substring(0, 3),

          isRestDay: !isTrainingDay,

          workout,
        };
      });

    return {
      id: `weekly-plan-${Date.now()}`,

      name: this.getWorkoutName(),

      days,

      totalWorkoutDays:
        trainingDays.length,

      totalMinutes:
        days.reduce(
          (total, day) =>
            total +
            (day.workout?.estimatedMinutes ?? 0),
          0
        ),

      createdAt:
        new Date().toISOString(),
    };
  }

  // ==============================
  // REPLACEMENT EXERCISES
  // ==============================

  public getReplacementExercises(
    exerciseId: string
  ): Exercise[] {

    const current =
      getExerciseById(exerciseId);

    if (!current) {
      return [];
    }

    return this
      .getAvailableExercises()
      .filter(
        (exercise) =>
          exercise.id !== current.id &&
          exercise.muscleGroup ===
            current.muscleGroup &&
          exercise.category ===
            current.category
      );
  }

  // ==============================
  // GET TODAY'S WORKOUT
  // ==============================

  public getTodaysWorkout(
    plan: WeeklyWorkoutPlan
  ): WorkoutDay {

    // JavaScript Sunday = 0.
    // Convert Monday = 0.
    const dayIndex =
      (new Date().getDay() + 6) % 7;

    return plan.days[dayIndex];
  }
}
