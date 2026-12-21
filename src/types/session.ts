
import type { Workout } from '@/types/workout';

export type SessionPhase =
  | 'idle'
  | 'preparing'
  | 'exercise'
  | 'rest'
  | 'completed'
  | 'cancelled';

export type RepSource = 'manual' | 'ai';

export interface CompletedSet {
  exerciseId: string;
  workoutExerciseId: string;
  setNumber: number;
  reps: number;
  durationSeconds: number;
  completedAt: string;
}

export interface WorkoutSessionState {
  id: string;
  workout: Workout;

  phase: SessionPhase;

  currentExerciseIndex: number;
  currentSet: number;
  currentReps: number;

  remainingSeconds: number;
  timerTotalSeconds: number;
  elapsedSeconds: number;

  isPaused: boolean;

  completedSets: CompletedSet[];

  startedAt: string | null;
  finishedAt: string | null;
}

export interface WorkoutSessionResult {
  id: string;
  workoutId: string;
  workoutName: string;

  totalExercises: number;
  completedExercises: number;

  totalSets: number;
  completedSets: number;

  totalReps: number;
  totalHoldSeconds: number;
  durationSeconds: number;

  completionPercentage: number;

  startedAt: string;
  finishedAt: string;

  status: 'completed' | 'cancelled';
}
