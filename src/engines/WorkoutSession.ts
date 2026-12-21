
import type {
    Workout,
    WorkoutExercise,
} from '@/types/workout';

import type {
    CompletedSet,
    RepSource,
    WorkoutSessionResult,
    WorkoutSessionState,
} from '@/types/session';

export class WorkoutSession {

  private state: WorkoutSessionState;

  private lastTickAt: number | null = null;

  private lastAIRepAt: number | null = null;

  private nextExerciseIndex = 0;

  private nextSet = 1;

  constructor(workout: Workout) {

    if (workout.exercises.length === 0) {
      throw new Error('Workout cannot be empty.');
    }

    for (const item of workout.exercises) {

      const validTarget =
        item.trackingMode === 'reps'
          ? Number.isInteger(item.reps) &&
            item.reps > 0
          : Number.isInteger(item.durationSeconds) &&
            item.durationSeconds > 0;

      if (
        !Number.isInteger(item.sets) ||
        item.sets < 1 ||
        !Number.isInteger(item.restSeconds) ||
        item.restSeconds < 0 ||
        !validTarget
      ) {
        throw new Error('Invalid workout exercise.');
      }
    }

    this.state = {

      id: `session-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 9)}`,

      workout: {
        ...workout,
        exercises: workout.exercises.map(
          (item) => ({ ...item })
        ),
      },

      phase: 'idle',

      currentExerciseIndex: 0,
      currentSet: 1,
      currentReps: 0,

      remainingSeconds: 0,
      timerTotalSeconds: 0,
      elapsedSeconds: 0,

      isPaused: false,

      completedSets: [],

      startedAt: null,
      finishedAt: null,
    };
  }

  // ==========================
  // GET SESSION STATE
  // ==========================

  public getState(): WorkoutSessionState {

    return {
      ...this.state,

      workout: {
        ...this.state.workout,
        exercises: this.state.workout.exercises.map(
          (item) => ({ ...item })
        ),
      },

      completedSets: this.state.completedSets.map(
        (item) => ({ ...item })
      ),
    };
  }

  // ==========================
  // CURRENT EXERCISE
  // ==========================

  public getCurrentExercise():
    WorkoutExercise | null {

    const item = this.state.workout.exercises[
      this.state.currentExerciseIndex
    ];

    return item ? { ...item } : null;
  }

  // ==========================
  // START WORKOUT
  // ==========================

  public start(): void {

    if (this.state.phase !== 'idle') {
      return;
    }

    this.state.startedAt =
      new Date().toISOString();

    this.state.phase = 'preparing';

    this.state.remainingSeconds = 3;

    this.state.timerTotalSeconds = 3;

    this.lastTickAt = Date.now();
  }

  // ==========================
  // START CURRENT SET
  // ==========================

  private startCurrentSet(): void {

    const exercise = this.getCurrentExercise();

    if (!exercise) {
      this.finish();
      return;
    }

    this.state.phase = 'exercise';

    this.state.currentReps = 0;

    this.lastAIRepAt = null;

    const duration =
      exercise.trackingMode === 'duration'
        ? exercise.durationSeconds
        : 0;

    this.state.remainingSeconds = duration;

    this.state.timerTotalSeconds = duration;

    this.lastTickAt = Date.now();
  }

  // ==========================
  // COUNT REPETITION
  // ==========================

  public addRep(
    source: RepSource = 'manual'
  ): boolean {

    if (
      this.state.phase !== 'exercise' ||
      this.state.isPaused
    ) {
      return false;
    }

    this.tick();

    const exercise = this.getCurrentExercise();

    if (
      !exercise ||
      exercise.trackingMode !== 'reps' ||
      this.state.phase !== 'exercise'
    ) {
      return false;
    }

    const now = Date.now();

    // Basic duplicate-event protection
    // for future AI camera integration.

    if (source === 'ai') {

      if (
        this.lastAIRepAt !== null &&
        now - this.lastAIRepAt < 500
      ) {
        return false;
      }

      this.lastAIRepAt = now;
    }

    this.state.currentReps += 1;

    if (this.state.currentReps >= exercise.reps) {

      this.state.currentReps = exercise.reps;

      this.completeCurrentSet();
    }

    return true;
  }

  // ==========================
  // UNDO REPETITION
  // ==========================

  public removeRep(): void {

    if (
      this.state.phase !== 'exercise' ||
      this.state.isPaused
    ) {
      return;
    }

    const exercise = this.getCurrentExercise();

    if (exercise?.trackingMode !== 'reps') {
      return;
    }

    this.state.currentReps = Math.max(
      0,
      this.state.currentReps - 1
    );
  }

  // ==========================
  // MANUALLY COMPLETE SET
  // ==========================

  public completeSetManually(): boolean {

    if (
      this.state.phase !== 'exercise' ||
      this.state.isPaused
    ) {
      return false;
    }

    this.tick();

    if (this.state.phase !== 'exercise') {
      return false;
    }

    const exercise = this.getCurrentExercise();

    if (!exercise) {
      return false;
    }

    // User confirms all prescribed reps
    // were completed without tapping each rep.

    if (exercise.trackingMode === 'reps') {

      this.state.currentReps = exercise.reps;

    } else {

      // Timed exercises must finish their timer.
      return false;
    }

    this.completeCurrentSet();

    return true;
  }

  // ==========================
  // COMPLETE CURRENT SET
  // ==========================

  private completeCurrentSet(): void {

    const exercise = this.getCurrentExercise();

    if (
      !exercise ||
      this.state.phase !== 'exercise'
    ) {
      return;
    }

    const completedSet: CompletedSet = {

      exerciseId: exercise.exerciseId,

      workoutExerciseId: exercise.id,

      setNumber: this.state.currentSet,

      reps:
        exercise.trackingMode === 'reps'
          ? this.state.currentReps
          : 0,

      durationSeconds:
        exercise.trackingMode === 'duration'
          ? exercise.durationSeconds
          : 0,

      completedAt: new Date().toISOString(),
    };

    this.state.completedSets.push(completedSet);

    const hasMoreSets =
      this.state.currentSet < exercise.sets;

    const hasMoreExercises =
      this.state.currentExerciseIndex <
      this.state.workout.exercises.length - 1;

    if (!hasMoreSets && !hasMoreExercises) {

      this.finish();

      return;
    }

    if (hasMoreSets) {

      this.nextExerciseIndex =
        this.state.currentExerciseIndex;

      this.nextSet = this.state.currentSet + 1;

    } else {

      this.nextExerciseIndex =
        this.state.currentExerciseIndex + 1;

      this.nextSet = 1;
    }

    this.startRest(exercise.restSeconds);
  }

  // ==========================
  // REST TIMER
  // ==========================

  private startRest(seconds: number): void {

    this.state.phase = 'rest';

    this.state.remainingSeconds =
      Math.max(0, seconds);

    this.state.timerTotalSeconds =
      this.state.remainingSeconds;

    this.lastTickAt = Date.now();

    if (this.state.remainingSeconds === 0) {
      this.advanceToNextSet();
    }
  }

  // ==========================
  // NEXT SET / EXERCISE
  // ==========================

  private advanceToNextSet(): void {

    this.state.currentExerciseIndex =
      this.nextExerciseIndex;

    this.state.currentSet = this.nextSet;

    this.state.phase = 'preparing';

    this.state.remainingSeconds = 3;

    this.state.timerTotalSeconds = 3;

    this.state.currentReps = 0;

    this.lastTickAt = Date.now();
  }

  // ==========================
  // SKIP REST
  // ==========================

  public skipRest(): void {

    if (
      this.state.phase !== 'rest' ||
      this.state.isPaused
    ) {
      return;
    }

    this.tick();

    if (this.state.phase === 'rest') {
      this.advanceToNextSet();
    }
  }

  // ==========================
  // ADD EXTRA REST
  // ==========================

  public addRest(seconds = 15): void {

    if (
      this.state.phase !== 'rest' ||
      this.state.isPaused ||
      !Number.isFinite(seconds) ||
      seconds <= 0
    ) {
      return;
    }

    this.tick();

    if (this.state.phase !== 'rest') {
      return;
    }

    this.state.remainingSeconds +=
      Math.round(seconds);

    this.state.timerTotalSeconds = Math.max(
      this.state.timerTotalSeconds,
      this.state.remainingSeconds
    );
  }

  // ==========================
  // TIMER UPDATE
  // ==========================

  public tick(): void {

    if (
      this.state.isPaused ||
      this.state.phase === 'idle' ||
      this.state.phase === 'completed' ||
      this.state.phase === 'cancelled'
    ) {
      return;
    }

    const now = Date.now();

    if (this.lastTickAt === null) {

      this.lastTickAt = now;

      return;
    }

    const elapsed = Math.floor(
      (now - this.lastTickAt) / 1000
    );

    if (elapsed < 1) {
      return;
    }

    const exercise = this.getCurrentExercise();

    const isCountdown =
      this.state.phase === 'preparing' ||
      this.state.phase === 'rest' ||
      (
        this.state.phase === 'exercise' &&
        exercise?.trackingMode === 'duration'
      );

    const consumedSeconds = isCountdown
      ? Math.min(
          elapsed,
          this.state.remainingSeconds
        )
      : elapsed;

    this.state.elapsedSeconds += consumedSeconds;

    this.lastTickAt += consumedSeconds * 1000;

    if (!isCountdown) {
      return;
    }

    this.state.remainingSeconds = Math.max(
      0,
      this.state.remainingSeconds - consumedSeconds
    );

    if (this.state.remainingSeconds > 0) {
      return;
    }

    switch (this.state.phase) {

      case 'preparing':

        this.startCurrentSet();

        break;

      case 'rest':

        this.advanceToNextSet();

        break;

      case 'exercise':

        this.completeCurrentSet();

        break;
    }
  }

  // ==========================
  // PAUSE SESSION
  // ==========================

  public pause(): void {

    if (
      this.state.phase === 'idle' ||
      this.state.phase === 'completed' ||
      this.state.phase === 'cancelled' ||
      this.state.isPaused
    ) {
      return;
    }

    this.tick();

    if (
      this.state.finishedAt !== null
    ) {
      return;
    }

    this.state.isPaused = true;

    this.lastTickAt = null;
  }

  // ==========================
  // RESUME SESSION
  // ==========================

  public resume(): void {

    if (!this.state.isPaused) {
      return;
    }

    this.state.isPaused = false;

    this.lastTickAt = Date.now();
  }

  // ==========================
  // FINISH WORKOUT
  // ==========================

  private finish(): void {

    this.state.phase = 'completed';

    this.state.finishedAt =
      new Date().toISOString();

    this.state.remainingSeconds = 0;

    this.state.timerTotalSeconds = 0;

    this.state.isPaused = false;

    this.lastTickAt = null;
  }

  // ==========================
  // CANCEL WORKOUT
  // ==========================

  public cancel(): void {

    if (
      this.state.phase === 'idle' ||
      this.state.finishedAt !== null
    ) {
      return;
    }

    this.tick();

    if (this.state.finishedAt !== null) {
      return;
    }

    this.state.phase = 'cancelled';

    this.state.finishedAt =
      new Date().toISOString();

    this.state.remainingSeconds = 0;

    this.state.isPaused = false;

    this.lastTickAt = null;
  }

  // ==========================
  // WORKOUT PROGRESS
  // ==========================

  public getProgress(): number {

    const totalSets =
      this.state.workout.exercises.reduce(
        (total, exercise) =>
          total + exercise.sets,
        0
      );

    return totalSets > 0
      ? Math.min(
          100,
          Math.round(
            this.state.completedSets.length /
            totalSets * 100
          )
        )
      : 0;
  }

  // ==========================
  // GENERATE WORKOUT REPORT
  // ==========================

  public getResult():
    WorkoutSessionResult | null {

    if (
      !this.state.startedAt ||
      !this.state.finishedAt ||
      (
        this.state.phase !== 'completed' &&
        this.state.phase !== 'cancelled'
      )
    ) {
      return null;
    }

    const totalSets =
      this.state.workout.exercises.reduce(
        (total, exercise) =>
          total + exercise.sets,
        0
      );

    const completedExercises =
      this.state.workout.exercises.filter(
        (exercise) => {

          const sets =
            this.state.completedSets.filter(
              (item) =>
                item.workoutExerciseId === exercise.id
            );

          return sets.length >= exercise.sets;
        }
      ).length;

    return {

      id: this.state.id,

      workoutId: this.state.workout.id,

      workoutName: this.state.workout.name,

      totalExercises:
        this.state.workout.exercises.length,

      completedExercises,

      totalSets,

      completedSets:
        this.state.completedSets.length,

      totalReps:
        this.state.completedSets.reduce(
          (total, item) => total + item.reps,
          0
        ),

      totalHoldSeconds:
        this.state.completedSets.reduce(
          (total, item) =>
            total + item.durationSeconds,
          0
        ),

      durationSeconds:
        this.state.elapsedSeconds,

      completionPercentage:
        this.getProgress(),

      startedAt: this.state.startedAt,

      finishedAt: this.state.finishedAt,

      status: this.state.phase,
    };
  }
}
